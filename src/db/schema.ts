import {
  index,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const words = pgTable(
  "words",
  {
    id: serial("id").primaryKey(),
    german: text("german").notNull(),
    english: text("english").notNull(),
    // der / die / das for nouns, null otherwise
    article: text("article"),
    level: text("level").notNull().default("A1"),
    example: text("example"),
    exampleEnglish: text("example_english"),
  },
  (t) => [uniqueIndex("words_german_idx").on(t.german)],
);

// One row per generated clip, so each text is only synthesized once.
export const audioCache = pgTable(
  "audio_cache",
  {
    id: serial("id").primaryKey(),
    text: text("text").notNull(),
    voiceId: text("voice_id").notNull(),
    fileName: text("file_name").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("audio_cache_text_voice_idx").on(t.text, t.voiceId)],
);

// SM-2 state. A word with no row here is "new".
export const progress = pgTable(
  "progress",
  {
    wordId: integer("word_id")
      .primaryKey()
      .references(() => words.id, { onDelete: "cascade" }),
    ease: real("ease").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueAt: timestamp("due_at").notNull().defaultNow(),
    lastReviewedAt: timestamp("last_reviewed_at"),
  },
  (t) => [index("progress_due_idx").on(t.dueAt)],
);

export type Word = typeof words.$inferSelect;
export type Progress = typeof progress.$inferSelect;
