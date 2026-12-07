import { asc, count, eq, isNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { progress, words, type Word } from "@/db/schema";
import { INITIAL_STATE, nextState, type Rating } from "./srs";

export interface Card extends Word {
  isNew: boolean;
}

export async function getStudyQueue(limit = 20, newLimit = 10): Promise<Card[]> {
  const due = await db
    .select({ word: words })
    .from(progress)
    .innerJoin(words, eq(progress.wordId, words.id))
    .where(lte(progress.dueAt, new Date()))
    .orderBy(asc(progress.dueAt))
    .limit(limit);

  const fresh = await db
    .select({ word: words })
    .from(words)
    .leftJoin(progress, eq(progress.wordId, words.id))
    .where(isNull(progress.wordId))
    .orderBy(asc(words.id))
    .limit(newLimit);

  return [
    ...due.map((r) => ({ ...r.word, isNew: false })),
    ...fresh.map((r) => ({ ...r.word, isNew: true })),
  ];
}

export async function getStats() {
  const [{ total }] = await db.select({ total: count() }).from(words);
  const [{ due }] = await db
    .select({ due: count() })
    .from(progress)
    .where(lte(progress.dueAt, new Date()));
  const [{ learned }] = await db.select({ learned: count() }).from(progress);
  return { total, due, learned, unseen: total - learned };
}

export async function applyReview(wordId: number, rating: Rating) {
  const [current] = await db
    .select()
    .from(progress)
    .where(eq(progress.wordId, wordId));

  const next = nextState(current ?? INITIAL_STATE, rating);
  const values = { ...next, lastReviewedAt: new Date() };

  await db
    .insert(progress)
    .values({ wordId, ...values })
    .onConflictDoUpdate({ target: progress.wordId, set: values });
  return next;
}

export async function getWord(id: number) {
  const [word] = await db.select().from(words).where(eq(words.id, id));
  return word;
}

export async function listWords() {
  return db
    .select({ word: words, progress })
    .from(words)
    .leftJoin(progress, eq(progress.wordId, words.id))
    .orderBy(asc(words.id));
}
