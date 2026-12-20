// The frame every "Hanger photo" (Product.railImage) is placed in, so all
// garments hang the same way on the home page's best sellers rail.
// Client-safe: the admin's hanger photo editor uses it.
//
// 1000 × 1250 px (4:5), transparent. By default the garment is trimmed to
// its edges, scaled to the widest fit (SIDE_MARGIN px clear on each side,
// never taller than the frame), centred left to right, with its collar and
// shoulders on the top edge, where the rail's hanger holds it. The admin
// can then move and resize it (RailAdjust).
export const RAIL_IMAGE_WIDTH = 1000;
export const RAIL_IMAGE_HEIGHT = 1250;
export const RAIL_IMAGE_SIDE_MARGIN = 40;
// Garments narrower than this (in source pixels) look soft on big screens
export const RAIL_IMAGE_MIN_WIDTH = 600;

// The admin's tweak on top of the automatic fit: scale is a multiple of
// the fitted size, x/y move the garment in frame pixels
export type RailAdjust = { scale: number; x: number; y: number };
export const DEFAULT_RAIL_ADJUST: RailAdjust = { scale: 1, x: 0, y: 0 };
export const RAIL_SCALE_MIN = 0.5;
export const RAIL_SCALE_MAX = 1.5;

export type RailPlacement = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Scale that fits a garment of this size into the frame: as wide as the
// side margins allow, never taller than the frame
export function railFitScale(width: number, height: number): number {
  const boxWidth = RAIL_IMAGE_WIDTH - 2 * RAIL_IMAGE_SIDE_MARGIN;
  return Math.min(boxWidth / width, RAIL_IMAGE_HEIGHT / height);
}

// Keeps an adjustment sane: scale within limits, and the garment's centre
// inside the frame so it can't be dragged out of sight
export function clampRailAdjust(adjust: RailAdjust): RailAdjust {
  return {
    scale: clamp(adjust.scale, RAIL_SCALE_MIN, RAIL_SCALE_MAX),
    x: clamp(adjust.x, -RAIL_IMAGE_WIDTH / 2, RAIL_IMAGE_WIDTH / 2),
    y: clamp(adjust.y, -RAIL_IMAGE_HEIGHT / 2, RAIL_IMAGE_HEIGHT / 2),
  };
}

// Where a trimmed garment (width × height source pixels) sits in the frame
export function placeRailGarment(
  width: number,
  height: number,
  adjust: RailAdjust = DEFAULT_RAIL_ADJUST
): RailPlacement {
  const { scale, x, y } = clampRailAdjust(adjust);
  const s = railFitScale(width, height) * scale;
  const w = width * s;
  const h = height * s;
  return { left: (RAIL_IMAGE_WIDTH - w) / 2 + x, top: y, width: w, height: h };
}

// Bounding box of the pixels that show (alpha above `threshold`) in RGBA
// data, or null when nothing shows
export function alphaBounds(
  data: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  threshold = 8
): { x: number; y: number; width: number; height: number } | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

// Whether a photo already has a see-through background: a good share of
// its border pixels are transparent (then the background isn't removed)
export function hasClearBorder(
  data: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number
): boolean {
  let clear = 0;
  let total = 0;
  const check = (x: number, y: number) => {
    total++;
    if (data[(y * width + x) * 4 + 3] < 128) clear++;
  };
  for (let x = 0; x < width; x++) {
    check(x, 0);
    check(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    check(0, y);
    check(width - 1, y);
  }
  return total > 0 && clear / total > 0.5;
}
