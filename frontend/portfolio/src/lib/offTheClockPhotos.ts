import { readdirSync } from "node:fs";
import path from "node:path";

export function findPhotos(name: string) {
  const dir = path.join(process.cwd(), "public", "off-the-clock");
  const pattern = new RegExp(`^${name}(?:-(\\d+))?\\.(?:jpg|jpeg|png|webp|mp4)$`);
  return readdirSync(dir)
    .flatMap((file) => {
      const match = pattern.exec(file);
      return match ? [{ file, order: Number(match[1] ?? 1) }] : [];
    })
    .sort((a, b) => a.order - b.order)
    .map(({ file }) => `/off-the-clock/${file}`);
}
