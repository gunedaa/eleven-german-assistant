# Deutsch lernen: German flashcards with ElevenLabs audio

Next.js (TypeScript) + Postgres (Docker) + Drizzle + ElevenLabs TTS.

## Setup
1. Install Docker Desktop and start it.
2. Put your key in `.env.local` (`ELEVENLABS_API_KEY`, optionally `ELEVENLABS_VOICE_ID`).
3. `npm run db:up`        # start Postgres
4. `npm run db:migrate`   # create tables
5. `npm run db:seed`      # load data/a1-vocab.json
6. `npm run dev`          # http://localhost:3000

`npm test` runs the spaced-repetition unit tests.

## How it works
- `src/lib/srs.ts`: SM-2 scheduler (pure, tested).
- `src/lib/audio-cache.ts`: audio is generated once per text, saved in `.audio-cache/`, tracked in the `audio_cache` table.
- `/api/words/:id/audio[?sentence=1]` returns the mp3; `/api/cards/due` and `/api/cards/:id/review` drive the study page.
