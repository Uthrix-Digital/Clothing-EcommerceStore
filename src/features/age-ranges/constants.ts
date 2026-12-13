// Age range photos show inside a coloured blob (AgeRangeBlob), cropped to
// its shape. A square photo of a child, ideally cut out on a transparent
// background, looks best.
export const AGE_RANGE_IMAGE_SIZE = { width: 500, height: 500 };

// The store's age ranges (getStoreAgeRanges) are cached across requests
// under this tag. Age range and product admin actions clear it; it also
// expires after a few minutes, as it depends on which ranges have products.
export const AGE_RANGES_CACHE_TAG = 'store-age-ranges';
export const AGE_RANGES_CACHE_SECONDS = 300;
