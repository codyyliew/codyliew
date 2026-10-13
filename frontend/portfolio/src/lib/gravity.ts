export type Pt = { x: number; y: number; px: number; py: number };
export type Body = { a: Pt; b: Pt; len: number; r: number; w: number; h: number };
export type Bounds = { width: number; height: number };
export type Pull = { index: number; t: number; x: number; y: number };

export const STEP = 1 / 60;
const GRAVITY = 700;
const DAMPING = 0.99;
const BOUNCE = 0.4;
const FLOOR_SLIDE = 0.97;
const MAX_STEP = 25;
const PULL_STIFFNESS = 0.8;
const ITERATIONS = 4;

export function makeBody(
  { w, h }: { w: number; h: number },
  { cx, cy }: { cx: number; cy: number },
  angle: number,
  spin = 0,
): Body {
  const len = Math.max(w - h, 1);
  const dx = (Math.cos(angle) * len) / 2;
  const dy = (Math.sin(angle) * len) / 2;
  const pt = (x: number, y: number, vx: number, vy: number): Pt => ({ x, y, px: x - vx, py: y - vy });
  const sx = -Math.sin(angle) * spin;
  const sy = Math.cos(angle) * spin;
  return {
    a: pt(cx - dx, cy - dy, -sx, -sy),
    b: pt(cx + dx, cy + dy, sx, sy),
    len,
    r: h / 2,
    w,
    h,
  };
}

function verlet(p: Pt, dt: number) {
  const vx = Math.max(-MAX_STEP, Math.min(MAX_STEP, (p.x - p.px) * DAMPING));
  const vy = Math.max(-MAX_STEP, Math.min(MAX_STEP, (p.y - p.py) * DAMPING));
  p.px = p.x;
  p.py = p.y;
  p.x += vx;
  p.y += vy + GRAVITY * dt * dt;
}

function keepLength(body: Body) {
  const dx = body.b.x - body.a.x;
  const dy = body.b.y - body.a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const k = (dist - body.len) / dist / 2;
  body.a.x += dx * k;
  body.a.y += dy * k;
  body.b.x -= dx * k;
  body.b.y -= dy * k;
}

function bounceX(p: Pt, wall: number) {
  const v = p.x - p.px;
  p.x = wall;
  p.px = wall + v * BOUNCE;
}

function keepInside(p: Pt, r: number, bounds: Bounds) {
  const right = Math.max(r, bounds.width - r);
  if (p.x < r) bounceX(p, r);
  else if (p.x > right) bounceX(p, right);
  if (p.y < r && p.py >= r) {
    const v = p.y - p.py;
    p.y = r;
    p.py = r + v * BOUNCE;
  }
  const floor = Math.max(r, bounds.height - r);
  if (p.y > floor) {
    const v = p.y - p.py;
    p.y = floor;
    p.py = Math.abs(v) > 4 ? floor + v * BOUNCE : floor;
    p.px = p.x - (p.x - p.px) * FLOOR_SLIDE;
  }
}

function applyPull(body: Body, pull: Pull) {
  const wa = 1 - pull.t;
  const wb = pull.t;
  const gx = body.a.x * wa + body.b.x * wb;
  const gy = body.a.y * wa + body.b.y * wb;
  const k = PULL_STIFFNESS / (wa * wa + wb * wb);
  body.a.x += (pull.x - gx) * wa * k;
  body.a.y += (pull.y - gy) * wa * k;
  body.b.x += (pull.x - gx) * wb * k;
  body.b.y += (pull.y - gy) * wb * k;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function closest(A: Body, B: Body) {
  const d1x = A.b.x - A.a.x, d1y = A.b.y - A.a.y;
  const d2x = B.b.x - B.a.x, d2y = B.b.y - B.a.y;
  const rx = A.a.x - B.a.x, ry = A.a.y - B.a.y;
  const a = d1x * d1x + d1y * d1y, e = d2x * d2x + d2y * d2y;
  const f = d2x * rx + d2y * ry, c = d1x * rx + d1y * ry;
  const b = d1x * d2x + d1y * d2y, denom = a * e - b * b;
  let s = denom > 1e-6 ? clamp01((b * f - c * e) / denom) : 0;
  let t = (b * s + f) / e;
  if (t < 0) {
    t = 0;
    s = clamp01(-c / a);
  } else if (t > 1) {
    t = 1;
    s = clamp01((b - c) / a);
  }
  const nx = A.a.x + d1x * s - (B.a.x + d2x * t);
  const ny = A.a.y + d1y * s - (B.a.y + d2y * t);
  return { s, t, nx, ny, dist: Math.hypot(nx, ny) };
}

function shove(body: Body, w: number, dx: number, dy: number) {
  const wa = 1 - w;
  const k = 1 / (wa * wa + w * w);
  body.a.x += dx * wa * k;
  body.a.y += dy * wa * k;
  body.b.x += dx * w * k;
  body.b.y += dy * w * k;
}

function collide(A: Body, B: Body, aHeld: boolean, bHeld: boolean) {
  const hit = closest(A, B);
  const gap = A.r + B.r - hit.dist;
  if (gap <= 0) return;
  const nx = hit.dist > 1e-6 ? hit.nx / hit.dist : 0;
  const ny = hit.dist > 1e-6 ? hit.ny / hit.dist : -1;
  const shareA = aHeld ? 0 : bHeld ? 1 : 0.5;
  shove(A, hit.s, nx * gap * shareA, ny * gap * shareA);
  shove(B, hit.t, -nx * gap * (1 - shareA), -ny * gap * (1 - shareA));
}

function settle(bodies: Body[], bounds: Bounds, held: number | null) {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      collide(bodies[i], bodies[j], i === held, j === held);
    }
  }
  bodies.forEach((b) => {
    keepLength(b);
    keepInside(b.a, b.r, bounds);
    keepInside(b.b, b.r, bounds);
  });
}

export function stepBodies(bodies: Body[], bounds: Bounds, pull: Pull | null) {
  bodies.forEach((b) => {
    verlet(b.a, STEP);
    verlet(b.b, STEP);
  });
  if (pull) applyPull(bodies[pull.index], pull);
  for (let n = 0; n < ITERATIONS; n++) settle(bodies, bounds, pull?.index ?? null);
}
