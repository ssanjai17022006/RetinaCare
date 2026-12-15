# RetinaCare – AI-Based Diabetic Retinopathy Screening

## Project Overview

RetinaCare is a web-based retinal image screening application that uses image processing and a Machine Learning model to classify retinal fundus images into five diabetic retinopathy severity grades (Grade 0–Grade 4).

The application integrates a React frontend, Node.js and Express backend, MongoDB database, and a Python-based Support Vector Machine (SVM) inference pipeline.

**Note:** RetinaCare is an automated screening prototype and is not intended to replace professional medical diagnosis.

## Features

- Retinal fundus image upload.
- Patient ID-based screening records.
- Image preprocessing and feature extraction.
- Five-class diabetic retinopathy classification.
- Python-based SVM inference.
- Automated screening result and explanation.
- MongoDB-based screening record storage.
- Screening history retrieval.
- Input validation and error handling.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Machine Learning | Python, Scikit-learn-compatible SVM inference |
| Image Processing | OpenCV, NumPy, SciPy, Scikit-image, Pillow |
| Development Tools | VS Code, Git, MATLAB |

## System Architecture

```text
             User
               |
               v
       React Frontend
               |
               v
       Express REST API
               |
          Image Upload
               |
          +----+----+
          |         |
          v         v
      MongoDB    Python Pipeline
                     |
                     v
              Image Preprocessing
                     |
                     v
              Feature Extraction
                  (18 Features)
                     |
                     v
                SVM Model
                     |
                     v
             Predicted Grade
                     |
          +----------+----------+
          |                     |
          v                     v
       MongoDB             React Frontend
     Save Result             Display Result
```

## Project Structure

```text
Retinacare/
|
|-- backend/
|   |-- models/
|   |   |-- Screening.js
|   |-- routes/
|   |   |-- screeningRoutes.js
|   |-- server.js
|   |-- package.json
|   |-- .env.example
|   |-- test-api.http
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- package.json
|
|-- python_inference/
|   |-- feature_extraction.py
|   |-- matlab_compatible_clahe.py
|   |-- model_inference.py
|   |-- normalization.json
|   |-- predict_image.py
|   |-- preprocessing.py
|   |-- requirements.txt
|   |-- retinacare_svm_export.json
|   |-- retinacare_reference_predictions.json
|   |-- validate_reference.py
|
|-- .gitignore
|-- README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- Python 3.13 or compatible Python environment
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Retinacare
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
PYTHON_EXECUTABLE=your_python_executable_path
```

Use your own MongoDB connection string and local Python executable path. Never commit `.env`.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Python setup

From the project root:

```bash
cd python_inference
pip install -r requirements.txt
```

Ensure the backend can access the installed Python executable.

### 4. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL displayed in the terminal, normally:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |
| POST | `/api/screenings` | Create a screening record |
| GET | `/api/screenings` | Retrieve screening history |
| POST | `/api/screenings/upload` | Upload an image and run AI screening |

## Machine Learning Pipeline

The Python inference pipeline performs:

1. Retinal image preprocessing.
2. Image enhancement using CLAHE.
3. Extraction of 18 image features.
4. Feature normalization.
5. Multiclass SVM inference.
6. Prediction of one of five diabetic retinopathy grades.

The model uses exported SVM parameters and normalization data generated from the MATLAB implementation.

## Testing and Validation

- Successfully tested frontend-to-backend image upload.
- Verified Python inference integration.
- Verified MongoDB screening record storage.
- Verified screening history retrieval.
- Compared Python predictions against MATLAB reference predictions: 50/50 matched.

**Model evaluation results on the held-out test set:**

| Metric | Result |
|---|---:|
| Accuracy | 67.88% |
| Balanced Accuracy | 50.66% |
| Macro F1-score | 48.45% |

These results reflect the evaluated dataset and should not be interpreted as clinical performance.

## Limitations

- The current model uses handcrafted image features and an SVM classifier.
- Raw SVM decision scores are not calibrated probabilities; confidence is therefore not reported.
- Clinical validation and external dataset evaluation are not established.
- Explainable AI visual evidence and image quality assessment are not currently implemented.
- The application is a research and development prototype.

## Future Improvements

- Integrate explainable AI techniques.
- Add retinal image quality assessment.
- Improve classification performance and generalization.
- Add visual evidence for model predictions.
- Evaluate performance on independent datasets.
- Improve deployment and security.

## AI-Assisted Development

AI tools were used as development assistants for planning, code review, debugging, and implementation guidance.

All implemented functionality was independently tested and verified through application execution, API testing, Python inference checks, and database validation.

Document actual Code0-assisted development activities and the corresponding independent verification results here before submission.

## AI-Assisted Development and Code Review

CodeZero was used as an AI-assisted development tool to review the RetinaCare codebase, identify potential issues, and support targeted improvements.

### Activities Performed

**1. Backend Security Review**
- Reviewed backend routes and server configuration.
- Identified security and reliability concerns, including unrestricted CORS, missing authentication, file-upload validation, and error handling.
- Used the review findings to identify areas for improvement.

**2. CORS Configuration Improvement**
- Replaced unrestricted CORS configuration with an explicit frontend origin (`http://localhost:5173`).
- Restricted allowed HTTP methods to GET and POST.
- Verified backend startup and successful frontend-to-backend screening requests.

**3. Uploaded Image Cleanup Improvement**
- Implemented an asynchronous uploaded-file cleanup helper using `fs.promises.unlink()`.
- Added tracking of whether the initial MongoDB screening record was successfully saved.
- Improved cleanup handling when patient ID validation or the initial database save fails.
- Preserved uploaded images after the screening record has been saved, including when inference or later status updates fail.

### Verification

- Verified JavaScript syntax using `node --check`.
- Successfully uploaded and analyzed a retinal image using test patient ID `TEST006`.
- Confirmed the screening status was `Completed`.
- Verified that the screening record appeared in Screening History.
- Committed and pushed the changes to the public GitHub repository.

### Development Note

AI-assisted suggestions were reviewed before implementation. Changes were tested locally before being committed. RetinaCare remains a prototype for automated screening support and is not intended to replace clinical diagnosis.

## Disclaimer

RetinaCare is an educational and research prototype for automated diabetic retinopathy screening. It is not a medical diagnostic system and must not be used as a substitute for evaluation by a qualified healthcare professional.
