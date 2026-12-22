import { useCallback, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

/** Items that go by before stopping. */
const STEPS = 3;
const DURATION_MS = 1500;
/** Already moving on the very first frame, and a long stop. */
const EASING = "cubic-bezier(0.3, 0.5, 0.3, 1)";
/** When the text starts to show up, with the last item almost in place. */
const LANDING_MS = DURATION_MS * 0.6;
/** Share of the carousel on screen that sets it off. */
const VISIBLE_RATIO = 0.3;
/** Points of the movement read from the CSS for each step. */
const SAMPLES = 8;
/** To its new place, when something else calls the entrance off. */
const SETTLE = { duration: 500, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };

/**
 * Entrance of a circular carousel: as it comes into view, the items go by and
 * stop at the active one. Until then the list has `data-spinning`: "wait" (the
 * CSS hides it, so it's never seen standing still), "on" and "landing". And
 * `--spin` is how many steps each item is away from its place. It is called off as
 * soon as the active item changes.
 *
 * The movement is read from the CSS once and handed over to the browser as
 * keyframes, so it stays smooth even if the page is busy. All of that happens
 * while the carousel is still far away: on arrival it only has to press play.
 */
export const useSpinIn = (ref: RefObject<HTMLElement>, active: number) => {
  const stopRef = useRef<(() => void) | null>(null);
  /** Item in front right now, or null when it isn't spinning. */
  const getFront = useRef<(() => number) | null>(null);
  const lastActive = useRef(active);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const items = Array.from(list.children) as HTMLElement[];
    const count = items.length;
    const target = lastActive.current;
    const wrap = (value: number) => ((value % count) + count) % count;
    const half = Math.floor(count / 2);
    let animations: Animation[] = [];
    let landing = 0;
    let preparedWidth = 0;

    const place = (left: number) => {
      items.forEach((item, index) => {
        const offset = wrap(index - target + half) - half;
        const at = wrap(offset + left + count / 2) - count / 2;
        item.style.setProperty("--spin", (at - offset).toFixed(4));
      });
    };

    const clear = () => {
      window.clearTimeout(landing);
      nearby.disconnect();
      visible.disconnect();
      animations.forEach((animation) => animation.cancel());
      animations = [];
      delete list.dataset.spinning;
      items.forEach((item) => item.style.removeProperty("--spin"));
      stopRef.current = null;
      getFront.current = null;
    };

    const prepare = () => {
      animations.forEach((animation) => animation.cancel());
      preparedWidth = list.clientWidth;

      // Every item takes the same path, so between all of them they cover it in
      // just a few readings.
      const path = new Map<number, [Keyframe, Keyframe, Keyframe]>();
      const slot = (steps: number) => Math.round(wrap(steps) * SAMPLES);
      for (let sample = 0; sample < SAMPLES; sample++) {
        place(sample / SAMPLES);
        items.forEach((item, index) => {
          const { transform, opacity, filter, zIndex } = getComputedStyle(item);
          const glow = getComputedStyle(item, "::before").opacity;
          path.set(slot(index - target + sample / SAMPLES), [
            { transform, opacity, filter },
            { zIndex },
            { opacity: glow },
          ]);
        });
      }

      const timing = { duration: DURATION_MS, easing: EASING };
      animations = items.flatMap((item, index) => {
        const frames = Array.from(
          { length: STEPS * SAMPLES + 1 },
          (_, sample) =>
            path.get(slot(index - target + STEPS - sample / SAMPLES))!,
        );
        const pick = (part: 0 | 1 | 2) => frames.map((frame) => frame[part]);
        // The stacking goes apart: it would drag the rest out of the GPU.
        return [
          item.animate(pick(0), timing),
          item.animate(pick(1), timing),
          item.animate(pick(2), { ...timing, pseudoElement: "::before" }),
        ];
      });
      animations.forEach((animation) => animation.pause());
      const [first] = animations;
      first.onfinish = clear;
      getFront.current = () => {
        const progress = first.effect?.getComputedTiming().progress ?? 1;
        return wrap(Math.round(target - STEPS * (1 - progress)));
      };
    };

    const spin = () => {
      // The positions are in pixels: another width needs them again.
      if (list.clientWidth !== preparedWidth) prepare();
      list.dataset.spinning = "on";
      animations.forEach((animation) => animation.play());
      landing = window.setTimeout(() => {
        list.dataset.spinning = "landing";
      }, LANDING_MS);
    };

    // Lazy images only load once on screen, too late for the ones going by.
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        nearby.disconnect();
        list.querySelectorAll("img").forEach((image) => {
          image.loading = "eager";
          image.decode().catch(() => undefined);
        });
        prepare();
      },
      { root: list.closest(".portfolio__scroll"), rootMargin: "150% 0px" },
    );

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < VISIBLE_RATIO) return;
        visible.disconnect();
        spin();
      },
      { threshold: VISIBLE_RATIO },
    );

    list.dataset.spinning = "wait";
    place(STEPS);
    nearby.observe(list);
    visible.observe(list);

    getFront.current = () => wrap(target - STEPS);
    stopRef.current = () => {
      const from = items.map((item) => {
        const { transform, opacity, filter } = getComputedStyle(item);
        return { transform, opacity, filter };
      });
      clear();
      items.forEach((item, index) => item.animate([from[index], {}], SETTLE));
    };
    return clear;
  }, [ref]);

  useLayoutEffect(() => {
    if (lastActive.current === active) return;
    lastActive.current = active;
    stopRef.current?.();
  }, [active]);

  /** Stops it by hand, and tells which item was in front (null if still). */
  return useCallback(() => {
    const front = getFront.current?.() ?? null;
    // With another item in front, it stops when that one becomes the active.
    if (front === lastActive.current) stopRef.current?.();
    return front;
  }, []);
};
