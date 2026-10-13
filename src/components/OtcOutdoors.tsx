import OffTheClockPhoto from "@/components/OffTheClockPhoto";
import { outdoors } from "@/lib/offTheClockData";

export default function OtcOutdoors() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Outdoors</h2>
      <div className="otc-polaroids">
        {outdoors.map((item) => (
          <article key={item.name} className={`otc-polaroid otc-tone-${item.tone}`}>
            <OffTheClockPhoto name={item.photo} alt={item.name} />
            <div className="otc-polaroid-body">
              <span className="otc-pill">{item.tag}</span>
              <h3 className="otc-polaroid-name">{item.name}</h3>
              <p className="otc-polaroid-place">{item.place}</p>
              <p className="otc-polaroid-line">{item.line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
