const el = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<T>(selector)];

const panel = el("#mega"),
  bar = el("#bar"),
  triggers = all<HTMLButtonElement>(document, "#siteHeader nav[aria-label='Main navigation'] button"),
  groups = all(panel, ".division");
const mobile = matchMedia("(max-width:1000px)");
// Desktop pointers open the menu on hover; click and keyboard still work.
const hover = matchMedia("(min-width: 1001px) and (hover: hover)");
let open = -1,
  timer = 0;

function underline() {
  const target = triggers[open] ?? triggers.find((t) => t.hasAttribute("aria-current"));
  bar.style.width = target ? target.offsetWidth + "px" : "0px";
  if (target) bar.style.transform = `translateX(${target.offsetLeft}px)`;
}
function show(index: number) {
  clearTimeout(timer);
  if (index === open) return;
  open = index;
  groups.forEach((group, i) => (group.hidden = i !== index));
  triggers.forEach((t, i) => t.setAttribute("aria-expanded", String(i === index)));
  panel.inert = false;
  panel.classList.add("open");
  underline();
}
export function closeMenu() {
  clearTimeout(timer);
  open = -1;
  triggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
  panel.inert = true;
  panel.classList.remove("open");
  underline();
}
const first = () => groups[open].querySelector<HTMLAnchorElement>(".tiles a")!;
const closeSoon = (e: PointerEvent) => {
  if (e.pointerType !== "mouse" || !hover.matches) return;
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (!panel.contains(document.activeElement)) closeMenu();
  }, 220);
};

triggers.forEach((trigger, i) => {
  trigger.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && hover.matches) show(i);
  });
  trigger.addEventListener("pointerleave", closeSoon);
  // A mouse click on an already hovered button must not close the menu.
  trigger.addEventListener("click", (e) => {
    if (open === i && !(hover.matches && e.detail)) closeMenu();
    else show(i);
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && open === i)) {
      e.preventDefault();
      show(i);
      requestAnimationFrame(() => first().focus({ preventScroll: true }));
    }
  });
});
panel.addEventListener("pointerenter", () => clearTimeout(timer));
panel.addEventListener("pointerleave", closeSoon);


panel.addEventListener("keydown", (e) => {
  const group = groups[open];
  const links = all(group, "a");
  const at = links.indexOf(document.activeElement as HTMLElement);
  if (e.key === "Tab") {
    // Leaving the panel continues along the header rather than the end of the page.
    if (at !== (e.shiftKey ? 0 : links.length - 1)) return;
    const next = e.shiftKey ? triggers[open] : triggers[open + 1] ?? el("#siteHeader .gold");
    closeMenu();
    next.focus();
  } else if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : links.length - 1;
    links[(at + step) % links.length].focus();
  } else return;
  e.preventDefault();
});
document.addEventListener("click", (e) => {
  const target = e.target as Node;
  if (!panel.contains(target) && !triggers.some((t) => t.contains(target))) closeMenu();
});
document.addEventListener("focusin", (e) => {
  if (open >= 0 && !panel.contains(e.target as Node) && e.target !== triggers[open]) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || open < 0) return;
  const trigger = triggers[open];
  trigger.focus();
  closeMenu();
});
addEventListener("resize", closeMenu);
document.fonts.ready.then(underline);

const menuToggle = el("#siteHeader .menu");
const mobileNav = el("#mobileNav");
function setMenu(show: boolean) {
  mobileNav.inert = !show;
  menuToggle.setAttribute("aria-expanded", String(show));
  menuToggle.setAttribute("aria-label", show ? "Close menu" : "Open menu");
}
menuToggle.addEventListener("click", () => {
  setMenu(mobileNav.inert);
  if (!mobileNav.inert) mobileNav.querySelector("a")?.focus({ preventScroll: true });
});
mobileNav.addEventListener("click", (e) => {
  if ((e.target as Element).closest("a")) setMenu(false);
});
function dismissOutside(event: Event) {
  if (!mobileNav.inert && event.target instanceof Node &&
      !mobileNav.contains(event.target) && !menuToggle.contains(event.target)) {
    setMenu(false);
  }
}
document.addEventListener("pointerdown", dismissOutside);
document.addEventListener("focusin", dismissOutside);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileNav.inert) {
    setMenu(false);
    menuToggle.focus({ preventScroll: true });
  }
});
mobile.addEventListener("change", () => setMenu(false));
