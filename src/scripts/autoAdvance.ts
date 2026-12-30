/** Each carousel starts a fresh interval when it becomes visible or interaction ends. */
export function autoAdvance(
  region: HTMLElement,
  advance: () => void,
  hoverTarget: HTMLElement,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    touching = false,
    hovering = false;
  let timer: number | undefined;
  function restart() {
    window.clearTimeout(timer);
    if (
      !visible ||
      reduced.matches ||
      document.hidden ||
      touching ||
      hovering ||
      region.matches(":focus-within")
    )
      return;
    timer = window.setTimeout(() => {
      advance();
      restart();
    }, 3000);
  }
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      restart();
    },
    { threshold: 0.25 },
  ).observe(region);
  reduced.addEventListener("change", restart);
  document.addEventListener("visibilitychange", restart);
  region.addEventListener("focusin", restart);
  region.addEventListener("focusout", () => queueMicrotask(restart));
  hoverTarget.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      hovering = true;
      restart();
    }
  });
  hoverTarget.addEventListener("pointerleave", () => {
    hovering = false;
    restart();
  });
  region.addEventListener(
    "touchstart",
    () => {
      touching = true;
      restart();
    },
    { passive: true },
  );
  const release = () => {
    touching = false;
    restart();
  };
  region.addEventListener("touchend", release, { passive: true });
  region.addEventListener("touchcancel", release, { passive: true });
  region.addEventListener("wheel", restart, { passive: true });
  return restart;
}
