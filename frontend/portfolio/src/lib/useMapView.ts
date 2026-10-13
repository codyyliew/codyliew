import { type Dispatch, type RefObject, type SetStateAction, useEffect, useRef, useState } from "react";
import { clampView, HOME, panBy, type Size, toMapPoint, type View, zoomAt } from "@/lib/mapView";

type Pt = { x: number; y: number };
type SetView = Dispatch<SetStateAction<View>>;

function useWheelZoom(svgRef: RefObject<SVGSVGElement | null>, size: Size, setView: SetView) {
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.002);
      setView((v) => zoomAt(v, size, factor, toMapPoint(v, size, rect, e.clientX, e.clientY)));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [svgRef, size, setView]);
}

function movePointer(
  e: React.PointerEvent<SVGSVGElement>,
  pointers: Map<number, Pt>,
  size: Size,
  setView: SetView,
) {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const rect = e.currentTarget.getBoundingClientRect();
  const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!other) {
    setView((v) => (v.k > 1 ? panBy(v, size, rect, e.clientX - prev.x, e.clientY - prev.y) : v));
    return;
  }
  const factor = Math.hypot(e.clientX - other.x, e.clientY - other.y) / (Math.hypot(prev.x - other.x, prev.y - other.y) || 1);
  const mid = { x: (e.clientX + other.x) / 2, y: (e.clientY + other.y) / 2 };
  setView((v) => zoomAt(v, size, factor, toMapPoint(v, size, rect, mid.x, mid.y)));
}

export function useMapView(size: Size) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, Pt>());
  const [view, setView] = useState<View>(HOME);
  useWheelZoom(svgRef, size, setView);

  const release = (e: React.PointerEvent<SVGSVGElement>) => pointers.current.delete(e.pointerId);
  const handlers = {
    onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    },
    onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => movePointer(e, pointers.current, size, setView),
    onPointerUp: release,
    onPointerCancel: release,
    onDoubleClick: (e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setView((v) => zoomAt(v, size, 2, toMapPoint(v, size, rect, e.clientX, e.clientY)));
    },
  };

  const zoomBy = (factor: number) =>
    setView((v) => zoomAt(v, size, factor, { x: v.x + size.w / v.k / 2, y: v.y + size.h / v.k / 2 }));

  return { svgRef, view, handlers, zoomBy, reset: () => setView(clampView(HOME, size)) };
}
