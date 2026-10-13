import { reading, type Book } from "@/lib/offTheClockData";

function BookCard({ book }: { book: Book }) {
  return (
    <article className={`otc-book otc-tone-${book.tone}`}>
      <div className="otc-book-spine">
        <span>{book.genre}</span>
      </div>
      <div className="otc-book-body">
        <h3 className="otc-book-title">{book.title}</h3>
        <p className="otc-book-author">{book.author}</p>
        {book.idea && <p className="otc-book-idea">{book.idea}</p>}
      </div>
    </article>
  );
}

export default function OtcReading() {
  return (
    <section className="otc-section">
      <h2 className="otc-heading">On my shelf</h2>
      <div className="otc-chips">
        {reading.themes.map((theme) => (
          <span key={theme} className="otc-pill">{theme}</span>
        ))}
      </div>
      <h3 className="otc-sub">Currently reading</h3>
      <div className="otc-shelf">
        <BookCard book={reading.now} />
      </div>
      <h3 className="otc-sub">My recommendations</h3>
      <div className="otc-shelf">
        {reading.shelf.map((book, i) => (
          <BookCard key={i} book={book} />
        ))}
      </div>
    </section>
  );
}
