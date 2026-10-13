import { type Body, type Pull, STEP, makeBody, stepBodies } from "@/lib/gravity";

export type Sim = {
  container: HTMLElement;
  els: (HTMLElement | null)[];
  bodies: Body[];
  pull: { current: Pull | null };
};

function bounds(container: HTMLElement) {
  return { width: container.clientWidth, height: container.clientHeight };
}

function render(sim: Sim) {
  sim.bodies.forEach((b, i) => {
    const el = sim.els[i];
    if (!el) return;
    const cx = (b.a.x + b.b.x) / 2;
    const cy = (b.a.y + b.b.y) / 2;
    const angle = Math.atan2(b.b.y - b.a.y, b.b.x - b.a.x);
    el.style.transform = `translate(${cx - b.w / 2}px, ${cy - b.h / 2}px) rotate(${angle}rad)`;
  });
}

function spawn(sim: Sim, settled: boolean) {
  const { width, height } = bounds(sim.container);
  sim.bodies = sim.els.map((el, i) => {
    const w = el?.offsetWidth ?? 0;
    const h = el?.offsetHeight ?? 0;
    const cx = w / 2 + Math.random() * Math.max(0, width - w);
    const cy = settled ? height / 2 : -h - i * 70;
    if (!settled) return makeBody({ w, h }, { cx, cy }, 0);
    return makeBody({ w, h }, { cx, cy }, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 2);
  });
  if (!settled) return;
  for (let n = 0; n < 600; n++) stepBodies(sim.bodies, { width, height }, null);
}

export function startSim(sim: Sim, reducedMotion: boolean) {
  spawn(sim, reducedMotion);
  sim.els.forEach((el) => el && (el.style.opacity = "1"));
  render(sim);
  let last = performance.now();
  let acc = 0;
  let frame = requestAnimationFrame(function tick(now) {
    acc = Math.min(acc + (now - last) / 1000, 0.1);
    last = now;
    for (; acc >= STEP; acc -= STEP) stepBodies(sim.bodies, bounds(sim.container), sim.pull.current);
    render(sim);
    frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}

function localPoint(sim: Sim, clientX: number, clientY: number) {
  const rect = sim.container.getBoundingClientRect();
  const { width, height } = bounds(sim.container);
  return {
    x: Math.min(Math.max(clientX - rect.left, 0), width),
    y: Math.min(Math.max(clientY - rect.top, 0), height),
  };
}

export function beginDrag(sim: Sim, index: number, clientX: number, clientY: number) {
  const { x, y } = localPoint(sim, clientX, clientY);
  const { a, b } = sim.bodies[index];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  sim.pull.current = { index, t, x, y };
}

export function moveDrag(sim: Sim, clientX: number, clientY: number) {
  const pull = sim.pull.current;
  if (!pull) return;
  const { x, y } = localPoint(sim, clientX, clientY);
  pull.x = x;
  pull.y = y;
}

export function endDrag(sim: Sim) {
  sim.pull.current = null;
}
