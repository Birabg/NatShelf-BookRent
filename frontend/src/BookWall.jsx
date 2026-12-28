import Cover from "./Cover";

const COLUMNS = 6;

// Header art: the whole collection drifting in tilted columns.
export default function BookWall({ books = [], onPick }) {
  const columns = Array.from({ length: COLUMNS }, (_, c) => {
    const own = books.filter((_, i) => i % COLUMNS === c);
    const list = own.length ? own : books.slice(0, 1);
    // repeat short columns so there is never an empty gap
    return Array.from({ length: list.length ? Math.ceil(6 / list.length) : 0 }, () => list).flat();
  });
  return (
    <div className="hero-art book-wall">
      <div className="book-wall-tilt">
        {columns.map((list, c) => (
          <div className="book-wall-column" key={c}>
            <div style={{ animationDuration: list.length * (c % 2 ? 6 : 5) + "s" }}>
              {/* two identical halves make the loop seamless */}
              {[...list, ...list].map((b, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => onPick(b)}
                  aria-label={b.title}
                  aria-hidden={books.indexOf(b) < 0 || list.indexOf(b) !== i}
                  tabIndex={list.indexOf(b) === i ? 0 : -1}
                >
                  <Cover book={b} />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
