// The frame every "Hanger photo" (Product.railImage) is fitted into, so all
// garments hang the same way on the home page's best sellers rail.
// Client-safe: the admin form shows these numbers.
//
// 1000 × 1250 px (4:5), transparent. The garment is trimmed to its edges,
// scaled to the widest fit (SIDE_MARGIN px clear on each side, never
// taller than the frame), centred left to right, with its collar and
// shoulders on the top edge, where the rail's hanger holds it.
export const RAIL_IMAGE_WIDTH = 1000;
export const RAIL_IMAGE_HEIGHT = 1250;
export const RAIL_IMAGE_SIDE_MARGIN = 40;
// Uploads smaller than this (after trimming) look soft on big screens
export const RAIL_IMAGE_MIN_WIDTH = 600;
