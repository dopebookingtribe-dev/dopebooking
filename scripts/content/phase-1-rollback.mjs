// Undo the Phase 1 content changes, using docs/phase-1/manifest.json.
//
//   node --env-file=.env.local scripts/content/phase-1-rollback.mjs          (shows what it would do)
//   node --env-file=.env.local scripts/content/phase-1-rollback.mjs --write  (does it)
//
// A record that was edited after Phase 1 is left alone and listed. Articles
// go back to draft instead of being deleted, and no uploaded file is removed.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@supabase/supabase-js";

const write = process.argv.includes("--write");
const manifest = JSON.parse(
  readFileSync(
    new URL("../../docs/phase-1/manifest.json", import.meta.url),
    "utf8",
  ),
);
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false } },
);

async function must(query, what) {
  const { data, error } = await query;
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

// Timestamps come back in another notation, so compare everything else.
function unchanged(row, after) {
  return Object.keys(after)
    .filter((column) => !column.endsWith("_at"))
    .every((column) => isDeepStrictEqual(row[column], after[column]));
}

const counts = { restored: 0, drafted: 0, skipped: 0 };

for (const change of [...manifest.updated].reverse()) {
  const { table, key, id, before, after } = change;
  const [row] = await must(db.from(table).select("*").eq(key, id), table);
  if (!row || !unchanged(row, after)) {
    console.log(`left alone (edited or removed since): ${table} ${id}`);
    counts.skipped++;
    continue;
  }
  if (write) await must(db.from(table).update(before).eq(key, id), table);
  counts.restored++;
}

// Pages without a saved row fall back to the defaults in the code.
for (const { key, content } of manifest.inserted.site_pages) {
  const [row] = await must(
    db.from("site_pages").select("*").eq("key", key),
    key,
  );
  if (!row || !unchanged(row, { draft: content, published: content })) {
    console.log(`left alone (edited or removed since): page ${key}`);
    counts.skipped++;
    continue;
  }
  if (write) await must(db.from("site_pages").delete().eq("key", key), key);
  counts.restored++;
}

for (const id of manifest.inserted.posts) {
  if (write)
    await must(db.from("posts").update({ status: "draft" }).eq("id", id), id);
  counts.drafted++;
}

console.log(
  `${write ? "Done" : "Dry run"}: ${counts.restored} records restored, ${counts.drafted} articles set to draft, ${counts.skipped} left alone.`,
);
