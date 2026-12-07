import Link from "next/link";
import { Suspense } from "react";
import { listWords } from "@/lib/cards";

async function WordRows() {
  const rows = await listWords();
  return (
    <tbody>
      {rows.map(({ word, progress }) => (
        <tr key={word.id}>
          <td>{[word.article, word.german].filter(Boolean).join(" ")}</td>
          <td>{word.english}</td>
          <td>{word.level}</td>
          <td>{progress ? progress.dueAt.toISOString().slice(0, 10) : "new"}</td>
        </tr>
      ))}
    </tbody>
  );
}

export default function WordsPage() {
  return (
    <main>
      <header className="row"><Link href="/">← Home</Link><h1>Words</h1></header>
      <table>
        <thead><tr><th>German</th><th>English</th><th>Level</th><th>Next review</th></tr></thead>
        <Suspense fallback={<tbody><tr><td colSpan={4}>Loading…</td></tr></tbody>}>
          <WordRows />
        </Suspense>
      </table>
    </main>
  );
}
