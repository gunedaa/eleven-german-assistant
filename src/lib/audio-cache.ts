import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { audioCache } from "@/db/schema";
import { synthesize, VOICE_ID } from "./elevenlabs";

const AUDIO_DIR = path.join(process.cwd(), ".audio-cache");

/** Returns mp3 bytes for `text`, calling ElevenLabs only the first time. */
export async function getOrCreateAudio(text: string): Promise<Buffer> {
  const [hit] = await db
    .select()
    .from(audioCache)
    .where(and(eq(audioCache.text, text), eq(audioCache.voiceId, VOICE_ID)));

  if (hit) {
    try {
      return await readFile(path.join(AUDIO_DIR, hit.fileName));
    } catch {
      // file was deleted from disk: fall through and regenerate
    }
  }

  const audio = await synthesize(text);
  const fileName =
    createHash("sha1").update(`${VOICE_ID}:${text}`).digest("hex") + ".mp3";
  await mkdir(AUDIO_DIR, { recursive: true });
  await writeFile(path.join(AUDIO_DIR, fileName), audio);
  await db
    .insert(audioCache)
    .values({ text, voiceId: VOICE_ID, fileName })
    .onConflictDoUpdate({
      target: [audioCache.text, audioCache.voiceId],
      set: { fileName },
    });
  return audio;
}
