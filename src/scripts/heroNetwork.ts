/** Fine dots over the hero photo that join into a network around the pointer or a tap. */
const AREA_PER_DOT = 7300; // CSS px², so phones and desktops look equally airy
const REACH = 230; // how far the pointer lights up dots
const LINK = 130; // longest line between two dots

export function heroNetwork(region: HTMLElement, canvas: HTMLCanvasElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const context = canvas.getContext("2d");
  if (!context) return;

  const dots = Array.from({ length: 400 }, () => ({
    x: Math.random(),
    y: Math.random(),
    dx: (Math.random() - 0.5) * 0.00018,
    dy: (Math.random() - 0.5) * 0.00018,
  }));
  const away = { x: -999, y: -999 };
  let pointer = away,
    release = 0,
    frame = 0,
    visible = false;

  function draw() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight,
      ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    context!.clearRect(0, 0, width, height);
    const count = Math.min(dots.length, Math.round((width * height) / AREA_PER_DOT));
    const lit: { x: number; y: number; glow: number }[] = [];
    for (const dot of dots.slice(0, count)) {
      dot.x = (dot.x + dot.dx + 1) % 1;
      dot.y = (dot.y + dot.dy + 1) % 1;
      const x = dot.x * width,
        y = dot.y * height;
      const glow = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / REACH);
      context!.fillStyle = `rgba(255,255,255,${0.18 + glow * 0.8})`;
      context!.fillRect(x - 1.5, y - 1.5, 3, 3);
      if (glow) lit.push({ x, y, glow });
    }
    lit.forEach((a, i) => {
      for (const b of lit.slice(i + 1)) {
        if (Math.hypot(a.x - b.x, a.y - b.y) > LINK) continue;
        context!.strokeStyle = `rgba(255,135,130,${Math.min(a.glow, b.glow)})`;
        context!.beginPath();
        context!.moveTo(a.x, a.y);
        context!.lineTo(b.x, b.y);
        context!.stroke();
      }
    });
    frame = requestAnimationFrame(draw);
  }

  // Only animate while the hero is on screen and motion is welcome.
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
    else context!.clearRect(0, 0, canvas.width, canvas.height);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(region);
  reduced.addEventListener("change", sync);

  function follow(event: PointerEvent) {
    clearTimeout(release);
    const box = canvas.getBoundingClientRect();
    // Convert screen pixels to canvas pixels; they differ when the page is scaled up.
    const scale = box.width / canvas.clientWidth || 1;
    pointer = { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }
  region.addEventListener("pointermove", follow);
  region.addEventListener("pointerdown", follow);
  region.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") pointer = away;
  });
  // A finger has no hover, so let its lines linger briefly and then clear.
  for (const type of ["pointerup", "pointercancel"] as const)
    region.addEventListener(type, (event) => {
      if (event.pointerType === "mouse") return;
      clearTimeout(release);
      release = window.setTimeout(() => (pointer = away), 1500);
    });
}
