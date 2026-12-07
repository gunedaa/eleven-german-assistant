import Link from "next/link";
import { Suspense } from "react";
import { getStats } from "@/lib/cards";

async function Stats() {
  const { total, due, learned, unseen } = await getStats();
  return (
    <div className="stats">
      <div><strong>{due}</strong><span>due now</span></div>
      <div><strong>{unseen}</strong><span>new</span></div>
      <div><strong>{learned}</strong><span>started</span></div>
      <div><strong>{total}</strong><span>total words</span></div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <h1>Deutsch lernen</h1>
      <Suspense fallback={<div className="stats">Loading…</div>}>
        <Stats />
      </Suspense>
      <Link className="primary" href="/study">Start studying</Link>
      <p><Link href="/words">Browse words</Link></p>
    </main>
  );
}
