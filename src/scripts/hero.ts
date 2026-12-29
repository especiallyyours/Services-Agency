export function bindServiceBrowser(
  root: ShadowRoot,
  jump: (id: string) => void,
) {
  const hero = document.querySelector<HTMLElement>("#openBox")!;
  const buttons = [
    ...hero.querySelectorAll<HTMLButtonElement>("[data-area]"),
    ...root.querySelectorAll<HTMLButtonElement>("#services [data-area]"),
  ];
  const panels = root.querySelectorAll<HTMLElement>("#services [data-panel]");
  function select(id: string) {
    for (const button of buttons)
      button.setAttribute("aria-pressed", String(button.dataset.area === id));
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== id;
    });
  }
  select("5");
  reserveServiceSpace(root, panels);
  for (const button of buttons)
    button.addEventListener("click", () => {
      select(button.dataset.area!);
      if (hero.contains(button)) jump("services");
    });
}

/** Measure at the real column width, including one open task per category.
 * Keep the next section stationary without creating a nested scroll area. */
function reserveServiceSpace(
  root: ShadowRoot,
  panels: NodeListOf<HTMLElement>,
) {
  const results = root.querySelector<HTMLElement>("#services .results")!;
  function measure() {
    const sample = document.createElement("div");
    sample.className = "service-measure";
    sample.inert = true;
    for (const panel of panels) {
      const copy = panel.cloneNode(true) as HTMLElement;
      copy.hidden = false;
      copy.removeAttribute("id");
      copy.querySelector("h3")?.removeAttribute("id");
      copy.querySelectorAll("details").forEach((task) => {
        task.removeAttribute("name");
        task.open = true;
      });
      sample.append(copy);
    }
    results.append(sample);
    const heights = Array.from(sample.children, (panel) => {
      let sum = 0,
        tallest = 0;
      for (const task of panel.querySelectorAll("details")) {
        const extra =
          task.getBoundingClientRect().bottom -
          task.querySelector("summary")!.getBoundingClientRect().bottom;
        sum += extra;
        tallest = Math.max(tallest, extra);
      }
      return panel.getBoundingClientRect().height - sum + tallest;
    });
    sample.remove();
    results.style.minHeight = Math.ceil(Math.max(...heights)) + "px";
  }
  let width = 0;
  new ResizeObserver(([entry]) => {
    if (width === entry.contentRect.width) return;
    width = entry.contentRect.width;
    measure();
  }).observe(results);
  document.fonts.ready.then(measure);
}
