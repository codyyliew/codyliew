import { useCallback, useEffect, useRef } from "react";
import { beginDrag, endDrag, moveDrag, type Sim, startSim } from "@/lib/gravitySim";

export function useGravityPieces(count: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLElement | null)[]>(Array(count).fill(null));
  const sim = useRef<Sim | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sim.current = { container, els: els.current, bodies: [], pull: { current: null } };
    return startSim(sim.current, reduced);
  }, []);

  const setEl = useCallback((i: number) => (el: HTMLElement | null) => {
    els.current[i] = el;
  }, []);

  const dragHandlers = (i: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      if (sim.current) beginDrag(sim.current, i, e.clientX, e.clientY);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (sim.current) moveDrag(sim.current, e.clientX, e.clientY);
    },
    onPointerUp: () => sim.current && endDrag(sim.current),
    onPointerCancel: () => sim.current && endDrag(sim.current),
  });

  return { containerRef, setEl, dragHandlers };
}
