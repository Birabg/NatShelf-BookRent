import { useState } from "react";
import { BookOpen, Bird, Fingerprint } from "lucide-react";
import { assetUrl } from "./api";
import { SEED_BOOKS } from "./data";

// Keep the jacket artwork separate from stored records. A new photo always
// takes precedence, and reusing a sample record for a new title clears its art.
function Jacket({ book }) {
  const sample = SEED_BOOKS.find((b) => b.id === book.id && b.title === book.title);
  if (!sample) {
    return (
      <span className="jacket custom-jacket" style={{ "--hue": (book.id * 137) % 360 }}>
        <BookOpen />
        <b>{book.title}</b>
        <small>{book.author}</small>
      </span>
    );
  }
  return (
    <span className={"jacket edition-" + sample.id}>
      {sample.id === 3 ? (
        <b>
          <i>The</i> Alchemist
        </b>
      ) : (
        <b>{book.title}</b>
      )}
      {sample.id === 4 && (
        <>
          <i>
            A Brief History
            <br />
            of Humankind
          </i>
          <Fingerprint />
        </>
      )}
      {sample.id === 5 && (
        <i>
          Tiny Changes,
          <br />
          Remarkable Results
        </i>
      )}
      {sample.id === 6 && <Bird />}
      <small>{book.author}</small>
    </span>
  );
}

export default function Cover({ book, className = "" }) {
  const [failed, setFailed] = useState(null);
  const photo = book.cover_image && book.cover_image !== failed;
  return (
    <span className={(photo ? "spine has-photo " : "spine ") + className} aria-hidden="true">
      {photo ? (
        <img
          src={assetUrl(book.cover_image)}
          alt=""
          draggable="false"
          onError={() => setFailed(book.cover_image)}
          className="block h-full w-full object-cover"
        />
      ) : (
        <Jacket book={book} />
      )}
    </span>
  );
}
