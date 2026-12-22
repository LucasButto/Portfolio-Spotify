/**
 * Keeps an element still on the screen while something above it folds, which
 * would otherwise carry it away from the finger that has just tapped it.
 * `list` holds them both: it lasts as long as its rows are folding.
 */
export const holdInPlace = (element: HTMLElement, list: HTMLElement): void => {
  const scroller = element.closest("main");
  if (!scroller) return;

  const top = element.getBoundingClientRect().top;

  const hold = () => {
    scroller.scrollTop += element.getBoundingClientRect().top - top;

    const isFolding = list
      .getAnimations({ subtree: true })
      .some(
        (animation) =>
          animation instanceof CSSTransition &&
          animation.transitionProperty === "grid-template-rows",
      );
    if (isFolding) requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
};
