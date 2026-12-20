import 'server-only';

import sharp from 'sharp';
import {
  RAIL_IMAGE_HEIGHT,
  RAIL_IMAGE_MIN_WIDTH,
  RAIL_IMAGE_SIDE_MARGIN,
  RAIL_IMAGE_WIDTH,
} from '@/features/products/rail-image-spec';

// An alpha value at or below this counts as see-through
const CLEAR_ALPHA = 8;

// Fits an uploaded cut-out into the rail's frame (rail-image-spec.ts):
// trims the empty border, scales the garment to the widest fit, centres it
// and puts its top on the frame's top edge. Returns a transparent WebP, and
// whether the garment was small enough to look soft once scaled up.
// Throws a readable message for images without a transparent background.
export async function fitRailImage(
  input: Buffer
): Promise<{ image: Buffer; small: boolean }> {
  let image;
  try {
    image = sharp(input, { failOn: 'error' }).rotate().ensureAlpha();
    await image.metadata();
  } catch {
    throw new Error('That file is not an image we can read');
  }

  const { channels } = await image.clone().stats();
  const alpha = channels[3];
  if (!alpha || alpha.min > CLEAR_ALPHA) {
    throw new Error(
      'The hanger photo needs a transparent background. Remove the background first (PNG or WebP).'
    );
  }
  if (alpha.max <= CLEAR_ALPHA) {
    throw new Error('The hanger photo is empty');
  }

  // Trim to the garment: the bounding box of the pixels that show
  const trimmed = await image
    .clone()
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .png()
    .toBuffer({ resolveWithObject: true });

  const boxWidth = RAIL_IMAGE_WIDTH - 2 * RAIL_IMAGE_SIDE_MARGIN;
  const garment = await sharp(trimmed.data)
    .resize({
      width: boxWidth,
      height: RAIL_IMAGE_HEIGHT,
      fit: 'inside',
      // A small cut-out is scaled up too, so every garment hangs the same size
      withoutEnlargement: false,
      kernel: 'lanczos3',
    })
    .png()
    .toBuffer({ resolveWithObject: true });

  const left = Math.round((RAIL_IMAGE_WIDTH - garment.info.width) / 2);
  const fitted = await sharp({
    create: {
      width: RAIL_IMAGE_WIDTH,
      height: RAIL_IMAGE_HEIGHT,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: garment.data, left, top: 0 }])
    .webp({ quality: 90, alphaQuality: 100, effort: 5 })
    .toBuffer();
  return { image: fitted, small: trimmed.info.width < RAIL_IMAGE_MIN_WIDTH };
}
