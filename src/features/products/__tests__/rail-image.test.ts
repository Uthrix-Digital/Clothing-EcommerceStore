/**
 * @jest-environment node
 */
import sharp from 'sharp';
import { fitRailImage } from '@/features/products/rail-image';
import {
  RAIL_IMAGE_HEIGHT,
  RAIL_IMAGE_SIDE_MARGIN,
  RAIL_IMAGE_WIDTH,
} from '@/features/products/rail-image-spec';

jest.mock('server-only', () => ({}));

// A transparent canvas with an opaque rectangle (the "garment")
async function cutout(
  width: number,
  height: number,
  garment: { left: number; top: number; width: number; height: number }
) {
  const block = await sharp({
    create: {
      width: garment.width,
      height: garment.height,
      channels: 4,
      background: { r: 20, g: 20, b: 20, alpha: 1 },
    },
  })
    .png()
    .toBuffer();
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: block, left: garment.left, top: garment.top }])
    .png()
    .toBuffer();
}

// Bounding box of the visible pixels
async function visibleBox(image: Buffer) {
  const { data, info } = await sharp(image)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let minX = info.width,
    minY = info.height,
    maxX = -1,
    maxY = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] > 128) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }
  return { info, minX, minY, maxX, maxY };
}

describe('fitRailImage', () => {
  it('puts a small, low, off-centre garment in the frame: full width, top edge, centred', async () => {
    const input = await cutout(2000, 2000, {
      left: 300,
      top: 900,
      width: 600,
      height: 700,
    });
    const { image, small } = await fitRailImage(input);
    expect(small).toBe(false);
    const { info, minX, minY, maxX } = await visibleBox(image);

    expect(info.width).toBe(RAIL_IMAGE_WIDTH);
    expect(info.height).toBe(RAIL_IMAGE_HEIGHT);
    expect(minY).toBe(0);
    expect(minX).toBeGreaterThanOrEqual(RAIL_IMAGE_SIDE_MARGIN - 1);
    expect(maxX).toBeLessThanOrEqual(RAIL_IMAGE_WIDTH - RAIL_IMAGE_SIDE_MARGIN);
    expect(Math.abs(minX - (RAIL_IMAGE_WIDTH - 1 - maxX))).toBeLessThanOrEqual(
      2
    );
  });

  it('keeps a tall garment inside the frame height', async () => {
    const input = await cutout(800, 3000, {
      left: 100,
      top: 100,
      width: 400,
      height: 2500,
    });
    const { info, minY, maxY } = await visibleBox(
      (await fitRailImage(input)).image
    );
    expect(info.height).toBe(RAIL_IMAGE_HEIGHT);
    expect(minY).toBe(0);
    expect(maxY).toBeLessThanOrEqual(RAIL_IMAGE_HEIGHT - 1);
  });

  it('flags a small cut-out', async () => {
    const input = await cutout(500, 600, {
      left: 50,
      top: 50,
      width: 300,
      height: 400,
    });
    expect((await fitRailImage(input)).small).toBe(true);
  });

  it('refuses a photo without a transparent background', async () => {
    const jpeg = await sharp({
      create: {
        width: 400,
        height: 500,
        channels: 3,
        background: { r: 255, g: 255, b: 255 },
      },
    })
      .jpeg()
      .toBuffer();
    await expect(fitRailImage(jpeg)).rejects.toThrow('transparent background');
  });
});

describe('fitRailImage placed', () => {
  it('keeps a placed frame where the admin put the garment', async () => {
    const input = await cutout(RAIL_IMAGE_WIDTH, RAIL_IMAGE_HEIGHT, {
      left: 300,
      top: 100,
      width: 200,
      height: 300,
    });
    const { image, small } = await fitRailImage(input, { placed: true });
    expect(small).toBe(false);
    const meta = await sharp(image).metadata();
    expect([meta.width, meta.height]).toEqual([
      RAIL_IMAGE_WIDTH,
      RAIL_IMAGE_HEIGHT,
    ]);
    const { info } = await sharp(image)
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
      .toBuffer({ resolveWithObject: true });
    expect(info.trimOffsetLeft).toBe(-300);
    expect(info.trimOffsetTop).toBe(-100);
  });

  it('refuses a placed photo of the wrong size', async () => {
    const input = await cutout(500, 500, {
      left: 10,
      top: 10,
      width: 50,
      height: 50,
    });
    await expect(fitRailImage(input, { placed: true })).rejects.toThrow(
      /1000 × 1250/
    );
  });
});
