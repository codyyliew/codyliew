import OffTheClockPhoto from "@/components/OffTheClockPhoto";
import { gallery } from "@/lib/offTheClockData";

export default function OtcGallery() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Snapshots</h2>
      <div className="otc-gallery">
        {gallery.map((shot) => (
          <figure key={shot.photo} className="otc-shot">
            <OffTheClockPhoto name={shot.photo} alt={shot.caption} />
            <figcaption>{shot.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
