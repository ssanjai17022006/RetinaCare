
import argparse
import json
from pathlib import Path

import numpy as np

from preprocessing import preprocess_retina
from feature_extraction import extract_features
from model_inference import RetinaCareSVM


# Locate files relative to this script
BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "retinacare_svm_export.json"
NORMALIZATION_PATH = BASE_DIR / "normalization.json"


def predict_image(image_path):
    image_path = Path(image_path)

    if not image_path.is_file():
        raise FileNotFoundError(f"Image not found: {image_path}")

    # 1. Preprocess retinal image
    processed_image = preprocess_retina(str(image_path))

    # 2. Extract the 18 features
    features = extract_features(processed_image)

    if features.shape != (18,):
        raise ValueError(
            f"Expected 18 features, received {features.shape}"
        )

    if not np.isfinite(features).all():
        raise ValueError("Extracted features contain invalid values.")

    # 3. Load original training-set normalization parameters
    with NORMALIZATION_PATH.open("r", encoding="utf-8") as file:
        normalization = json.load(file)

    feature_mean = np.asarray(
        normalization["featureMean"], dtype=np.float64
    )
    feature_std = np.asarray(
        normalization["featureStd"], dtype=np.float64
    )

    if feature_mean.shape != (18,) or feature_std.shape != (18,):
        raise ValueError("Normalization parameters must contain 18 values.")

    if np.any(feature_std <= 0):
        raise ValueError("Feature standard deviations must be positive.")

    normalized_features = (features - feature_mean) / feature_std

    # 4. Load and run the existing SVM classifier
    classifier = RetinaCareSVM(MODEL_PATH)

    prediction = classifier.predict_features(normalized_features)[0]

    # 5. Return prediction without treating SVM scores as probabilities
    return {
        "success": True,
        "image_name": image_path.name,
        "predicted_grade": prediction["predicted_grade"],
        "class_losses": prediction["class_losses"],
        "score_type": prediction["score_type"],
        "feature_count": int(features.size)
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Run RetinaCare diabetic retinopathy screening."
    )

    parser.add_argument(
        "--image",
        required=True,
        help="Path to the retinal fundus image"
    )

    args = parser.parse_args()

    try:
        result = predict_image(args.image)
        print(json.dumps(result, indent=2))

    except Exception as error:
        print(json.dumps({
            "success": False,
            "error": str(error)
        }, indent=2))
        raise SystemExit(1)
