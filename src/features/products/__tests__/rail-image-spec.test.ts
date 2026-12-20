import {
  RAIL_IMAGE_HEIGHT,
  RAIL_IMAGE_SIDE_MARGIN,
  RAIL_IMAGE_WIDTH,
  RAIL_SCALE_MIN,
  alphaBounds,
  clampRailAdjust,
  hasClearBorder,
  placeRailGarment,
} from '@/features/products/rail-image-spec';

// RGBA pixels, transparent, with an opaque rectangle
function pixels(
  width: number,
  height: number,
  box?: { x: number; y: number; width: number; height: number }
) {
  const data = new Uint8ClampedArray(width * height * 4);
  if (box) {
    for (let y = box.y; y < box.y + box.height; y++) {
      for (let x = box.x; x < box.x + box.width; x++) {
        data[(y * width + x) * 4 + 3] = 255;
      }
    }
  }
  return data;
}

describe('placeRailGarment', () => {
  it('fits a wide garment across the frame, centred, at the top', () => {
    const place = placeRailGarment(400, 300);
    expect(place.width).toBeCloseTo(
      RAIL_IMAGE_WIDTH - 2 * RAIL_IMAGE_SIDE_MARGIN
    );
    expect(place.left).toBeCloseTo(RAIL_IMAGE_SIDE_MARGIN);
    expect(place.top).toBe(0);
  });

  it('keeps a tall garment inside the frame height', () => {
    const place = placeRailGarment(100, 400);
    expect(place.height).toBeCloseTo(RAIL_IMAGE_HEIGHT);
    expect(place.left + place.width / 2).toBeCloseTo(RAIL_IMAGE_WIDTH / 2);
  });

  it('applies the admin scale and move', () => {
    const base = placeRailGarment(400, 300);
    const moved = placeRailGarment(400, 300, { scale: 0.5, x: 20, y: 30 });
    expect(moved.width).toBeCloseTo(base.width / 2);
    expect(moved.left + moved.width / 2).toBeCloseTo(RAIL_IMAGE_WIDTH / 2 + 20);
    expect(moved.top).toBe(30);
  });
});

describe('clampRailAdjust', () => {
  it('keeps the whole garment inside the frame', () => {
    // 400 × 300 fits 920 wide; at most 1000 / 920 bigger
    const big = clampRailAdjust({ scale: 9, x: 5000, y: -5000 }, 400, 300);
    expect(big.scale).toBeCloseTo(RAIL_IMAGE_WIDTH / 920);
    expect(big.x).toBeCloseTo(0);
    expect(big.y).toBe(0);
    const place = placeRailGarment(400, 300, big);
    expect(place.left).toBeCloseTo(0);
    expect(place.left + place.width).toBeCloseTo(RAIL_IMAGE_WIDTH);
  });

  it('lets a smaller garment move only as far as the frame edges', () => {
    const small = clampRailAdjust({ scale: 0.5, x: 5000, y: 5000 }, 400, 300);
    const place = placeRailGarment(400, 300, small);
    expect(place.left + place.width).toBeCloseTo(RAIL_IMAGE_WIDTH);
    expect(place.top + place.height).toBeCloseTo(RAIL_IMAGE_HEIGHT);
  });

  it('never scales below the minimum', () => {
    expect(clampRailAdjust({ scale: 0, x: 0, y: 0 }, 400, 300).scale).toBe(
      RAIL_SCALE_MIN
    );
  });
});

describe('alphaBounds', () => {
  it('finds the box of the visible pixels', () => {
    const box = { x: 3, y: 2, width: 4, height: 5 };
    expect(alphaBounds(pixels(10, 10, box), 10, 10)).toEqual(box);
  });

  it('returns null when nothing shows', () => {
    expect(alphaBounds(pixels(5, 5), 5, 5)).toBeNull();
  });
});

describe('hasClearBorder', () => {
  it('is true for a cut-out and false for a photo with a background', () => {
    expect(
      hasClearBorder(
        pixels(10, 10, { x: 2, y: 2, width: 6, height: 6 }),
        10,
        10
      )
    ).toBe(true);
    expect(
      hasClearBorder(
        pixels(10, 10, { x: 0, y: 0, width: 10, height: 10 }),
        10,
        10
      )
    ).toBe(false);
  });
});
