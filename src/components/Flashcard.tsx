"use client";

import { useEffect, useState } from "react";
import type { Card } from "@/lib/cards";
import type { Rating } from "@/lib/srs";
import { AudioButton } from "./AudioButton";

const BUTTONS: { rating: Rating; label: string }[] = [
  { rating: "again", label: "Again" },
  { rating: "hard", label: "Hard" },
  { rating: "good", label: "Good" },
  { rating: "easy", label: "Easy" },
];

export function Flashcard({
  card,
  onRate,
}: {
  card: Card;
  onRate: (rating: Rating) => void;
}) {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && "1234".includes(e.key) && e.key !== "") {
        onRate(BUTTONS[Number(e.key) - 1].rating);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, onRate]);

  const front = [card.article, card.german].filter(Boolean).join(" ");

  return (
    <div className="card">
      {card.isNew && <span className="badge">new</span>}
      <div className="card-front">{front}</div>
      <AudioButton src={`/api/words/${card.id}/audio`} label="Word" />

      {flipped ? (
        <>
          <div className="card-back">{card.english}</div>
          {card.example && (
            <p className="example">
              {card.example}
              <br />
              <small>{card.exampleEnglish}</small>
              <br />
              <AudioButton src={`/api/words/${card.id}/audio?sentence=1`} label="Sentence" />
            </p>
          )}
          <div className="ratings">
            {BUTTONS.map((b, i) => (
              <button key={b.rating} className={`rate ${b.rating}`} onClick={() => onRate(b.rating)}>
                {b.label} <kbd>{i + 1}</kbd>
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="reveal" onClick={() => setFlipped(true)}>
          Show answer <kbd>space</kbd>
        </button>
      )}
    </div>
  );
}
