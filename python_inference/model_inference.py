"""Python inference for the MATLAB-exported RetinaCare ECOC RBF-SVM.

Input to predict_features() must be the 18 MATLAB-extracted features AFTER
training-set normalization. This module does not preprocess images or extract
features yet.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np


class RetinaCareSVM:
    def __init__(self, model_json: str | Path):
        model_path = Path(model_json)
        with model_path.open("r", encoding="utf-8") as f:
            data = json.load(f)

        self.class_names = list(data["classNames"])
        self.coding_matrix = np.asarray(data["codingMatrix"], dtype=np.float64)
        self.learner_weights = np.asarray(data["learnerWeights"], dtype=np.float64).reshape(-1)
        self.learners = data["learners"]

        if self.coding_matrix.shape != (len(self.class_names), len(self.learners)):
            raise ValueError("ECOC coding matrix dimensions do not match classes/learners.")
        if self.learner_weights.size != len(self.learners):
            raise ValueError("Learner-weight count does not match learner count.")

        # Cache the support vectors and dual coefficients once at startup.
        self._cached_learners = []
        for index, learner in enumerate(self.learners):
            sv = np.asarray(learner["supportVectors"], dtype=np.float64)
            alpha = np.asarray(learner["alpha"], dtype=np.float64).reshape(-1)
            labels = np.asarray(learner["supportVectorLabels"], dtype=np.float64).reshape(-1)
            if sv.ndim != 2 or sv.shape[1] != 18:
                raise ValueError(f"Learner {index + 1}: expected support vectors with 18 features.")
            if sv.shape[0] != alpha.size or alpha.size != labels.size:
                raise ValueError(f"Learner {index + 1}: support-vector parameter sizes differ.")
            if learner["kernelFunction"].lower() != "gaussian":
                raise ValueError(f"Learner {index + 1}: unsupported kernel {learner['kernelFunction']}.")
            self._cached_learners.append((
                sv,
                alpha * labels,
                float(learner["bias"]),
                float(learner["kernelScale"]),
            ))

    def binary_scores(self, normalized_features: np.ndarray) -> np.ndarray:
        """Return MATLAB-equivalent +1-class scores, shape (n_samples, 10)."""
        x = np.asarray(normalized_features, dtype=np.float64)
        if x.ndim == 1:
            x = x.reshape(1, -1)
        if x.ndim != 2 or x.shape[1] != 18:
            raise ValueError("Expected input shape (18,) or (n_samples, 18).")
        if not np.isfinite(x).all():
            raise ValueError("Input features contain NaN or infinite values.")

        all_scores = []
        for support_vectors, dual_coef, bias, scale in self._cached_learners:
            # MATLAB Gaussian kernel: exp(-||x - sv||^2 / scale^2)
            squared_distances = np.sum(
                (x[:, None, :] - support_vectors[None, :, :]) ** 2,
                axis=2,
            )
            kernel_values = np.exp(-squared_distances / (scale ** 2))
            all_scores.append(kernel_values @ dual_coef + bias)
        return np.column_stack(all_scores)

    def predict_features(self, normalized_features: np.ndarray) -> list[dict[str, Any]]:
        """Predict grades from one or more 18-element normalized feature vectors."""
        x = np.asarray(normalized_features, dtype=np.float64)
        if x.ndim == 1:
            x = x.reshape(1, -1)
        scores = self.binary_scores(x)

        # MATLAB ECOC BinaryLoss='hinge': weighted sum of hinge losses.
        class_losses = np.empty((x.shape[0], len(self.class_names)), dtype=np.float64)
        for class_index, code_row in enumerate(self.coding_matrix):
            hinge = np.maximum(0.0, 1.0 - scores * code_row[None, :])
            class_losses[:, class_index] = hinge @ self.learner_weights

        results = []
        for row_index, losses in enumerate(class_losses):
            best_index = int(np.argmin(losses))
            results.append({
                "predicted_grade": self.class_names[best_index],
                "class_losses": {
                    name: float(losses[i]) for i, name in enumerate(self.class_names)
                },
                "binary_scores": scores[row_index].tolist(),
                "score_type": "raw SVM decision scores; not probabilities",
            })
        return results


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Run RetinaCare SVM on normalized 18-feature vectors.")
    parser.add_argument("--model", required=True, help="Path to retinacare_svm_export.json")
    parser.add_argument("--features", required=True, help="Path to a .npy file containing normalized features")
    args = parser.parse_args()

    classifier = RetinaCareSVM(args.model)
    feature_array = np.load(args.features)
    for item in classifier.predict_features(feature_array):
        print(json.dumps(item, indent=2))
