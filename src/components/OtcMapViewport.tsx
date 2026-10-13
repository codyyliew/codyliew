"use client";

import { useMemo } from "react";
import { MAX_ZOOM, MIN_ZOOM, viewBox } from "@/lib/mapView";
import { useMapView } from "@/lib/useMapView";

type Props = { width: number; height: number; children: React.ReactNode };

export default function OtcMapViewport({ width, height, children }: Props) {
  const size = useMemo(() => ({ w: width, h: height }), [width, height]);
  const { svgRef, view, handlers, zoomBy, reset } = useMapView(size);

  return (
    <div className="otc-map">
      <svg
        ref={svgRef}
        viewBox={viewBox(view, size)}
        role="img"
        aria-label="World map of visited countries"
        className={view.k > 1 ? "otc-map-zoomed" : undefined}
        {...handlers}
      >
        <defs>
          <pattern id="otc-fog" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / view.k})`}>
            <rect width="8" height="8" fill="#24352f" />
            <rect width="4" height="4" fill="#2d423a" />
            <rect x="4" y="4" width="4" height="4" fill="#2d423a" />
          </pattern>
          <filter id="otc-blur">
            <feGaussianBlur stdDeviation={1.1 / view.k} />
          </filter>
        </defs>
        {children}
      </svg>
      <div className="otc-map-controls">
        <button type="button" aria-label="Zoom in" disabled={view.k >= MAX_ZOOM} onClick={() => zoomBy(1.6)}>+</button>
        <button type="button" aria-label="Zoom out" disabled={view.k <= MIN_ZOOM} onClick={() => zoomBy(1 / 1.6)}>−</button>
        <button type="button" aria-label="Reset zoom" disabled={view.k === MIN_ZOOM} onClick={reset}>⟲</button>
      </div>
    </div>
  );
}
