import { reading } from "@/lib/offTheClockData";

export default function OtcReading() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">On my shelf</h2>
      <p className="otc-sub">
        Currently reading: <strong>{reading.now}</strong>
      </p>
      <div className="otc-chips">
        {reading.themes.map((theme) => (
          <span key={theme} className="otc-pill">{theme}</span>
        ))}
      </div>
      <div className="otc-shelf">
        {reading.shelf.map((book, i) => (
          <article key={i} className={`otc-book otc-tone-${book.tone}`}>
            <div className="otc-book-spine">
              <span>{book.title}</span>
            </div>
            <div className="otc-book-body">
              <h3 className="otc-book-title">{book.title}</h3>
              <p className="otc-book-author">{book.author}</p>
              <p className="otc-book-idea">{book.idea}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
