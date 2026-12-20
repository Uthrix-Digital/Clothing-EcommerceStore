'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  brushImpulse,
  cursorLean,
  dragTarget,
  isSettled,
  itemAt,
  loopOffset,
  pieceLook,
  RAIL_TUNING,
  RAIL_TUNING_REDUCED,
  RailState,
  RailTuning,
  RESTING,
  stepRail,
  stepSwing,
  STILL,
  Swing,
  swingSettled,
  targetFor,
} from '@/features/home/components/hanging-rail/rail-physics';

// While a finger or mouse drags the rail, the rail follows it closely (a
// stiff spring), so the garments still swing from the movement
const DRAG_TUNING: RailTuning = {
  ...RAIL_TUNING,
  stiffness: 700,
  damping: 55,
};
// Pixels a pointer must move before a press counts as a drag, not a click
const DRAG_THRESHOLD = 6;
// Pieces further than this from the centre are not drawn
const HIDE_BEYOND = 4.6;

// Inline style for a piece at `offset` pieces from the centre. The step
// between pieces is the CSS variable --rail-step, so the server render and
// every screen size place them without measuring.
export function pieceTransform(offset: number, angle: number) {
  const { scale, opacity, zIndex } = pieceLook(offset);
  return {
    transform: `translate3d(calc(var(--rail-step) * ${offset.toFixed(4)}), 0, 0) rotate(${angle.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
    opacity: String(opacity),
    zIndex: String(zIndex),
    visibility: Math.abs(offset) > HIDE_BEYOND ? 'hidden' : 'visible',
  } as const;
}

// Drives the hanging rail: `slots` pieces on a loop (the product list, repeated
// when short), each `count`-th slot showing the same product. Positions are
// written straight to the DOM every animation frame; React only re-renders
// when the centred product changes.
export function useHangingRail({
  count,
  slots,
  interval,
  paused,
}: {
  count: number;
  slots: number;
  interval: number;
  // Paused from outside (the quick view is open)
  paused: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pieces = useRef<(HTMLElement | null)[]>([]);
  const state = useRef<RailState>({ position: 0, ...RESTING });
  const target = useRef(0);
  const frame = useRef<number | null>(null);
  const lastTime = useRef<number | null>(null);
  const reduced = useRef(false);
  const drag = useRef<{
    pointerId: number;
    startX: number;
    startPosition: number;
    step: number;
    moved: boolean;
    lastX: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  // Set after a drag, so the click that ends it doesn't open a piece
  const suppressClick = useRef(false);
  // Following a mouse: how far the rail leans towards the cursor (pieces),
  // each piece's own sway when the cursor brushes past, and the cursor's
  // last position to measure its speed
  const lean = useRef(0);
  const swings = useRef<Swing[]>([]);
  const lastMouse = useRef<{ x: number; time: number } | null>(null);

  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const setPieceRef = useCallback(
    (slot: number) => (element: HTMLElement | null) => {
      pieces.current[slot] = element;
    },
    []
  );

  const draw = useCallback(() => {
    const { position, angle } = state.current;
    pieces.current.forEach((element, slot) => {
      if (!element) return;
      const offset = loopOffset(slot, position, slots);
      // Pieces nearer the centre lag a touch, so the row doesn't swing as one
      const style = pieceTransform(
        offset,
        angle * (1 - Math.min(Math.abs(offset), 3) * 0.08) +
          (swings.current[slot]?.angle ?? 0)
      );
      element.style.transform = style.transform;
      element.style.opacity = style.opacity;
      element.style.zIndex = style.zIndex;
      element.style.visibility = style.visibility;
    });
    const centred = itemAt(position, slots) % count;
    setActive((current) => (current === centred ? current : centred));
  }, [count, slots]);

  const tick = useCallback(
    (time: number) => {
      const dt =
        lastTime.current === null ? 1 / 60 : (time - lastTime.current) / 1000;
      lastTime.current = time;
      const tuning = drag.current
        ? DRAG_TUNING
        : reduced.current
          ? RAIL_TUNING_REDUCED
          : RAIL_TUNING;
      const goal = target.current + (drag.current ? 0 : lean.current);
      state.current = stepRail(state.current, goal, dt, tuning);
      let swaying = false;
      swings.current.forEach((swing, slot) => {
        if (swingSettled(swing)) return;
        const next = stepSwing(swing, dt);
        swings.current[slot] = swingSettled(next) ? STILL : next;
        swaying = true;
      });
      draw();

      if (!drag.current && !swaying && isSettled(state.current, goal)) {
        state.current = { position: goal, ...RESTING };
        draw();
        frame.current = null;
        lastTime.current = null;
        return;
      }
      frame.current = requestAnimationFrame(tick);
    },
    [draw]
  );

  const kick = useCallback(() => {
    if (frame.current === null) {
      lastTime.current = null;
      frame.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    []
  );

  const moveBy = useCallback(
    (step: number) => {
      target.current = Math.round(target.current) + step;
      kick();
    },
    [kick]
  );
  const next = useCallback(() => moveBy(1), [moveBy]);
  const prev = useCallback(() => moveBy(-1), [moveBy]);

  // Brings a product to the centre the short way round, whichever copy of it
  // is nearest
  const goTo = useCallback(
    (item: number) => {
      const position = state.current.position;
      let best = target.current;
      let bestDistance = Infinity;
      for (let slot = item; slot < slots; slot += count) {
        const candidate = targetFor(slot, position, slots);
        const distance = Math.abs(candidate - position);
        if (distance < bestDistance) {
          best = candidate;
          bestDistance = distance;
        }
      }
      target.current = best;
      kick();
    },
    [count, slots, kick]
  );

  // Brings the piece in `slot` to the centre (a click on a side piece)
  const goToSlot = useCallback(
    (slot: number) => {
      target.current = targetFor(slot, state.current.position, slots);
      kick();
    },
    [slots, kick]
  );

  // Whether the piece in `slot` is the centred one
  const isCentred = useCallback(
    (slot: number) =>
      Math.abs(loopOffset(slot, state.current.position, slots)) < 0.5,
    [slots]
  );

  // Reads (and forgets) whether the last press was a drag
  const consumeDrag = useCallback(() => {
    const was = suppressClick.current;
    suppressClick.current = false;
    return was;
  }, []);

  // Reduced motion, page visibility and whether the rail is on screen
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      reduced.current = query.matches;
      setReducedMotion(query.matches);
    };
    updateMotion();
    query.addEventListener('change', updateMotion);

    const updateVisible = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisible);

    const track = trackRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 }
    );
    if (track) observer.observe(track);

    return () => {
      query.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisible);
      observer.disconnect();
    };
  }, []);

  // Autoplay: one step every `interval` while nobody is looking closer
  const autoplay =
    count > 1 &&
    !reducedMotion &&
    !paused &&
    !hovered &&
    !focused &&
    !dragging &&
    inView &&
    pageVisible;
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(next, interval);
    return () => window.clearTimeout(timer);
  }, [autoplay, active, interval, next]);

  // Pointer handlers for the track: drag or swipe sideways; vertical swipes
  // still scroll the page (touch-action: pan-y on the track)
  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || count < 2) return;
      const piece = pieces.current.find(Boolean);
      const step = piece ? piece.offsetWidth * 1.15 : 200;
      lean.current = 0;
      drag.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startPosition: state.current.position,
        step,
        moved: false,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
      };
      suppressClick.current = false;
    },
    [count]
  );

  // A mouse over the rail (not dragging): the rail leans towards it, and
  // garments it brushes past sway
  const followMouse = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse' || reduced.current) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0) {
        lean.current = cursorLean(
          ((event.clientX - rect.left) / rect.width) * 2 - 1
        );
      }
      const previous = lastMouse.current;
      lastMouse.current = { x: event.clientX, time: event.timeStamp };
      if (previous) {
        const elapsed = Math.max(event.timeStamp - previous.time, 8) / 1000;
        const vx = (event.clientX - previous.x) / elapsed;
        pieces.current.forEach((element, slot) => {
          if (!element || element.style.visibility === 'hidden') return;
          const box = element.getBoundingClientRect();
          if (event.clientY < box.top || event.clientY > box.bottom) return;
          const push = brushImpulse(
            vx,
            Math.abs(event.clientX - (box.left + box.width / 2)),
            box.width * 0.6
          );
          if (push === 0) return;
          const swing = swings.current[slot] ?? STILL;
          swings.current[slot] = {
            angle: swing.angle,
            angularVelocity: swing.angularVelocity + push,
          };
        });
      }
      kick();
    },
    [kick]
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const current = drag.current;
      if (!current?.moved) followMouse(event);
      if (!current || current.pointerId !== event.pointerId) return;
      const dx = event.clientX - current.startX;
      if (!current.moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        current.moved = true;
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      const elapsed = Math.max(event.timeStamp - current.lastTime, 1) / 1000;
      const instant = -(event.clientX - current.lastX) / current.step / elapsed;
      current.velocity = current.velocity * 0.6 + instant * 0.4;
      current.lastX = event.clientX;
      current.lastTime = event.timeStamp;
      target.current = current.startPosition - dx / current.step;
      kick();
    },
    [kick, followMouse]
  );

  const endDrag = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const current = drag.current;
      if (!current || current.pointerId !== event.pointerId) return;
      drag.current = null;
      if (!current.moved) return;
      suppressClick.current = true;
      setDragging(false);
      target.current = dragTarget(target.current, current.velocity);
      kick();
    },
    [kick]
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      }
    },
    [next, prev]
  );

  return {
    trackRef,
    setPieceRef,
    active,
    next,
    prev,
    goTo,
    goToSlot,
    isCentred,
    consumeDrag,
    trackHandlers: {
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'mouse') setHovered(true);
      },
      onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'mouse') return;
        setHovered(false);
        lean.current = 0;
        lastMouse.current = null;
        kick();
      },
    },
    sectionHandlers: {
      // Keyboard focus pauses; a mouse click on an arrow doesn't
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        if (event.target.matches(':focus-visible')) setFocused(true);
      },
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      },
    },
  };
}
