import { useEffect } from "react";
import type { RefObject } from "react";

/** The drag only exists while the dialog is a bottom sheet, not a centered card. */
const SHEET_QUERY = "(max-width: 767.98px)";
/** Finger travel before a touch counts as a drag instead of a tap. */
const SLOP = 8;
/** Dragging past this share of the sheet (or this many px) dismisses it… */
const DISMISS_RATIO = 0.22;
const DISMISS_DISTANCE = 150;
/** …and so does a flick faster than this, in px/ms. */
const DISMISS_VELOCITY = 0.55;
/** Only the movement in this window counts towards the flick speed. */
const VELOCITY_WINDOW_MS = 100;
const MIN_EXIT_VELOCITY = 0.9;
const MIN_EXIT_MS = 140;
const MAX_EXIT_MS = 300;
const SNAP_BACK_MS = 320;

interface Sample {
  time: number;
  y: number;
}

/**
 * Lets a bottom sheet follow the finger downwards. The content keeps scrolling
 * as usual; the sheet only starts moving once that scroll is back at the top.
 */
export const useSheetDrag = (
  panelRef: RefObject<HTMLElement>,
  scrollRef: RefObject<HTMLElement>,
  enabled: boolean,
  onDismiss: () => void,
) => {
  useEffect(() => {
    const panel = panelRef.current;
    if (!enabled || !panel) return;

    let startX = 0;
    let startY = Number.NaN;
    let dragging = false;
    let dismissed = false;
    let samples: Sample[] = [];
    let snapTimeout = 0;

    const reset = () => {
      panel.style.transition = "";
      panel.style.transform = "";
    };

    const snapBack = () => {
      panel.style.transition = `transform ${SNAP_BACK_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`;
      panel.style.transform = "";
      snapTimeout = window.setTimeout(reset, SNAP_BACK_MS + 20);
    };

    const onTouchStart = (event: TouchEvent) => {
      // A second finger mustn't abandon a sheet that is already halfway down.
      if (dragging) return;

      if (
        event.touches.length !== 1 ||
        !window.matchMedia(SHEET_QUERY).matches
      ) {
        startY = Number.NaN;
        return;
      }

      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      samples = [{ time: performance.now(), y: touch.clientY }];
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (Number.isNaN(startY) || !touch) return;

      if (!dragging) {
        const scroller = scrollRef.current;
        if (scroller && scroller.scrollTop > 0) {
          startX = touch.clientX;
          startY = touch.clientY;
          return;
        }

        const deltaY = touch.clientY - startY;
        const deltaX = touch.clientX - startX;
        if (deltaY < SLOP || deltaY < Math.abs(deltaX)) return;

        dragging = true;
        startY = touch.clientY - deltaY + SLOP;
        window.clearTimeout(snapTimeout);
        panel.style.transition = "none";
      }

      if (event.cancelable) event.preventDefault();
      panel.style.transform = `translateY(${Math.max(0, touch.clientY - startY)}px)`;

      const now = performance.now();
      samples.push({ time: now, y: touch.clientY });
      samples = samples.filter(({ time }) => now - time < VELOCITY_WINDOW_MS);
    };

    const onTouchEnd = () => {
      startY = Number.NaN;
      if (!dragging) return;
      dragging = false;

      const offset = new DOMMatrix(getComputedStyle(panel).transform).m42;
      const now = performance.now();
      const recent = samples.filter(
        ({ time }) => now - time < VELOCITY_WINDOW_MS,
      );
      const first = recent[0];
      const last = recent[recent.length - 1];
      const velocity =
        first && last && last.time > first.time
          ? (last.y - first.y) / (last.time - first.time)
          : 0;

      const threshold = Math.min(
        DISMISS_DISTANCE,
        panel.offsetHeight * DISMISS_RATIO,
      );
      if (offset <= threshold && velocity <= DISMISS_VELOCITY) {
        snapBack();
        return;
      }

      // Keep the finger's momentum on the way out instead of restarting the
      // standard exit curve from wherever the sheet was let go.
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const distance = window.innerHeight - panel.getBoundingClientRect().top;
        const duration = Math.min(
          MAX_EXIT_MS,
          Math.max(
            MIN_EXIT_MS,
            distance / Math.max(velocity, MIN_EXIT_VELOCITY),
          ),
        );
        dismissed = true;
        panel.style.transition = `transform ${Math.round(duration)}ms linear`;
        panel.style.transform = `translateY(${Math.round(offset + distance + 24)}px)`;
      } else {
        reset();
      }
      onDismiss();
    };

    panel.addEventListener("touchstart", onTouchStart, { passive: true });
    panel.addEventListener("touchmove", onTouchMove, { passive: false });
    panel.addEventListener("touchend", onTouchEnd, { passive: true });
    panel.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      panel.removeEventListener("touchstart", onTouchStart);
      panel.removeEventListener("touchmove", onTouchMove);
      panel.removeEventListener("touchend", onTouchEnd);
      panel.removeEventListener("touchcancel", onTouchEnd);
      window.clearTimeout(snapTimeout);
      if (!dismissed) reset();
    };
  }, [panelRef, scrollRef, enabled, onDismiss]);
};
