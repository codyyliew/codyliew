import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";

const EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

function findPhoto(name: string) {
  const dir = path.join(process.cwd(), "public", "off-the-clock");
  const ext = EXTENSIONS.find((e) => existsSync(path.join(dir, `${name}.${e}`)));
  return ext ? `/off-the-clock/${name}.${ext}` : null;
}

export default function OffTheClockPhoto({ name, alt }: { name: string; alt: string }) {
  const src = findPhoto(name);

  if (!src) {
    return (
      <div className="otc-photo otc-photo-empty">
        <span className="otc-photo-hint">Drop a photo here</span>
        <code>public/off-the-clock/{name}.jpg</code>
      </div>
    );
  }

  return (
    <div className="otc-photo">
      <Image src={src} alt={alt} fill sizes="(min-width: 640px) 30vw, 90vw" className="otc-photo-img" />
    </div>
  );
}
