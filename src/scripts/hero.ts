import { gsap } from "gsap";
const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
export const cards = Array.from(
  document.querySelectorAll<HTMLElement>(".service[data-node]"),
);
const flowBox = $("#flow"),
  linksBox = $("#links");
function connect() {
  const box = flowBox.getBoundingClientRect();
  linksBox.innerHTML = cards
    .map((c, i) => {
      const a = i < 3 ? 1 : -1;
      const x = c.offsetLeft + c.offsetWidth / 2;
      const y = c.offsetTop + c.offsetHeight / 2;
      const X = box.width * (a > 0 ? 0.27 : 0.73),
        Y = box.height / 2 + ((i % 3) - 1) * Math.min(50, box.height * 0.08);
      const d = "M" + X + " " + Y + " Q" + x + " " + Y + " " + x + " " + y;
      return (
        '<path id="edge' +
        i +
        '" d="' +
        d +
        '" stroke="#afc2da" stroke-width="1.5" fill="none"/><circle cx="' +
        X +
        '" cy="' +
        Y +
        '" r="5" fill="#efb82f" stroke="white" stroke-width="2"/>' +
        (motion.matches
          ? ""
          : '<circle r="5" fill="#d4a012"><animateMotion path="' +
            d +
            '" dur="' +
            (3 + i * 0.24) +
            's" repeatCount="indefinite"></animateMotion></circle>')
      );
    })
    .join("");
}
const observer = new ResizeObserver(connect);
[flowBox, $("#message"), ...cards].forEach((c) => observer.observe(c));
motion.onchange = connect;
cards.forEach((c, i) => {
  for (const ev of ["mouseenter", "mouseleave", "focus", "blur"])
    c.addEventListener(
      ev,
      () =>
        ($("#edge" + i).style.stroke = ["focus", "mouseenter"].includes(ev)
          ? "#dfaa32"
          : ""),
    );
});
gsap
  .matchMedia()
  .add("(max-width:840px) and (prefers-reduced-motion:no-preference)", () => {
    gsap
      .timeline()
      .from("#phoneHero small,#phoneHero h1,#phoneHero .action", {
        opacity: 0,
        y: 18,
        duration: 0.54,
        stagger: 0.12,
        clearProps: "opacity,transform",
      })
      .from(
        "#phoneGrid button",
        {
          opacity: 0,
          y: 28,
          scale: 0.92,
          stagger: 0.095,
          duration: 0.58,
          ease: "power3.out",
          clearProps: "opacity,transform",
        },
        0.36,
      );
  });
gsap
  .matchMedia()
  .add("(min-width:841px) and (prefers-reduced-motion:no-preference)", () => {
    gsap.from("#message,#message small", {
      opacity: 0,
      y: 18,
      duration: 0.54,
      stagger: 0.06,
      clearProps: "opacity,transform",
    });
    cards.forEach((b, j) => {
      gsap.to(b, {
        y: 8,
        duration: 2 + j * 0.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
    const area = $("#eco");
    function follow(e: PointerEvent) {
      let dx = e.clientX / innerWidth - 0.5;
      gsap.to(cards, { x: dx * 24, duration: 0.5, overwrite: "auto" });
    }
    area.addEventListener("pointermove", follow);
    return () => {
      area.removeEventListener("pointermove", follow);
      gsap.killTweensOf(cards, "x");
      gsap.set(cards, { clearProps: "transform" });
    };
  });
