import { coffee, mindGames } from "@/lib/offTheClockData";

export default function OtcMindGames() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">How I think</h2>
      <div className="otc-duo">
        {mindGames.map((game) => (
          <article key={game.name} className={`otc-tile otc-tone-${game.tone}`}>
            <p className="otc-tile-name">{game.name}</p>
            <p className="otc-tile-hook">{game.hook}</p>
            <p className="otc-tile-note">{game.note}</p>
          </article>
        ))}
        <article className="otc-tile otc-tone-amber">
          <p className="otc-tile-name">Coffee</p>
          <p className="otc-tile-hook">{coffee.hook}</p>
          <p className="otc-tile-note">
            <strong>Usual:</strong> {coffee.order}
          </p>
          <p className="otc-tile-note">
            <strong>Go-to:</strong> {coffee.spot}
          </p>
        </article>
      </div>
    </section>
  );
}
