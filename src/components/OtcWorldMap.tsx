import OtcMapViewport from "@/components/OtcMapViewport";
import { visited } from "@/lib/offTheClockData";
import { countries, WORLD } from "@/lib/worldMapData";

const seen = new Set(visited.map((v) => v.code));

function Fog() {
  return (
    <g filter="url(#otc-blur)">
      {countries
        .filter((c) => !seen.has(c.code))
        .map((c) => (
          <path key={c.code} d={c.d} className="otc-country-fog" />
        ))}
    </g>
  );
}

function Unlocked() {
  return (
    <g>
      {countries
        .filter((c) => seen.has(c.code))
        .map((c) => (
          <path key={c.code} d={c.d} className="otc-country-seen">
            <title>{c.name}</title>
          </path>
        ))}
    </g>
  );
}

export default function OtcWorldMap() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Where I&apos;ve been</h2>
      <p className="otc-sub">
        {visited.length} countries unlocked. The rest is still fog. Drag to pan, double-click or use the buttons to zoom (Ctrl or ⌘ + scroll works too).
      </p>
      <OtcMapViewport width={WORLD.width} height={WORLD.height}>
        <Fog />
        <Unlocked />
      </OtcMapViewport>
      <ul className="otc-visited">
        {visited.map((v) => (
          <li key={v.code}>
            <strong>{countries.find((c) => c.code === v.code)?.name}</strong>
            {v.note && <span>{v.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
