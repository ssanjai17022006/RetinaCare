"""Validate Python ECOC predictions against MATLAB's exported 50-sample reference."""
import json
import sys
from pathlib import Path

import numpy as np
from model_inference import RetinaCareSVM

if len(sys.argv) != 3:
    raise SystemExit("Usage: python validate_reference.py MODEL.json REFERENCE.json")

model_path, reference_path = map(Path, sys.argv[1:])
reference = json.loads(reference_path.read_text(encoding="utf-8"))
features = np.asarray(reference["features"], dtype=np.float64)
expected = reference["predictedLabels"]

classifier = RetinaCareSVM(model_path)
actual = [row["predicted_grade"] for row in classifier.predict_features(features)]
matched = sum(a == b for a, b in zip(actual, expected))
print(f"Matched: {matched}/{len(expected)}")
if matched != len(expected):
    for i, (a, b) in enumerate(zip(actual, expected)):
        if a != b:
            print(f"Sample {i + 1}: Python={a}, MATLAB={b}")
    raise SystemExit(1)
print("PASS: Python predictions match MATLAB reference predictions.")
