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
  panel.style.setProperty("--menu-x", trigger.getBoundingClientRect().left - 12 + "px");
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
  const content = el("#content");
  const root = Array.from(content.childNodes);
  const browse = el("#content .browse");
  browse.onclick = () => {
    const back = document.createElement("button");
    back.className = "backTree";
    const tree = document.createElement("div");
    tree.className = "tree";
    const categories = el("#mega .parents").cloneNode(true) as HTMLElement;
    const buttons = categories.querySelectorAll("button");
    function showCategories(index: number) {
      tree.replaceChildren(categories);
      back.textContent = "← Menu";
      back.onclick = () => {
        content.replaceChildren(...root);
        browse.focus();
      };
      dialog.scrollTop = 0;
      buttons[index].focus();
    }
    buttons.forEach((button,i) => {
      button.removeAttribute("aria-pressed");
      button.onclick = () => {
        const group = children[i].cloneNode(true) as HTMLElement;
        group.hidden = false;
        tree.replaceChildren(group);
        back.textContent = "← Categories";
        back.onclick = () => showCategories(i);
        dialog.scrollTop = 0;
        group.querySelector("button")?.focus({preventScroll:true});
      };
    });
    content.replaceChildren(back,tree,el("#mega .seeServices").cloneNode(true));
    showCategories(0);
  };
}
