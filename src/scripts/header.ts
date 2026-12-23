import { gsap } from "gsap";
const el = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const header = el("#siteHeader"),
  trigger = el("#svc"),
  panel = el("#mega");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mobile = matchMedia("(max-width:1000px)");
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

const parents = Array.from(panel.querySelectorAll<HTMLButtonElement>(".parents button"));
const children = Array.from(panel.querySelectorAll<HTMLElement>(".children"));
function select(index: number) {
  parents.forEach((button,i) => {
    button.setAttribute("aria-pressed",String(index === i));
    children[i].hidden = index !== i;
  });
}
parents.forEach((button,index) => {
  button.onfocus = button.onclick = () => select(index);
  button.onpointerenter = event => {
    if(event.pointerType === "mouse" && !panel.querySelector(".children :focus")) select(index);
  };
});
new MutationObserver(() => {
  if(panel.inert) return;
  const rect = trigger.getBoundingClientRect();
  panel.style.setProperty("--menu-x", rect.left + (rect.width - panel.offsetWidth) / 2 + "px");
  panel.scrollTop = 0;
  select(0);
}).observe(trigger,{attributes:true,attributeFilter:["aria-expanded"]});
panel.addEventListener("keydown", e => {
  const active = document.activeElement as HTMLButtonElement;
  const index = parents.indexOf(active);
  const current = children.findIndex(group => !group.hidden);
  const list = index >= 0 ? parents : Array.from(children[current].querySelectorAll("button"));
  if(index >= 0 && e.key === "ArrowRight") children[index].querySelector("button")?.focus();
  else if(e.key === "ArrowLeft") parents[current].focus();
  else if(["ArrowDown","ArrowUp"].includes(e.key))
    list[(list.indexOf(active) + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus();
  else return;
  e.preventDefault();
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

export function bindBrowse() {
  const browse = el("#content .browse");
  const tree = document.createElement("div");
  tree.id = "mobileServices";
  tree.className = "tree";
  tree.hidden = true;
  browse.after(tree);
  browse.setAttribute("aria-controls",tree.id);
  browse.setAttribute("aria-expanded","false");
  browse.onclick = () => {
    tree.hidden = !tree.hidden;
    browse.setAttribute("aria-expanded", String(!tree.hidden));
  };
  el("#content h2").textContent = "ICP Solutions";
  const categories = el("#mega .parents").cloneNode(true) as HTMLElement;
  const buttons = categories.querySelectorAll("button");
  tree.append(categories,el("#mega .seeServices").cloneNode(true));
  buttons.forEach((button,i) => {
    const group = children[i].cloneNode(true) as HTMLElement;
    group.hidden = true;
    group.id = "mobileGroup" + i;
    button.after(group);
    button.removeAttribute("aria-pressed");
    button.setAttribute("aria-controls",group.id);
    button.setAttribute("aria-expanded","false");
    button.onclick = () => {
      const expand = group.hidden;
      buttons.forEach(other => {
        const open = other === button && expand;
        other.setAttribute("aria-expanded",String(open));
        (other.nextElementSibling as HTMLElement).hidden = !open;
      });
      button.scrollIntoView({block:"nearest"});
    };
  });
}
