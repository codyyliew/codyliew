import OffTheClockPhoto from "@/components/OffTheClockPhoto";
import { soloTrip } from "@/lib/offTheClockData";

export default function OtcSoloTrip() {
  return (
    <section className="otc-section">
      <article className="otc-feature">
        <OffTheClockPhoto name={soloTrip.photo} alt="Solo trip in China" />
        <div className="otc-feature-body">
          <p className="otc-eyebrow">{soloTrip.kicker}</p>
          <h2 className="otc-feature-title">{soloTrip.title}</h2>
          <p className="otc-feature-story">{soloTrip.story}</p>
          <ol className="otc-lessons">
            {soloTrip.lessons.map((lesson) => (
              <li key={lesson}>{lesson}</li>
            ))}
          </ol>
        </div>
      </article>
    </section>
  );
}
