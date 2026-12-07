"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Flashcard } from "@/components/Flashcard";
import type { Card } from "@/lib/cards";
import type { Rating } from "@/lib/srs";

export default function StudyPage() {
  const [queue, setQueue] = useState<Card[] | null>(null);
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cards/due")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setQueue)
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  const current = queue?.[0];

  const rate = useCallback(
    async (rating: Rating) => {
      if (!current) return;
      const res = await fetch(`/api/cards/${current.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating }),
      });
      if (!res.ok) return setError("Could not save review, try again.");
      setDone((d) => d + 1);
      // "again" puts the card back at the end of this session too.
      setQueue((q) => (q ? [...q.slice(1), ...(rating === "again" ? [q[0]] : [])] : q));
    },
    [current],
  );

  if (error) return <main><p className="error">{error}</p><Link href="/">Back</Link></main>;
  if (!queue) return <main><p>Loading…</p></main>;

  return (
    <main>
      <header className="row">
        <Link href="/">← Home</Link>
        <span>{done} reviewed · {queue.length} left</span>
      </header>
      {current ? (
        <Flashcard key={current.id} card={current} onRate={rate} />
      ) : (
        <div className="card">
          <h2>All done 🎉</h2>
          <p>You reviewed {done} cards. Come back when more are due.</p>
          <Link href="/">Back to dashboard</Link>
        </div>
      )}
    </main>
  );
}
