
import numpy as np


def matlab_clip_histogram(histogram, clip_limit):
    """Reproduce MATLAB's clipHistogram algorithm."""

    hist = np.asarray(histogram, dtype=np.int64).copy()
    num_bins = len(hist)

    total_excess = int(
        np.sum(np.maximum(hist - clip_limit, 0))
    )

    avg_bin_incr = total_excess // num_bins
    upper_limit = clip_limit - avg_bin_incr

    for k in range(num_bins):

        if hist[k] > clip_limit:
            hist[k] = clip_limit

        elif hist[k] > upper_limit:
            total_excess -= clip_limit - hist[k]
            hist[k] = clip_limit

        else:
            total_excess -= avg_bin_incr
            hist[k] += avg_bin_incr

    k = 0

    while total_excess != 0:

        step_size = max(num_bins // total_excess, 1)

        for m in range(k, num_bins, step_size):

            if hist[m] < clip_limit:
                hist[m] += 1
                total_excess -= 1

                if total_excess == 0:
                    break

        k += 1

        if k >= num_bins:
            k = 0

    return hist


def matlab_clahe(
    image,
    num_tiles=(8, 8),
    clip_limit=0.01,
    num_bins=256
):
    """
    Initial reconstruction of MATLAB adapthisteq
    for normalized double grayscale images [0, 1].

    Histogram binning and interpolation still require
    validation against MATLAB's internal functions.
    """

    image = np.asarray(image, dtype=np.float64)

    if image.ndim != 2:
        raise ValueError("Input must be a 2D grayscale image.")

    if image.size == 0:
        raise ValueError("Input image cannot be empty.")

    if np.min(image) < 0 or np.max(image) > 1:
        raise ValueError("Input values must be in [0, 1].")

    rows, cols = image.shape
    tile_rows, tile_cols = num_tiles

    # -----------------------------------------------
    # 1. Calculate tile dimensions
    # -----------------------------------------------

    tile_height = int(np.ceil(rows / tile_rows))
    tile_width = int(np.ceil(cols / tile_cols))

    if tile_height % 2:
        tile_height += 1

    if tile_width % 2:
        tile_width += 1

    padded_rows = tile_height * tile_rows
    padded_cols = tile_width * tile_cols

    pad_top = (padded_rows - rows) // 2
    pad_bottom = padded_rows - rows - pad_top

    pad_left = (padded_cols - cols) // 2
    pad_right = padded_cols - cols - pad_left

    # -----------------------------------------------
    # 2. Pad image
    # -----------------------------------------------

    padded = np.pad(
        image,
        (
            (pad_top, pad_bottom),
            (pad_left, pad_right)
        ),
        mode="symmetric"
    )

    pixels_per_tile = tile_height * tile_width

    min_clip_limit = int(
        np.ceil(pixels_per_tile / num_bins)
    )

    actual_clip_limit = (
        min_clip_limit
        + int(np.floor(
            clip_limit * (pixels_per_tile - min_clip_limit)
            + 0.5
        ))
    )

    # -----------------------------------------------
    # 3. Calculate mappings for every tile
    # -----------------------------------------------

    mappings = np.zeros(
        (tile_rows, tile_cols, num_bins),
        dtype=np.float64
    )

    for r in range(tile_rows):

        for c in range(tile_cols):

            r0 = r * tile_height
            c0 = c * tile_width

            tile = padded[
                r0:r0 + tile_height,
                c0:c0 + tile_width
            ]

            # Nearest-bin assignment
            indices = np.floor(
                tile.ravel() * (num_bins - 1) + 0.5
            ).astype(np.int64)

            indices = np.clip(
                indices, 0, num_bins - 1
            )

            histogram = np.bincount(
                indices,
                minlength=num_bins
            )

            histogram = matlab_clip_histogram(
                histogram,
                actual_clip_limit
            )

            cumulative = np.cumsum(histogram)

            mappings[r, c, :] = (
                cumulative / pixels_per_tile
            )

    # -----------------------------------------------
    # 4. Apply bilinear interpolation
    # -----------------------------------------------

    output = np.zeros_like(padded)

    for r in range(tile_rows + 1):

        if r == 0:
            height = tile_height // 2
            map_r0 = map_r1 = 0

        elif r == tile_rows:
            height = tile_height // 2
            map_r0 = map_r1 = tile_rows - 1

        else:
            height = tile_height
            map_r0 = r - 1
            map_r1 = r

        for c in range(tile_cols + 1):

            if c == 0:
                width = tile_width // 2
                map_c0 = map_c1 = 0

            elif c == tile_cols:
                width = tile_width // 2
                map_c0 = map_c1 = tile_cols - 1

            else:
                width = tile_width
                map_c0 = c - 1
                map_c1 = c

            row_start = (
                0 if r == 0
                else tile_height // 2
                + (r - 1) * tile_height
            )

            col_start = (
                0 if c == 0
                else tile_width // 2
                + (c - 1) * tile_width
            )

            region = padded[
                row_start:row_start + height,
                col_start:col_start + width
            ]

            # Keep indices as a 2D array
            indices = np.floor(
                region * (num_bins - 1) + 0.5
            ).astype(np.int64)

            indices = np.clip(
                indices, 0, num_bins - 1
            )

            # Four neighboring tile mappings
            ul = mappings[map_r0, map_c0, indices]
            ur = mappings[map_r0, map_c1, indices]
            bl = mappings[map_r1, map_c0, indices]
            br = mappings[map_r1, map_c1, indices]

            row_w = np.arange(height)[:, None]
            col_w = np.arange(width)[None, :]

            row_rev = height - row_w
            col_rev = width - col_w

            interpolated = (
                row_rev * (
                    col_rev * ul + col_w * ur
                )
                + row_w * (
                    col_rev * bl + col_w * br
                )
            ) / (height * width)

            output[
                row_start:row_start + height,
                col_start:col_start + width
            ] = interpolated

    # -----------------------------------------------
    # 5. Remove padding
    # -----------------------------------------------

    return output[
        pad_top:pad_top + rows,
        pad_left:pad_left + cols
    ]
