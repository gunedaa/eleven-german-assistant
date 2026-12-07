import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

let client: ElevenLabsClient | undefined;

function getClient() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY is not set");
  return (client ??= new ElevenLabsClient({ apiKey }));
}

export const VOICE_ID =
  process.env.ELEVENLABS_VOICE_ID ?? "JBFqnCBsd6RMkjVDRZzb";

/** Synthesize German speech and return the mp3 bytes. */
export async function synthesize(text: string): Promise<Buffer> {
  const stream = await getClient().textToSpeech.convert(VOICE_ID, {
    text,
    modelId: "eleven_multilingual_v2",
    languageCode: "de",
    outputFormat: "mp3_44100_128",
  });
  return Buffer.from(await new Response(stream).arrayBuffer());
}
