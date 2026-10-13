export type View = { x: number; y: number; k: number };
export type Size = { w: number; h: number };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 12;
export const HOME: View = { x: 0, y: 0, k: 1 };

const limit = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function clampView(v: View, size: Size): View {
  const k = limit(v.k, MIN_ZOOM, MAX_ZOOM);
  return {
    k,
    x: limit(v.x, 0, size.w - size.w / k),
    y: limit(v.y, 0, size.h - size.h / k),
  };
}

export function toMapPoint(v: View, size: Size, rect: DOMRect, clientX: number, clientY: number) {
  return {
    x: v.x + ((clientX - rect.left) / rect.width) * (size.w / v.k),
    y: v.y + ((clientY - rect.top) / rect.height) * (size.h / v.k),
  };
}

export function zoomAt(v: View, size: Size, factor: number, focus: { x: number; y: number }): View {
  const k = limit(v.k * factor, MIN_ZOOM, MAX_ZOOM);
  const ratio = v.k / k;
  return clampView({ k, x: focus.x - (focus.x - v.x) * ratio, y: focus.y - (focus.y - v.y) * ratio }, size);
}

export function panBy(v: View, size: Size, rect: DOMRect, dxPx: number, dyPx: number): View {
  return clampView(
    {
      k: v.k,
      x: v.x - (dxPx / rect.width) * (size.w / v.k),
      y: v.y - (dyPx / rect.height) * (size.h / v.k),
    },
    size,
  );
}

export const viewBox = (v: View, size: Size) => `${v.x} ${v.y} ${size.w / v.k} ${size.h / v.k}`;
