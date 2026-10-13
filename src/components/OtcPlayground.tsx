"use client";

import OtcScene from "@/components/OtcScene";
import { pieces } from "@/lib/offTheClockData";
import { useGravityPieces } from "@/lib/useGravityPieces";

export default function OtcPlayground() {
  const { containerRef, setEl, dragHandlers } = useGravityPieces(pieces.length);

  return (
    <section className="otc-section">
      <h2 className="otc-heading">A bit of me</h2>
      <p className="otc-sub">Pick them up. Throw them around. They&apos;ll fall.</p>
      <div ref={containerRef} className="otc-play" role="group" aria-label="Things I'm into">
        <OtcScene />
        {pieces.map((piece, i) => (
          <div
            key={piece.label}
            ref={setEl(i)}
            className={`otc-piece otc-tone-${piece.tone}`}
            {...dragHandlers(i)}
          >
            {piece.label}
          </div>
        ))}
      </div>
    </section>
  );
}
