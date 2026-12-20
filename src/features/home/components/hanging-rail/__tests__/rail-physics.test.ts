import {
  brushImpulse,
  cursorLean,
  MAX_LEAN,
  stepSwing,
  Swing,
  swingSettled,
  dragTarget,
  isSettled,
  itemAt,
  loopCopies,
  loopOffset,
  pieceLook,
  RAIL_TUNING_REDUCED,
  RailState,
  RESTING,
  stepRail,
  targetFor,
} from '@/features/home/components/hanging-rail/rail-physics';

function run(
  state: RailState,
  target: number,
  seconds: number,
  tuning?: typeof RAIL_TUNING_REDUCED
) {
  let s = state;
  for (let t = 0; t < seconds; t += 1 / 60) {
    s = stepRail(s, target, 1 / 60, tuning);
  }
  return s;
}

describe('loopOffset', () => {
  it('measures the short way round', () => {
    expect(loopOffset(0, 0, 10)).toBe(0);
    expect(loopOffset(1, 0, 10)).toBe(1);
    expect(loopOffset(9, 0, 10)).toBe(-1);
    expect(loopOffset(5, 0, 10)).toBe(-5);
    expect(loopOffset(2, 11.5, 10)).toBeCloseTo(0.5);
  });

  it('stays in [-count / 2, count / 2)', () => {
    for (let p = -25; p < 25; p += 0.37) {
      for (let i = 0; i < 7; i++) {
        const offset = loopOffset(i, p, 7);
        expect(offset).toBeGreaterThanOrEqual(-3.5);
        expect(offset).toBeLessThan(3.5);
      }
    }
  });
});

describe('itemAt and targetFor', () => {
  it('maps any position to a real item', () => {
    expect(itemAt(0, 5)).toBe(0);
    expect(itemAt(-1, 5)).toBe(4);
    expect(itemAt(12.4, 5)).toBe(2);
    expect(itemAt(12.6, 5)).toBe(3);
  });

  it('picks the nearest target for an item', () => {
    expect(targetFor(9, 0, 10)).toBe(-1);
    expect(targetFor(2, 20, 10)).toBe(22);
    expect(itemAt(targetFor(7, 33, 10), 10)).toBe(7);
  });
});

describe('stepRail', () => {
  it('slides to the target and comes to rest', () => {
    const end = run({ position: 0, ...RESTING }, 1, 3);
    expect(end.position).toBeCloseTo(1, 3);
    expect(isSettled(end, 1)).toBe(true);
  });

  it('swings the garments against the move, within the limit', () => {
    let s: RailState = { position: 0, ...RESTING };
    let maxAngle = 0;
    for (let i = 0; i < 30; i++) {
      s = stepRail(s, 1, 1 / 60);
      maxAngle = Math.max(maxAngle, Math.abs(s.angle));
    }
    expect(maxAngle).toBeGreaterThan(1);
    expect(maxAngle).toBeLessThanOrEqual(6);
  });

  it('does not swing with reduced motion', () => {
    let s: RailState = { position: 0, ...RESTING };
    for (let i = 0; i < 60; i++) {
      s = stepRail(s, 1, 1 / 60, RAIL_TUNING_REDUCED);
      expect(s.angle).toBe(0);
    }
    expect(s.position).toBeCloseTo(1, 2);
  });

  it('survives a long frame', () => {
    const s = stepRail({ position: 0, ...RESTING }, 1, 5);
    expect(Number.isFinite(s.position)).toBe(true);
    expect(Math.abs(s.position)).toBeLessThan(2);
  });
});

describe('pieceLook', () => {
  it('makes the centred piece the biggest', () => {
    expect(pieceLook(0).scale).toBeCloseTo(1.06);
    expect(pieceLook(1).scale).toBeCloseTo(0.92);
    expect(pieceLook(0.5).scale).toBeCloseTo(0.99);
    expect(pieceLook(0).zIndex).toBeGreaterThan(pieceLook(2).zIndex);
  });
});

describe('dragTarget', () => {
  it('lands on the nearest piece, nudged by the throw', () => {
    expect(dragTarget(2.3, 0)).toBe(2);
    expect(dragTarget(2.3, 6)).toBe(3);
    expect(dragTarget(2.3, -100)).toBe(-1);
  });
});

describe('loopCopies', () => {
  it('repeats short lists so the edges never show a gap', () => {
    expect(loopCopies(10, 3)).toBe(1);
    expect(loopCopies(3, 3)).toBe(3);
    expect(loopCopies(4, 2)).toBe(2);
    expect(loopCopies(0, 3)).toBe(0);
  });
});

describe('following the cursor', () => {
  it('leans the rail towards the cursor, within limits', () => {
    expect(cursorLean(1)).toBeCloseTo(-MAX_LEAN);
    expect(cursorLean(-1)).toBeCloseTo(MAX_LEAN);
    expect(cursorLean(0)).toBeCloseTo(0);
    expect(cursorLean(5)).toBeCloseTo(-MAX_LEAN);
  });

  it('pushes only garments within reach, hardest at the centre', () => {
    expect(brushImpulse(800, 200, 100)).toBe(0);
    const near = Math.abs(brushImpulse(800, 10, 100));
    const far = Math.abs(brushImpulse(800, 80, 100));
    expect(near).toBeGreaterThan(far);
    expect(Math.sign(brushImpulse(800, 0, 100))).toBe(-1);
    expect(Math.abs(brushImpulse(1e6, 0, 100))).toBe(90);
  });

  it('lets a brushed garment sway and come to rest', () => {
    let swing: Swing = { angle: 0, angularVelocity: 60 };
    swing = stepSwing(swing, 0.1);
    expect(Math.abs(swing.angle)).toBeGreaterThan(1);
    for (let i = 0; i < 600; i++) swing = stepSwing(swing, 1 / 60);
    expect(swingSettled(swing)).toBe(true);
  });
});
