import { NextResponse, type NextRequest } from "next/server";
import { applyReview } from "@/lib/cards";
import { RATINGS, type Rating } from "@/lib/srs";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const wordId = Number(id);
  const body = await request.json().catch(() => null);
  const rating = body?.rating as Rating | undefined;

  if (!Number.isInteger(wordId) || !rating || !RATINGS.includes(rating)) {
    return NextResponse.json({ error: "Invalid id or rating" }, { status: 400 });
  }
  const next = await applyReview(wordId, rating);
  return NextResponse.json({ dueAt: next.dueAt, intervalDays: next.intervalDays });
}
