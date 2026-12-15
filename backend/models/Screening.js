
const mongoose = require("mongoose");

const screeningSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      trim: true,
    },

    imageName: {
      type: String,
      required: true,
    },

    imagePath: {
      type: String,
      required: true,
    },

    predictedGrade: {
      type: Number,
      min: 0,
      max: 4,
      default: null,
    },

    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed"],
      default: "Pending",
    },

    explanation: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Screening", screeningSchema);
