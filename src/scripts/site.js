import { closeMenu } from "./header";
import { gsap } from "gsap";
import Lenis from "lenis";
const $ = (s) => document.querySelector(s);
// Large screens scale the page up; screen pixels and CSS pixels then differ.
const pageScale = () => parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
const motion = matchMedia("(prefers-reduced-motion: reduce)");

gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
  if (matchMedia("(pointer:fine)").matches) {
    const len = (window.pageLenis = new Lenis({
      autoRaf: true,
      lerp: 0.16,
      wheelMultiplier: 1.08,
    }));
    return () => {
      len.destroy();
      window.pageLenis = null;
    };
  }
});
// Use the pre-rendered sections, with a fallback for older browsers.
const host = document.getElementById("originalSections");
const sectionRoot =
  host && (host.shadowRoot || host.attachShadow({ mode: "open" }));
const template = host?.querySelector("template");
if (template) sectionRoot.append(template.content);
((root) => {
  if (root) {
    // ---- stacked cards: earlier cards shrink and dim as the next one slides over
    const scards = [...root.querySelectorAll(".stack-card")];
    const ssteps = [...root.querySelectorAll(".stack-step")];
    const sbar = root.getElementById("stackBar");
    scards.forEach((c, i) => (c.id = "stack-" + i));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let stTick = false;
    // A card taller than the window sticks by its bottom edge instead, so all of it
    // scrolls into view before the next card covers it.
    const restTops = scards.map((c) => parseFloat(c.style.top));
    function fitStack() {
      const windowHeight = innerHeight / pageScale();
      scards.forEach((c, i) => {
        const fitted = Math.min(restTops[i], windowHeight - c.offsetHeight - 8);
        c.style.top = (innerWidth > 1000 ? fitted : restTops[i]) + "px";
      });
      stackPaint();
    }
    function stackPaint() {
      stTick = false;
      let current = 0;
      scards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        if (r.top <= restTops[i] * pageScale() + Math.min(r.height * 0.5, innerHeight * 0.35))
          current = i;
        const next = scards[i + 1];
        let cover = 0;
        if (next) {
          const nr = next.getBoundingClientRect();
          cover = Math.min(1, Math.max(0, (r.bottom - nr.top) / r.height));
        }
        const covered = scards
          .slice(i + 1)
          .reduce(
            (n, x) =>
              n +
              (x.getBoundingClientRect().top <= parseFloat(x.style.top) * pageScale() + 2
                ? 1
                : 0),
            0,
          );
        const depth = Math.min(3, covered + (covered ? 0 : cover));
        c.style.transform = reduce.matches
          ? ""
          : "scale(" + (1 - depth * 0.035) + ")";
        c.style.filter =
          depth > 0.05 ? "brightness(" + (1 - depth * 0.04) + ")" : "";
      });
      ssteps.forEach((s, i) => s.classList.toggle("on", i === current));
      if (sbar) sbar.style.width = ((current + 1) / scards.length) * 100 + "%";
    }
    addEventListener(
      "scroll",
      () => {
        if (!stTick) {
          stTick = true;
          requestAnimationFrame(stackPaint);
        }
      },
      { passive: true },
    );
    addEventListener("resize", fitStack);
    fitStack();
    ssteps.forEach((s, i) =>
      s.addEventListener("click", (e) => {
        e.preventDefault();
        // natural (unstuck) position of card i = stack top + heights of the cards before it + gaps
        const stack = root.getElementById("stack"),
          gap = 24;
        let off = 0;
        for (let k = 0; k < i; k++) off += scards[k].offsetHeight + gap;
        const y =
          stack.getBoundingClientRect().top +
          scrollY +
          (off - restTops[i]) * pageScale() +
          2;
        if (window.pageLenis) window.pageLenis.scrollTo(y);
        else scrollTo({ top: y, behavior: reduce.matches ? "auto" : "smooth" });
      }),
    );

    document.fonts.ready.then(fitStack);
  }
})(sectionRoot);
const jumpTo = (id) => {
  closeMenu();
  const el = sectionRoot?.getElementById(id) || document.getElementById(id);
  // Sections that only exist on the homepage.
  if (!el) return location.assign("/#" + id);
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  const y = el.getBoundingClientRect().top + scrollY - $("header").getBoundingClientRect().height;
  if (window.pageLenis) window.pageLenis.scrollTo(y);
  else
    window.scrollTo({
      top: y,
      behavior: motion.matches ? "instant" : "smooth",
    });
};
document.querySelectorAll('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      if (!a.hash && !sectionRoot) return location.assign("/");
      jumpTo(a.hash.slice(1) || "pageStart");
    }),
);

if (sectionRoot) {
  // Arriving from another page: these sections live in the shadow root.
  const id = location.hash.slice(1);
  if (id) addEventListener("load", () => document.fonts.ready.then(() => jumpTo(id)));
}

const stories = $("#stories");
function reveal(el) {
  if (!motion.matches)
    gsap.from(el, {
      opacity: 0.25,
      y: 12,
      duration: 0.38,
      stagger: 0.035,
      overwrite: "auto",
      clearProps: "transform,opacity",
    });
}

function checkStories() {
  $("#prev").disabled = stories.scrollLeft < 2;
  $("#next").disabled =
    stories.scrollLeft + stories.clientWidth >= stories.scrollWidth - 2;
}
if (stories) {
  stories.onscroll = checkStories;
  new ResizeObserver(checkStories).observe(stories);
}
(stories ? ["prev", "next"] : []).forEach(
  (id, i) =>
    ($("#" + id).onclick = () =>
      stories.scrollBy({
        left:
          (i ? 1 : -1) *
          (stories.children[1].offsetLeft - stories.children[0].offsetLeft),
        behavior: motion.matches ? "instant" : "smooth",
      })),
);
const appear = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        reveal(e.target);
        appear.unobserve(e.target);
      }
    }),
  { threshold: 0.06 },
);
document
  .querySelectorAll("#business .inside,#business footer")
  .forEach((el) => appear.observe(el));
Object.assign(window, { jumpTo });

// iOS only shows pressed (:active) styles when a touch listener exists.
document.addEventListener("touchstart", () => {}, { passive: true });
