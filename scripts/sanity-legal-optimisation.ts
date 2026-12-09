// Legal page content optimisation: copies the heading, intro and document titles from src/content/pages.ts
// into the published Legal document in Sanity.
// Dec 2026 rework: each document's caption (and alt text) is replaced by the updated title, and the
// separate description line added in Nov 2026 is removed. Documents are matched to the code by position
// (the order is the same); their images and other fields are left as they are.
//
//   npx sanity exec scripts/sanity-legal-optimisation.ts -- --dry      → lists the changes, writes nothing
//   npx sanity exec scripts/sanity-legal-optimisation.ts --with-user-token
//
// Safe to run again: it only sets and removes values.

import { getCliClient } from "sanity/cli";
import { legalPage } from "../src/content/pages";

const dry = process.argv.includes("--dry");
const client = getCliClient({ apiVersion: "2026-10-26" });

async function main() {
  const docs = await client.fetch<{ _key: string; caption?: string }[] | null>(`*[_id == "legalPage"][0].documents[]{_key, caption}`);
  if (docs?.length !== legalPage.documents.length) {
    throw new Error(`Expected ${legalPage.documents.length} documents in Sanity, found ${docs?.length ?? 0}.`);
  }

  const set: Record<string, unknown> = { title: legalPage.title, intro: legalPage.intro };
  const unset: string[] = [];
  docs.forEach((doc, i) => {
    const { caption } = legalPage.documents[i];
    const path = `documents[_key=="${doc._key}"]`;
    console.log(`Document ${i + 1}: "${doc.caption}"\n         → "${caption}"`);
    set[`${path}.caption`] = caption;
    set[`${path}.alt`] = caption;
    unset.push(`${path}.description`);
  });

  console.log("\nlegalPage: set");
  for (const [path, value] of Object.entries(set)) console.log(`  ${path}: ${value}`);
  console.log(`legalPage: unset\n  ${unset.join("\n  ")}`);
  if (dry) return console.log("\nDry run: nothing written.");

  await client.patch("legalPage").set(set).unset(unset).commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
