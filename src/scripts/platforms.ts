export {};
const box = document.querySelector<HTMLElement>("#platform .marquee")!;
const toggle = document.querySelector<HTMLButtonElement>("#platform button")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = false,
  hover = false,
  visible = false;
let drag: { id: number; x: number; lane: HTMLElement } | null = null;
const rows = Array.from(
  box.querySelectorAll<HTMLElement>(".lane"),
  (lane, i) => ({ lane, x: 0, speed: i ? -37.41 : 43, width: 0 }),
);
let frame = 0,
  last = 0;
function paint() {
  for (const row of rows) {
    if (!row.width) continue;
    row.x = ((row.x % row.width) + row.width) % row.width;
    row.lane.style.transform = reduced.matches
      ? "none"
      : "translateX(" + -row.x + "px)";
  }
}
function tick(time: number) {
  const dt = Math.max(0, Math.min(time - last, 50)) / 1000;
  last = time;
  for (const row of rows) row.x += row.speed * dt;
  paint();
  frame = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  paint();
  if (
    visible &&
    !paused &&
    !hover &&
    !box.querySelector(".lane:focus-visible") &&
    !drag &&
    !reduced.matches
  ) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
const resize = new ResizeObserver(() => {
  for (const row of rows)
    row.width = row.lane.firstElementChild!.getBoundingClientRect().width;
  paint();
});
rows.forEach((row) => resize.observe(row.lane));
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(box);
function updateMotion() {
  for (const { lane } of rows) {
    lane.tabIndex = reduced.matches ? -1 : 0;
    if (reduced.matches) lane.removeAttribute("aria-keyshortcuts");
    else lane.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight");
  }
  sync();
}
reduced.onchange = updateMotion;
box.addEventListener("focusin", sync);
box.addEventListener("focusout", () => queueMicrotask(sync));
for (const row of rows) {
  row.lane.onkeydown = (event) => {
    if (reduced.matches || event.altKey || event.ctrlKey || event.metaKey)
      return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const step = Math.min(160, box.clientWidth / 2);
    row.x += event.key === "ArrowLeft" ? -step : step;
    sync();
  };
}
toggle.onclick = () => {
  paused = !paused;
  toggle.classList.toggle("paused", paused);
  toggle.setAttribute(
    "aria-label",
    paused ? "Play platform animation" : "Pause platform animation",
  );
  sync();
};
box.onpointerenter = (e) => {
  hover = e.pointerType === "mouse";
  sync();
};
box.onpointerleave = () => {
  hover = false;
  sync();
};
box.onpointerdown = (e) => {
  const lane = (e.target as Element).closest<HTMLElement>(".lane");
  if (!lane || reduced.matches || !e.isPrimary || e.button !== 0) return;
  drag = { lane, x: e.clientX, id: e.pointerId };
  box.setPointerCapture(e.pointerId);
  sync();
};
box.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const row = rows.find((r) => r.lane === drag?.lane)!;
  row.x += drag.x - e.clientX;
  drag.x = e.clientX;
  paint();
};
box.onlostpointercapture = () => {
  drag = null;
  sync();
};

box.classList.add("ready");
updateMotion();
