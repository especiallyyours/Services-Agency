import { autoAdvance } from "./autoAdvance";
export function bindServiceBrowser(
  root: ShadowRoot,
  jump: (id: string) => void,
) {
  const rail = root.querySelector<HTMLElement>("#serviceRail")!;
  const cards = [...rail.querySelectorAll<HTMLElement>("article")];
  const [prev, next] = root.querySelectorAll<HTMLButtonElement>(
    "#services .arrows button",
  );
  const bar = root.querySelector<HTMLElement>("#services .track div")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const max = () => rail.scrollWidth - rail.clientWidth;
  function update() {
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= max() - 1;
    bar.style.width = (100 * rail.clientWidth) / rail.scrollWidth + "%";
    bar.style.transform =
      "translateX(" + (100 * rail.scrollLeft) / rail.clientWidth + "%)";
  }
  function move(x: number) {
    rail.scrollTo({
      left: x,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  function step(n: number) {
    cards.forEach((c) => c.classList.remove("selected"));
    const gap = cards[1].offsetLeft - cards[0].offsetLeft;
    const x = rail.scrollLeft / gap;
    move((n > 0 ? Math.floor(x + 0.02) + 1 : Math.ceil(x - 0.02) - 1) * gap);
  }
  const region = root.querySelector<HTMLElement>("#services")!;
  const restart = autoAdvance(
    region,
    () => {
      if (max() <= 1 || root.querySelector("#sheet.open")) return;
      if (rail.scrollLeft >= max() - 1) {
        cards.forEach((c) => c.classList.remove("selected"));
        move(0);
      } else step(1);
    },
    rail,
  );
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  rail.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(rail);
  rail.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Home" || e.key === "End") move(e.key === "Home" ? 0 : max());
    else step(e.key === "ArrowRight" ? 1 : -1);
    rail.focus({ preventScroll: true });
  });
  const cta = document.querySelector<HTMLButtonElement>("#openBox .explore")!;
  cta.addEventListener("click", () => {
    restart();
    const target = cards.find((c) => c.dataset.area === cta.dataset.area);
    cards.forEach((c) => c.classList.toggle("selected", c === target));
    if (target) move(target.offsetLeft - cards[0].offsetLeft);
    jump("services");
  });
  update();
}
