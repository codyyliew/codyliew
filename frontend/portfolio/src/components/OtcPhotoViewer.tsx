"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

type Photos = { srcs: string[]; alt: string };

function Media({ src, label }: { src: string; label: string }) {
  if (src.endsWith(".mp4")) {
    return <video key={src} src={src} aria-label={label} className="otc-viewer-video" controls playsInline />;
  }
  return (
    <Image
      key={src}
      src={src}
      alt={label}
      fill
      sizes="(min-width: 640px) 50vw, 90vw"
      className="otc-viewer-img"
    />
  );
}

function Slide({ srcs, alt, index, onStep }: Photos & { index: number; onStep: (delta: number) => void }) {
  const count = srcs.length;

  return (
    <>
      <div className="otc-viewer-stage">
        <Media src={srcs[index]} label={`${alt} ${index + 1} of ${count}`} />
      </div>
      {count > 1 && (
        <div className="otc-viewer-nav">
          <button type="button" className="site-dialog-tab" onClick={() => onStep(-1)}>
            ← Prev
          </button>
          <span className="otc-viewer-count">
            {index + 1} / {count}
          </span>
          <button type="button" className="site-dialog-tab" onClick={() => onStep(1)}>
            Next →
          </button>
        </div>
      )}
    </>
  );
}

function Lightbox({ srcs, alt, open, onClose }: Photos & { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const count = srcs.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) {
      setIndex(0);
      dialog.showModal();
    }
  }, [open]);

  function step(delta: number) {
    setIndex((current) => (current + delta + count) % count);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  }

  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="site-dialog otc-viewer"
      aria-label={alt}
      onClose={onClose}
      onClick={closeOnBackdropClick}
      onKeyDown={onKeyDown}
    >
      <div className="otc-viewer-body">
        <button type="button" className="site-dialog-close" aria-label="Close" onClick={() => dialogRef.current?.close()}>
          ×
        </button>
        {open && <Slide srcs={srcs} alt={alt} index={index} onStep={step} />}
      </div>
    </dialog>
  );
}

export default function OtcPhotoViewer({ srcs, alt }: Photos) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="otc-photo otc-photo-button"
        aria-label={`View photos of ${alt}`}
        onClick={() => setOpen(true)}
      >
        <Image src={srcs[0]} alt={alt} fill sizes="(min-width: 640px) 30vw, 90vw" className="otc-photo-img" />
        {srcs.length > 1 && <span className="otc-photo-count">{srcs.length} photos</span>}
      </button>
      <Lightbox srcs={srcs} alt={alt} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
