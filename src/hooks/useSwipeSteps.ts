import { useRef } from "react";
import type { MouseEvent, PointerEvent, RefObject } from "react";

/** Travel before a press counts as a drag instead of a click. */
const SLOP = 8;
/** A flick faster than this (px/ms) moves one step however short it was. */
const FLICK_VELOCITY = 0.35;
/** Only the movement in this window counts towards the flick speed. */
const VELOCITY_WINDOW_MS = 100;
/** One item per swipe, so there is always another one coming in. */
const MAX_STEPS = 1;

interface Sample {
  time: number;
  x: number;
}

interface Drag {
  pointerId: number;
  startX: number;
  moving: boolean;
  samples: Sample[];
}

/**
 * Horizontal swiping for a carousel, only with a finger or a pen. While it
 * moves, the element gets `data-dragging` and a `--drag` custom property (in
 * steps, so -0.5 is half an item to the left) for the CSS to follow; on release
 * `onStep` gets how many items to advance.
 */
export const useSwipeSteps = (
  ref: RefObject<HTMLElement>,
  /** Distance between two items, in px. */
  getStepWidth: () => number,
  onStep: (steps: number) => void,
  onStart?: () => void,
) => {
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse") return;
    if (drag.current || event.button !== 0) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      moving: false,
      samples: [{ time: event.timeStamp, x: event.clientX }],
    };
  };

  const onPointerMove = (event: PointerEvent) => {
    const current = drag.current;
    const element = ref.current;
    if (!current || !element || event.pointerId !== current.pointerId) return;

    // The button was released somewhere we couldn't see it.
    if (event.buttons === 0) {
      finish(event, false);
      return;
    }

    const delta = event.clientX - current.startX;
    if (!current.moving) {
      if (Math.abs(delta) < SLOP) return;
      current.moving = true;
      current.startX += Math.sign(delta) * SLOP;
      element.setPointerCapture(event.pointerId);
      element.dataset.dragging = "";
      onStart?.();
    }

    const steps = (event.clientX - current.startX) / getStepWidth();
    element.style.setProperty(
      "--drag",
      Math.max(-MAX_STEPS, Math.min(MAX_STEPS, steps)).toFixed(4),
    );

    current.samples = [
      ...current.samples,
      { time: event.timeStamp, x: event.clientX },
    ].filter(({ time }) => event.timeStamp - time < VELOCITY_WINDOW_MS);
  };

  const finish = (event: PointerEvent, commit: boolean) => {
    const current = drag.current;
    const element = ref.current;
    if (!current || event.pointerId !== current.pointerId) return;
    drag.current = null;
    if (!current.moving || !element) return;

    delete element.dataset.dragging;
    element.style.removeProperty("--drag");
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    });
    if (!commit) return;

    const distance = event.clientX - current.startX;
    const recent = current.samples.filter(
      ({ time }) => event.timeStamp - time < VELOCITY_WINDOW_MS,
    );
    const first = recent[0];
    const velocity =
      first && event.timeStamp > first.time
        ? (event.clientX - first.x) / (event.timeStamp - first.time)
        : 0;

    let steps = Math.round(distance / getStepWidth());
    if (steps === 0 && Math.abs(velocity) > FLICK_VELOCITY) {
      steps = Math.sign(velocity);
    }
    steps = Math.max(-MAX_STEPS, Math.min(MAX_STEPS, steps));
    // Dragging to the left brings in what is on the right.
    if (steps !== 0) onStep(-steps);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: (event: PointerEvent) => finish(event, true),
    onPointerCancel: (event: PointerEvent) => finish(event, false),
    onClickCapture: (event: MouseEvent) => {
      if (!suppressClick.current) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };
};
