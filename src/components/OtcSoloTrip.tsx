import OtcPhotoViewer from "@/components/OtcPhotoViewer";
import { soloTrip } from "@/lib/offTheClockData";
import { findPhotos } from "@/lib/offTheClockPhotos";

export default function OtcSoloTrip() {
  return (
    <section className="otc-section">
      <article className="otc-feature">
        <div className="otc-stops">
          {soloTrip.stops.map((stop) => {
            return (
              <div key={stop.name} className="otc-stop">
                <OtcPhotoViewer srcs={findPhotos(stop.photo)} alt={stop.name} />
                <span className="otc-stop-name">{stop.name}</span>
              </div>
            );
          })}
        </div>
        <div className="otc-feature-body">
          <p className="otc-eyebrow">{soloTrip.kicker}</p>
          <h2 className="otc-feature-title">{soloTrip.title}</h2>
          <ul className="otc-facts">
            {soloTrip.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
          <p className="otc-feature-story">{soloTrip.story}</p>
          {soloTrip.lessons.length > 0 && (
            <ol className="otc-lessons">
              {soloTrip.lessons.map((lesson) => (
                <li key={lesson}>{lesson}</li>
              ))}
            </ol>
          )}
        </div>
      </article>
    </section>
  );
}
