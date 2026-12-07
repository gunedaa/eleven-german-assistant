import "./load-env"; // must be first: sets DATABASE_URL before the db pool is created
import { readFile } from "node:fs/promises";
import { db, pool } from "../src/db";
import { words } from "../src/db/schema";

async function main() {
  const file = process.argv[2] ?? "data/a1-vocab.json";
  const rows = JSON.parse(await readFile(file, "utf8"));
  const inserted = await db
    .insert(words)
    .values(rows)
    .onConflictDoNothing()
    .returning({ id: words.id });
  console.log(`Seeded ${inserted.length} new words (${rows.length} in file).`);
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
