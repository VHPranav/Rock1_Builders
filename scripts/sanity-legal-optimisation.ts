// Nov 2026 Legal page content optimisation: copies the new heading, intro and document descriptions from
// src/content/pages.ts into the published Legal document in Sanity. Documents are matched to the code by
// caption, so their images, order and other fields are left as they are.
//
//   npx sanity exec scripts/sanity-legal-optimisation.ts -- --dry      → lists the changes, writes nothing
//   npx sanity exec scripts/sanity-legal-optimisation.ts --with-user-token
//
// Safe to run again: it only sets values.

import { getCliClient } from "sanity/cli";
import { legalPage } from "../src/content/pages";

const dry = process.argv.includes("--dry");
const client = getCliClient({ apiVersion: "2026-10-26" });

async function main() {
  const docs = await client.fetch<{ _key: string; caption?: string }[] | null>(`*[_id == "legalPage"][0].documents[]{_key, caption}`);
  if (!docs?.length) throw new Error("No documents found on the Legal page in Sanity.");

  const set: Record<string, unknown> = { title: legalPage.title, intro: legalPage.intro };
  const unmatched: string[] = [];
  for (const doc of docs) {
    const match = legalPage.documents.find((d) => d.caption === doc.caption);
    if (match?.description) set[`documents[_key=="${doc._key}"].description`] = match.description;
    else unmatched.push(doc.caption ?? doc._key);
  }

  console.log("legalPage");
  for (const [path, value] of Object.entries(set)) console.log(`  ${path}: ${value}`);
  if (unmatched.length) console.warn(`\nNo description in the code for (left as is):\n  ${unmatched.join("\n  ")}`);
  if (dry) return console.log("\nDry run: nothing written.");

  await client.patch("legalPage").set(set).commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
