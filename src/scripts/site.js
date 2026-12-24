import { bindBrowse } from "./header";
import { cards } from "./hero";
import { gsap } from "gsap";
import Lenis from "lenis";
import { services } from "../data/catalog";
import iconMap from "../data/icons.json";
const $ = (s) => document.querySelector(s);
function show(t, b) {
  $("dialog").classList.toggle("navSheet", t === "Menu");
  $("dialog").setAttribute("aria-label", t);
  toggle(false);
  $("dialog").classList.toggle("wide", t === "All services");
  $("#content")
    .getAnimations()
    .forEach((a) => a.cancel());
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("#content").animate(
      [
        { opacity: 0.4, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      140,
    );
  $("#content").innerHTML = "<h2>" + t + "</h2>" + b;
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
  $(".close").focus();
}
function list(ids) {
  return ids
    .map(
      (i) =>
        '<button onclick="detail(' +
        i +
        ')">' +
        services[i].title +
        " →</button>",
    )
    .join("");
}
function directory() {
  show("All services", list(services.map((_, i) => i)));
}

function quote(t = "Ecommerce services") {
  show(
    "Contact Rulas Informatics",
    '<p>Tell us about your store, what you need and your timeline.</p><a class=gold href="mailto:enquiry@rulasinformatics.com?subject=' +
      encodeURIComponent("Quote request — " + t) +
      '">Email Rulas Informatics →</a><a href="tel:+914029329474">Call +91 40 2932 9474</a>',
  );
}
function ways() {
  jumpTo("projects");
}
function menu() {
  show(
    "Menu",
    '<button class="browse">Services<span aria-hidden="true"></span></button><button onclick="ways()">Ways to work</button><button onclick="reviews()">Testimonials</button><a href="tel:+914029329474">+91 40 2932 9474</a>',
  );
  bindBrowse();
}

function reviews() {
  jumpTo("testimonials");
}
const mega = $("#mega"),
  svc = $("#svc"),
  bar = $("#bar"),
  nav = $("nav");
function line(el) {
  bar.style.width = el.offsetWidth + "px";
  bar.style.transform = "translateX(" + el.offsetLeft + "px)";
}
function reset() {
  line(
    !mega.inert
      ? svc
      : $("#testimonials").getBoundingClientRect().top < 150
        ? nav.children[3]
        : sectionRoot.getElementById("projects").getBoundingClientRect().top <
            150
          ? nav.children[2]
          : sectionRoot.getElementById("services").getBoundingClientRect().top <
              150
            ? svc
            : nav.firstElementChild,
  );
}
function toggle(on) {
  mega.inert = !on;
  mega.classList.toggle("open", on);
  svc.setAttribute("aria-expanded", on);
  reset();
}
// Desktop pointers open the menu on hover; click and keyboard still work.
const hoverMenu = matchMedia("(min-width: 1001px) and (hover: hover)");
let closeTimer;
const keepOpen = () => clearTimeout(closeTimer);
const closeSoon = (e) => {
  if (e.pointerType !== "mouse" || !hoverMenu.matches) return;
  keepOpen();
  closeTimer = setTimeout(() => {
    if (!mega.contains(document.activeElement)) toggle(false);
  }, 220);
};
svc.addEventListener("pointerenter", (e) => {
  if (e.pointerType !== "mouse" || !hoverMenu.matches) return;
  keepOpen();
  if (mega.inert) toggle(true);
});
mega.addEventListener("pointerenter", keepOpen);
svc.addEventListener("pointerleave", closeSoon);
mega.addEventListener("pointerleave", closeSoon);
// A mouse click on an already hovered button must not close the menu.
svc.onclick = (e) => toggle(hoverMenu.matches && e.detail ? true : mega.inert);
for (let el of nav.querySelectorAll("a,button")) {
  el.onmouseenter = el.onfocus = () => line(el);
}
nav.onmouseleave = reset;
document.fonts.ready.then(reset);
window.addEventListener("resize", () => toggle(false));
document.addEventListener("click", (e) => {
  if (!svc.contains(e.target) && !mega.contains(e.target)) toggle(false);
});
document.addEventListener("focusin", (e) => {
  if (!mega.inert && !mega.contains(e.target) && e.target !== svc)
    toggle(false);
});
svc.onkeydown = (e) => {
  if (
    e.key === "ArrowDown" ||
    (e.key === "Tab" && !e.shiftKey && !mega.inert)
  ) {
    e.preventDefault();
    toggle(true);
    mega.querySelector("button").focus();
  }
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mega.inert) {
    toggle(false);
    svc.focus();
  }
});
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function detail(i) {
  let s = services[i];
  show(
    s.title,
    "<p>" +
      s.summary +
      "</p><ul>" +
      s.scope.map((x) => "<li><b>" + x[0] + "</b> — " + x[1] + "</li>").join("") +
      '</ul><button onclick="quote(services[' +
      i +
      '].title)">Ask about this service →</button><button onclick="directory()">All services</button>',
  );
}

// Hero cards, in order: Catalog, Websites, Campaigns, Creative, Analytics, Automation.
const categories = [5, 1, 3, 2, 4, 0];
function exploreCard(i) {
  detail(categories[i]);
}
gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
  if (matchMedia("(pointer:fine)").matches) {
    const len = (window.pageLenis = new Lenis({
      autoRaf: true,
      lerp: 0.16,
      wheelMultiplier: 1.08,
      prevent: () => !!$("dialog").open,
    }));
    return () => {
      len.destroy();
      window.pageLenis = null;
    };
  }
});
// Use the pre-rendered sections, with a fallback for older browsers.
const host = document.getElementById("originalSections");
const sectionRoot = host.shadowRoot || host.attachShadow({ mode: "open" });
const template = host.querySelector("template");
if (template) sectionRoot.append(template.content);
((root) => {
  {
    const DATA = Object.fromEntries(
        services.map((service, i) => [String(i + 1).padStart(2, "0"), service]),
      ),
      ICONS = iconMap;
    // render any <i data-lucide="name"> added at runtime from the bundled icon set
    const icons = () =>
      root.querySelectorAll("i[data-lucide]").forEach((el) => {
        const n = el.getAttribute("data-lucide");
        if (!ICONS[n]) return;
        el.outerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-' +
          n +
          " " +
          (el.getAttribute("class") || "") +
          '" aria-hidden="true">' +
          ICONS[n] +
          "</svg>";
      });
    // ---- bento: dark highlight follows the pointer
    const tiles = [...root.querySelectorAll(".tile")];
    const act = (t) => tiles.forEach((x) => x.classList.toggle("on", x === t));
    const home = tiles[0];
    act(home);
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    tiles.forEach((t) => {
      t.addEventListener("mouseenter", () => {
        if (fine.matches) act(t);
      });
      t.addEventListener("focus", () => act(t));
      t.addEventListener("click", () => act(t));
    });
    root.getElementById("bento").addEventListener("mouseleave", () => {
      if (fine.matches) act(home);
    });

    // ---- sheet
    const bg = root.getElementById("sheetBg"),
      sh = root.getElementById("sheet");
    let last = null;
    function openSheet(id) {
      const d = DATA[id];
      if (!d) return;
      last = root.activeElement;
      root.getElementById("shCat").textContent = d.cat;
      root.getElementById("shTitle").textContent = d.title;
      root.getElementById("shSum").textContent = d.summary;
      root.getElementById("shPlat").textContent = d.platforms;
      root.getElementById("shDel").textContent = d.deliverables;
      root.getElementById("shExtra").hidden = !d.platforms && !d.deliverables;
      root.getElementById("shIcon").innerHTML =
        '<i data-lucide="' + d.icon + '" class="h-5 w-5"></i>';
      const ul = root.getElementById("shScope");
      ul.innerHTML = "";
      d.scope.forEach(([t, x]) => {
        const li = document.createElement("li");
        li.className = "flex gap-3 p-3.5";
        li.innerHTML =
          '<i data-lucide="circle-check" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"></i><div><p class="text-sm font-medium"></p><p class="text-sm text-slate-500"></p></div>';
        li.querySelector("p").textContent = t;
        li.querySelectorAll("p")[1].textContent = x || "";
        ul.appendChild(li);
      });
      root.getElementById("shCta").href =
        "mailto:enquiry@rulasinformatics.com?subject=" +
        encodeURIComponent("Enquiry: " + d.title);
      icons();
      toggle(false);
      sh.inert = false;
      bg.classList.add("open");
      sh.classList.add("open");
      document.body.style.overflow = "hidden";
      window.pageLenis?.stop();
      root.getElementById("shClose").focus();
    }
    function closeSheet() {
      if (!sh.classList.contains("open")) return;
      bg.classList.remove("open");
      sh.classList.remove("open");
      document.body.style.overflow = "";
      window.pageLenis?.start();
      last?.focus({ preventScroll: true });
    }
    root.addEventListener("click", (e) => {
      const o = e.target.closest("[data-sheet]");
      if (o) {
        e.preventDefault();
        openSheet(o.dataset.sheet);
      }
    });
    [
      bg,
      root.getElementById("shClose"),
      root.getElementById("shClose2"),
    ].forEach((el) => el.addEventListener("click", closeSheet));

    // ---- stacked cards: earlier cards shrink and dim as the next one slides over
    const scards = [...root.querySelectorAll(".stack-card")];
    const ssteps = [...root.querySelectorAll(".stack-step")];
    const sbar = root.getElementById("stackBar");
    scards.forEach((c, i) => (c.id = "stack-" + i));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let stTick = false;
    function stackPaint() {
      stTick = false;
      let current = 0;
      scards.forEach((c, i) => {
        const r = c.getBoundingClientRect(),
          stickTop = parseFloat(c.style.top);
        if (r.top <= stickTop + Math.min(r.height * 0.5, innerHeight * 0.35))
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
              (x.getBoundingClientRect().top <= parseFloat(x.style.top) + 2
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
    addEventListener("resize", stackPaint);
    stackPaint();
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
          off -
          parseFloat(scards[i].style.top) +
          2;
        if (window.pageLenis) window.pageLenis.scrollTo(y);
        else scrollTo({ top: y, behavior: reduce.matches ? "auto" : "smooth" });
      }),
    );

    sh.inert = true;
    new MutationObserver(
      () => (sh.inert = !sh.classList.contains("open")),
    ).observe(sh, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSheet();
    });
    document.fonts.ready.then(stackPaint);
  }
})(sectionRoot);
const jumpTo = (id) => {
  if ($("dialog").open) $("dialog").close();
  toggle(false);
  const el = sectionRoot.getElementById(id) || document.getElementById(id);
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  const y = el.getBoundingClientRect().top + scrollY - $("header").offsetHeight;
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
      jumpTo(a.hash.slice(1) || "pageStart");
    }),
);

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
stories.onscroll = checkStories;
new ResizeObserver(checkStories).observe(stories);
["prev", "next"].forEach(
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
window.addEventListener(
  "scroll",
  () => {
    if (mega.inert && !nav.matches(":hover")) reset();
  },
  { passive: true },
);

Object.assign(window, {
  exploreCard,
  detail,
  directory,
  menu,
  ways,
  reviews,
  quote,
  jumpTo,
});

// iOS only shows pressed (:active) styles when a touch listener exists.
document.addEventListener("touchstart", () => {}, { passive: true });
