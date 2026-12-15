const { execFile } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Screening = require("../models/Screening");

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(
      null,
      uniqueName + path.extname(file.originalname).toLowerCase()
    );
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG and PNG images are allowed"));
    }
  },
});

async function cleanupUploadedFile(filePath) {
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to remove uploaded image:", error);
    }
  }
}

// Run Python retinal image inference
async function runPythonInference(imagePath) {
  const pythonExecutable =
    process.env.PYTHON_EXECUTABLE || "python";

  const scriptPath = path.join(
    __dirname,
    "../../python_inference/predict_image.py"
  );

  const { stdout } = await execFileAsync(
    pythonExecutable,
    [scriptPath, "--image", imagePath],
    {
      timeout: 120000,
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
    }
  );

  const result = JSON.parse(stdout);

  if (!result.success) {
    throw new Error(result.error || "Python inference failed");
  }

  return result;
}


// POST: Upload a retinal image and run AI screening
router.post("/upload", upload.single("retinaImage"), async (req, res) => {
  let screening;
  let initialRecordSaved = false;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a retinal image",
      });
    }

    const { patientId } = req.body;

    if (!patientId || !patientId.trim()) {
      await cleanupUploadedFile(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Patient ID is required",
      });
    }

    screening = new Screening({
      patientId: patientId.trim(),
      imageName: req.file.originalname,
      imagePath: `uploads/${req.file.filename}`,
      status: "Processing",
    });

    await screening.save();
    initialRecordSaved = true;

    try {
      const result = await runPythonInference(req.file.path);

      const gradeMatch = /^Grade_([0-4])$/.exec(
        result.predicted_grade
      );

      if (!gradeMatch) {
        throw new Error("Python returned an invalid predicted grade");
      }

      screening.predictedGrade = Number(gradeMatch[1]);
      screening.confidence = null;
      screening.explanation =
        `The SVM model predicted ${result.predicted_grade}. ` +
        "This is an automated screening result, not a medical diagnosis.";
      screening.status = "Completed";

      await screening.save();

      return res.status(201).json({
        success: true,
        message: "Image uploaded and screening completed successfully",
        data: screening,
      });
    } catch (inferenceError) {
      screening.status = "Failed";
      screening.explanation =
        "Automated screening could not be completed.";

      await screening.save();

      return res.status(500).json({
        success: false,
        message: "Image uploaded, but AI screening failed",
        error: inferenceError.message,
        data: screening,
      });
    }
  } catch (error) {
    if (!initialRecordSaved && req.file) {
      await cleanupUploadedFile(req.file.path);
    }

    return res.status(500).json({
      success: false,
      message: "Image upload failed",
      error: error.message,
    });
  }
});


// POST: Create a screening record
router.post("/", async (req, res) => {
  try {
    const { patientId, imageName, imagePath } = req.body;

    if (!patientId || !imageName || !imagePath) {
      return res.status(400).json({
        success: false,
        message: "Patient ID, image name, and image path are required",
      });
    }

    const screening = new Screening({
      patientId,
      imageName,
      imagePath,
    });

    const savedScreening = await screening.save();

    res.status(201).json({
      success: true,
      message: "Screening record created successfully",
      data: savedScreening,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create screening record",
      error: error.message,
    });
  }
});

// GET: Retrieve all screening records
router.get("/", async (req, res) => {
  try {
    const screenings = await Screening.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: screenings.length,
      data: screenings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve screening records",
      error: error.message,
    });
  }
});

module.exports = router;
