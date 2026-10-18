import OffTheClockPhoto from "@/components/OffTheClockPhoto";
import OtcPhotoViewer from "@/components/OtcPhotoViewer";
import { outdoors } from "@/lib/offTheClockData";
import { findPhotos } from "@/lib/offTheClockPhotos";

export default function OtcOutdoors() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">Adventures</h2>
      <div className="otc-polaroids">
        {outdoors.map((item) => {
          const srcs = findPhotos(item.photo);
          return (
            <article key={item.name} className={`otc-polaroid otc-tone-${item.tone}`}>
              {srcs.length > 0 ? (
                <OtcPhotoViewer srcs={srcs} alt={item.name} />
              ) : (
                <OffTheClockPhoto name={item.photo} alt={item.name} />
              )}
              <div className="otc-polaroid-body">
                <span className="otc-pill">{item.tag}</span>
                <h3 className="otc-polaroid-name">{item.name}</h3>
                <p className="otc-polaroid-place">{item.place}</p>
                <p className="otc-polaroid-line">{item.line}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
