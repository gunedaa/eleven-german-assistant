CREATE TABLE "audio_cache" (
	"id" serial PRIMARY KEY NOT NULL,
	"text" text NOT NULL,
	"voice_id" text NOT NULL,
	"file_name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"word_id" integer PRIMARY KEY NOT NULL,
	"ease" real DEFAULT 2.5 NOT NULL,
	"interval_days" integer DEFAULT 0 NOT NULL,
	"repetitions" integer DEFAULT 0 NOT NULL,
	"lapses" integer DEFAULT 0 NOT NULL,
	"due_at" timestamp DEFAULT now() NOT NULL,
	"last_reviewed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "words" (
	"id" serial PRIMARY KEY NOT NULL,
	"german" text NOT NULL,
	"english" text NOT NULL,
	"article" text,
	"level" text DEFAULT 'A1' NOT NULL,
	"example" text,
	"example_english" text
);
--> statement-breakpoint
ALTER TABLE "progress" ADD CONSTRAINT "progress_word_id_words_id_fk" FOREIGN KEY ("word_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "audio_cache_text_voice_idx" ON "audio_cache" USING btree ("text","voice_id");--> statement-breakpoint
CREATE INDEX "progress_due_idx" ON "progress" USING btree ("due_at");--> statement-breakpoint
CREATE UNIQUE INDEX "words_german_idx" ON "words" USING btree ("german");