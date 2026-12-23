// Development and feature preview design comparison. See LICENSES.txt for upstream notices.
// https://ui.shadcn.com/docs/components/navigation-menu
// https://magicui.design/docs/components/interactive-hover-button
// https://ui.aceternity.com/components/resizable-navbar
// https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator
import { gsap } from "gsap";
import { services } from "../data/catalog";
import icons from "../data/icons.json";
import "./header.css";

const el = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const header = el("#siteHeader"),
  trigger = el("#svc"),
  panel = el("#mega"),
  grid = el("#mega .tiles");
const cta = el("#siteHeader .gold"),
  menu = el("#siteHeader .menu");
const original = [grid.innerHTML, cta.innerHTML];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const modes = ["Current", "Grouped", "Floating"];
const controls = document.createElement("div");
controls.id = "headerLab";
controls.setAttribute("role", "group");
controls.setAttribute("aria-label", "Compare headers");
controls.innerHTML =
  "<strong>Header test</strong>" +
  modes
    .map((name, i) => '<button data-option="' + i + '">' + name + "</button>")
    .join("") +
  '<button aria-label="Collapse header test" id="shrinkLab">−</button>';
document.body.append(controls);
const choices = Array.from(
  controls.querySelectorAll<HTMLButtonElement>("button[data-option]"),
);
const mobile = matchMedia("(max-width:1000px)");
const titles = [
  "Catalog management",
  "Website development",
  "Graphic design",
  "Video & AI production",
  "Digital marketing",
  "SEO & local SEO",
  "Email & SMS",
  "Data analytics",
  "Marketplaces",
  "Product sourcing",
  "Dropshipping",
  "Customer support",
];
const groups = Array.from(new Set(services.map((s) => s.cat)));
function serviceLinks() {
  return groups
    .map(
      (cat) =>
        '<div class="cluster"><h3>' +
        cat +
        "</h3>" +
        services
          .map((s, i) =>
            s.cat === cat
              ? '<button onclick="detail(' +
                i +
                ')" aria-label="' +
                s.title +
                '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                icons[s.icon as keyof typeof icons] +
                "</svg>" +
                titles[i] +
                "</button>"
              : "",
          )
          .join("") +
        "</div>",
    )
    .join("");
}
function scrollState() {
  header.classList.toggle("compact", scrollY > 56);
}
window.addEventListener("scroll", scrollState, { passive: true });
scrollState();
function select(i: number) {
  if (!panel.inert) trigger.click();
  const mode = modes[i];
  header.dataset.variant = mode;
  choices.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
  grid.innerHTML = i ? serviceLinks() : original[0];
  cta.innerHTML = i
    ? '<span class="restLabel"><i></i>Contact Us</span><span class="hoverLabel" aria-hidden="true">Contact Us →</span>'
    : original[1];
  if (i && !reduced.matches)
    gsap.fromTo(
      header.querySelectorAll(
        ".logo, nav > button, nav > a, .phone, .gold, .menu",
      ),
      { opacity: 0.4, y: -5 },
      {
        opacity: 1,
        y: 0,
        duration: 0.29,
        stagger: 0.035,
        clearProps: "opacity,transform",
      },
    );
  window.dispatchEvent(new Event("resize"));
  requestAnimationFrame(() =>
    el("header nav").dispatchEvent(new Event("mouseleave")),
  );
  const url = new URL(location.href);
  url.searchParams.set("header", mode.toLowerCase());
  history.replaceState(null, "", url);
}
choices.forEach((b, i) => (b.onclick = () => select(i)));
el("#shrinkLab").onclick = () => {
  const collapsed = controls.classList.toggle("collapsed");
  el("#shrinkLab").textContent = collapsed ? "Header test +" : "−";
  el("#shrinkLab").setAttribute(
    "aria-label",
    (collapsed ? "Expand" : "Collapse") + " header test",
  );
};
const initial = modes.findIndex(
  (m) => m.toLowerCase() === new URL(location.href).searchParams.get("header"),
);
select(initial < 0 ? 1 : initial);
new MutationObserver(() => {
  if (panel.inert || header.dataset.variant === "Current" || reduced.matches)
    return;
  gsap.fromTo(
    grid.querySelectorAll(".cluster"),
    { opacity: 0, y: 9 },
    {
      y: 0,
      opacity: 1,
      duration: 0.24,
      stagger: 0.045,
      clearProps: "opacity,transform",
    },
  );
}).observe(trigger, { attributes: true, attributeFilter: ["aria-expanded"] });
// Arrow navigation complements the site's existing Tab and Escape handling.
panel.addEventListener("keydown", (e) => {
  if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const list = Array.from(panel.querySelectorAll("button"));
  list[
    (list.indexOf(document.activeElement as HTMLButtonElement) +
      (e.key === "ArrowDown" ? 1 : list.length - 1)) %
      list.length
  ].focus();
});
const dialog = document.querySelector("dialog")!;
menu.addEventListener("click", () => {
  if (!mobile.matches || header.dataset.variant === "Current") return;
  dialog.classList.add("navSheet");
  const content = el("#content");
  const groupsPanel = document.createElement("details");
  groupsPanel.innerHTML =
    "<summary>Browse all 12 services</summary>" + serviceLinks();
  content.querySelector("button")!.after(groupsPanel);
  content.querySelector("h2")!.textContent = "Menu";
});
new MutationObserver(() => {
  if (!dialog.open || !dialog.querySelector("details .cluster"))
    dialog.classList.remove("navSheet");
}).observe(dialog, {
  attributes: true,
  attributeFilter: ["open"],
  childList: true,
  subtree: true,
});
// Retry when the browser delays focus until the panel becomes visible.
trigger.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "Tab") return;
  requestAnimationFrame(() => {
    if (document.activeElement === trigger && !panel.inert && !e.shiftKey)
      panel.querySelector("button")?.focus({ preventScroll: true });
  });
});
