import { gsap } from "gsap";
import { services } from "../data/catalog";
import icons from "../data/icons.json";
const el = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const header = el("#siteHeader"),
  trigger = el("#svc"),
  panel = el("#mega"),
  grid = el("#mega .tiles");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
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
export function serviceLinks() {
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
grid.innerHTML = serviceLinks();
if (!reduced.matches)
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
new MutationObserver(() => {
  if (panel.inert || reduced.matches) return;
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

dialog.addEventListener("click", (e) => {
  if (e.target !== dialog || !dialog.classList.contains("navSheet")) return;
  const rect = dialog.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right) dialog.close();
});
mobile.addEventListener("change", () => {
  if (!mobile.matches && dialog.classList.contains("navSheet")) dialog.close();
});
// Retry when the browser delays focus until the panel becomes visible.
trigger.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "Tab") return;
  requestAnimationFrame(() => {
    if (document.activeElement === trigger && !panel.inert && !e.shiftKey)
      panel.querySelector("button")?.focus({ preventScroll: true });
  });
});
