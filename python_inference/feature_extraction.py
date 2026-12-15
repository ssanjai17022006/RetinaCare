
import cv2
import numpy as np
from skimage.color import rgb2hsv
from skimage.feature import graycomatrix, graycoprops
from skimage.measure import shannon_entropy


def matlab_nested_std(image):
    """
    Reproduce:
    squeeze(std(std(image, 0, 1), 0, 2))
    
    MATLAB uses sample standard deviation (N-1).
    """
    first_std = np.std(image, axis=0, ddof=1)
    second_std = np.std(first_std, axis=0, ddof=1)
    return second_std


def extract_features(preprocessed_image):

    # Ensure uint8 RGB input
    image = np.asarray(preprocessed_image, dtype=np.uint8)

    # 1. Convert RGB to double [0, 1]
    img_double = image.astype(np.float64) / 255.0

    # 2. RGB mean
    rgb_mean = np.mean(img_double, axis=(0, 1))

    # 3. RGB standard deviation
    rgb_std = matlab_nested_std(img_double)

    # 4. RGB to HSV
    hsv_image = rgb2hsv(img_double)

    # 5. HSV mean
    hsv_mean = np.mean(hsv_image, axis=(0, 1))

    # 6. HSV standard deviation
    hsv_std = matlab_nested_std(hsv_image)

    # 7. Convert RGB to grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)

    # MATLAB grayQuantized = im2uint8(grayImage)
    gray_uint8 = gray.astype(np.uint8)

    # MATLAB NumLevels = 8, GrayLimits = [0 255]
    quantized = np.floor(
        gray_uint8.astype(np.float64) * 8.0 / 256.0
    ).astype(np.uint8)

    quantized = np.clip(quantized, 0, 7)

    # MATLAB offsets:
    # [0 1; -1 1; -1 0; -1 -1]
    glcm = graycomatrix(
        quantized,
        distances=[1],
        angles=[0, np.pi / 4, np.pi / 2, 3 * np.pi / 4],
        levels=8,
        symmetric=True,
        normed=True
    )

    # GLCM properties
    contrast = np.mean(graycoprops(glcm, "contrast"))
    correlation = np.mean(graycoprops(glcm, "correlation"))

    # MATLAB Energy = sum(P.^2); skimage energy = sqrt(sum(P.^2))
    energy = np.mean(graycoprops(glcm, "energy") ** 2)

    homogeneity = np.mean(graycoprops(glcm, "homogeneity"))

    # 8. Image entropy
    entropy = shannon_entropy(gray_uint8)

    # 9. Edge density
    # Approximation only: MATLAB's default Canny thresholds differ.
    edges = cv2.Canny(gray_uint8, 100, 200)
    edge_density = np.count_nonzero(edges) / edges.size

    # Combine features in MATLAB's exact order
    features = np.concatenate([
        rgb_mean,
        rgb_std,
        hsv_mean,
        hsv_std,
        [
            contrast,
            correlation,
            energy,
            homogeneity,
            entropy,
            edge_density
        ]
    ])

    return features
