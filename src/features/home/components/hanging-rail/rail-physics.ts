// Pure maths for the "The best sellers" hanging rail (no DOM, so it is
// unit-tested). The rail is a loop: `position` is a float index of the piece
// at the centre and grows without bound; pieces wrap around it.
//
// Motion is two springs stepped each animation frame:
// - the rail slides `position` towards `target` (a whole number),
// - the garments swing like pendulums hung from the rod: the rail's
//   acceleration pushes them back, then they settle.

export type RailState = {
  position: number;
  velocity: number; // pieces per second
  angle: number; // swing, degrees
  angularVelocity: number; // degrees per second
};

export type RailTuning = {
  stiffness: number;
  damping: number;
  swingStiffness: number;
  swingDamping: number;
  // Degrees of swing per (piece / s²) of rail acceleration
  swingGain: number;
  maxAngle: number;
};

export const RAIL_TUNING: RailTuning = {
  stiffness: 90,
  damping: 19,
  swingStiffness: 60,
  swingDamping: 4.5,
  swingGain: 1.2,
  maxAngle: 6,
};

// Reduced motion: a quick slide that doesn't overshoot, and no swing
export const RAIL_TUNING_REDUCED: RailTuning = {
  stiffness: 220,
  damping: 30,
  swingStiffness: 60,
  swingDamping: 4.5,
  swingGain: 0,
  maxAngle: 0,
};

export const RESTING: Omit<RailState, 'position'> = {
  velocity: 0,
  angle: 0,
  angularVelocity: 0,
};

// The longest frame we simulate in one go (a background tab can hand us a
// huge gap); longer frames are split into steps of this size.
const MAX_STEP = 1 / 60;

export function stepRail(
  state: RailState,
  target: number,
  dt: number,
  tuning: RailTuning = RAIL_TUNING
): RailState {
  let next = state;
  let left = Math.min(Math.max(dt, 0), 0.25);
  while (left > 1e-9) {
    const h = Math.min(left, MAX_STEP);
    next = singleStep(next, target, h, tuning);
    left -= h;
  }
  return next;
}

function singleStep(
  state: RailState,
  target: number,
  h: number,
  t: RailTuning
): RailState {
  const acceleration =
    t.stiffness * (target - state.position) - t.damping * state.velocity;
  // Semi-implicit Euler: stable for these stiffnesses at 60 fps
  const velocity = state.velocity + acceleration * h;
  const position = state.position + velocity * h;

  const swingForce =
    -t.swingStiffness * state.angle -
    t.swingDamping * state.angularVelocity -
    t.swingGain * acceleration * 10;
  const angularVelocity = state.angularVelocity + swingForce * h;
  const angle = clamp(
    state.angle + angularVelocity * h,
    -t.maxAngle,
    t.maxAngle
  );

  return { position, velocity, angle, angularVelocity };
}

// True once the rail and the swing have come to rest at the target
export function isSettled(state: RailState, target: number) {
  return (
    Math.abs(target - state.position) < 0.0005 &&
    Math.abs(state.velocity) < 0.005 &&
    Math.abs(state.angle) < 0.02 &&
    Math.abs(state.angularVelocity) < 0.05
  );
}

// Where piece `index` sits relative to the centre, in pieces, on a loop of
// `count`: in [-count / 2, count / 2)
export function loopOffset(index: number, position: number, count: number) {
  if (count <= 0) return 0;
  const raw = index - position;
  return raw - count * Math.floor(raw / count + 0.5);
}

// The real item (0 … count - 1) at a float position on the loop
export function itemAt(position: number, count: number) {
  if (count <= 0) return 0;
  return mod(Math.round(position), count);
}

// The target that brings item `index` to the centre the short way round
export function targetFor(index: number, position: number, count: number) {
  return Math.round(position + loopOffset(index, position, count));
}

// Size and fade by distance from the centre: the centred piece is a little
// bigger, the rest a little smaller and lighter
export function pieceLook(offset: number) {
  const nearness = Math.max(0, 1 - Math.abs(offset));
  return {
    scale: 0.92 + 0.14 * nearness,
    opacity: Math.abs(offset) > 2.6 ? 0.85 : 1,
    zIndex: 10 - Math.min(9, Math.round(Math.abs(offset) * 2)),
  };
}

// Where a drag should land: the nearest piece, nudged by how fast it was
// thrown (pieces per second), at most `maxSkip` pieces past the release
export function dragTarget(position: number, velocity: number, maxSkip = 3) {
  const projected = position + clamp(velocity * 0.18, -maxSkip, maxSkip);
  return Math.round(projected);
}

// How many copies of the list the loop needs so there is no gap at the
// edges: enough slots to cover `visible` pieces on each side of the centre
export function loopCopies(count: number, visible: number) {
  if (count <= 0) return 0;
  return Math.max(1, Math.ceil((2 * visible + 1) / count));
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

// --- Following the cursor -------------------------------------------------
// Under a mouse the rail leans a little towards the cursor, and a garment
// the cursor brushes past swings on its own, as if touched.

// Pieces the rail leans at most (cursor at the track's edge)
export const MAX_LEAN = 0.32;

// How far the rail leans for a cursor at `nx` (-1 left edge … 1 right edge
// of the track): the pieces move towards the cursor
export function cursorLean(nx: number, maxLean = MAX_LEAN) {
  return -clamp(nx, -1, 1) * maxLean;
}

export type Swing = { angle: number; angularVelocity: number };
export const STILL: Swing = { angle: 0, angularVelocity: 0 };

export type SwingTuning = {
  stiffness: number;
  damping: number;
  maxAngle: number;
};
// A looser pendulum than the rail's, so a brushed garment sways a few times
export const BRUSH_TUNING: SwingTuning = {
  stiffness: 38,
  damping: 2.6,
  maxAngle: 9,
};

export function stepSwing(
  swing: Swing,
  dt: number,
  t: SwingTuning = BRUSH_TUNING
): Swing {
  let { angle, angularVelocity } = swing;
  let left = Math.min(Math.max(dt, 0), 0.25);
  while (left > 1e-9) {
    const h = Math.min(left, MAX_STEP);
    angularVelocity += (-t.stiffness * angle - t.damping * angularVelocity) * h;
    angle = clamp(angle + angularVelocity * h, -t.maxAngle, t.maxAngle);
    left -= h;
  }
  return { angle, angularVelocity };
}

export function swingSettled(swing: Swing) {
  return Math.abs(swing.angle) < 0.02 && Math.abs(swing.angularVelocity) < 0.05;
}

// The push (degrees per second) a cursor moving at `vx` px/s gives a
// garment whose centre is `distance` px away; nothing beyond `reach`. A
// cursor moving right swings the hem right (a negative CSS rotation).
export function brushImpulse(vx: number, distance: number, reach: number) {
  if (reach <= 0 || distance >= reach) return 0;
  const falloff = 1 - distance / reach;
  return clamp(-vx * 0.05 * falloff, -90, 90);
}
