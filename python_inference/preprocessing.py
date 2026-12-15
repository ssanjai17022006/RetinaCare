
import cv2
import numpy as np

from scipy.ndimage import median_filter
from skimage.color import rgb2lab, lab2rgb
from PIL import Image

from matlab_compatible_clahe import matlab_clahe


def preprocess_retina(image_path):

    # 1. Read image and convert BGR to RGB
    original_image = cv2.imread(image_path)

    if original_image is None:
        raise ValueError("Unable to read the input image.")

    original_image = cv2.cvtColor(
        original_image, cv2.COLOR_BGR2RGB
    )

    # 2. Convert to grayscale for retinal mask
    gray_image = cv2.cvtColor(
        original_image, cv2.COLOR_RGB2GRAY
    )

    mask = (gray_image > 10).astype(np.uint8)

    number, labels, stats, _ = cv2.connectedComponentsWithStats(
        mask, 8
    )

    cleaned_mask = np.zeros_like(mask)

    for i in range(1, number):
        if stats[i, cv2.CC_STAT_AREA] >= 500:
            cleaned_mask[labels == i] = 1

    # 3. Find largest connected retinal region
    number, labels, stats, _ = cv2.connectedComponentsWithStats(
        cleaned_mask, 8
    )

    if number <= 1:
        cropped_image = original_image
    else:
        largest_label = 1 + np.argmax(
            stats[1:, cv2.CC_STAT_AREA]
        )

        x = stats[largest_label, cv2.CC_STAT_LEFT]
        y = stats[largest_label, cv2.CC_STAT_TOP]
        w = stats[largest_label, cv2.CC_STAT_WIDTH]
        h = stats[largest_label, cv2.CC_STAT_HEIGHT]

        cropped_image = original_image[y:y+h, x:x+w]

    # 4. Resize using Pillow bicubic interpolation
    resized_image = np.asarray(
        Image.fromarray(cropped_image).resize(
            (256, 256),
            resample=Image.Resampling.BICUBIC
        )
    )

    # 5. Convert RGB to CIELAB
    rgb_float = resized_image.astype(np.float64) / 255.0

    lab_image = rgb2lab(rgb_float)

    L = lab_image[:, :, 0]
    A = lab_image[:, :, 1]
    B = lab_image[:, :, 2]

    # 6. Normalize L channel (MATLAB mat2gray equivalent)
    L_min = np.min(L)
    L_max = np.max(L)

    if L_max > L_min:
        L_norm = (L - L_min) / (L_max - L_min)
    else:
        L_norm = np.zeros_like(L)

    # 7. Apply MATLAB-compatible CLAHE
    L_enhanced = matlab_clahe(
        L_norm,
        num_tiles=(8, 8),
        clip_limit=0.01,
        num_bins=256
    )

    # 8. Reconstruct LAB image
    L_new = L_enhanced * 100.0

    enhanced_lab = np.stack(
        (L_new, A, B), axis=-1
    )

    # 9. Convert LAB back to RGB
    contrast_image = lab2rgb(enhanced_lab)

    contrast_image = np.clip(
        contrast_image, 0, 1
    )

    contrast_uint8 = np.rint(
        contrast_image * 255.0
    ).astype(np.uint8)


    # 11. Apply MATLAB-compatible 3D median filtering
    preprocessed_image = median_filter(
        contrast_uint8,
        size=(3, 3, 3),
        mode="reflect"
    )

    return preprocessed_image.astype(np.uint8)
