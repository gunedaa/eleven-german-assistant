import { NextResponse, type NextRequest } from "next/server";
import { getOrCreateAudio } from "@/lib/audio-cache";
import { getWord } from "@/lib/cards";

// GET /api/words/:id/audio[?sentence=1] -> audio/mpeg (generated once, then cached)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const word = Number.isInteger(Number(id)) ? await getWord(Number(id)) : undefined;
  if (!word) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const sentence = request.nextUrl.searchParams.get("sentence") === "1";
  const text = sentence
    ? word.example
    : [word.article, word.german].filter(Boolean).join(" ");
  if (!text) return NextResponse.json({ error: "No text" }, { status: 404 });

  try {
    const audio = await getOrCreateAudio(text);
    return new Response(new Uint8Array(audio), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (e) {
    console.error("TTS failed", e);
    return NextResponse.json({ error: "Audio generation failed" }, { status: 502 });
  }
}
