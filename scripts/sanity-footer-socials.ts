// Nov 2026: footer social links (YouTube channel, LinkedIn added). Copies the list in src/content/site.ts
// into Site settings in Sanity, which is where the footer reads it from.
//
//   npx sanity exec scripts/sanity-footer-socials.ts -- --dry      → shows the change, writes nothing
//   npx sanity exec scripts/sanity-footer-socials.ts --with-user-token

import { getCliClient } from "sanity/cli";
import { footer } from "../src/content/site";

const dry = process.argv.includes("--dry");
const client = getCliClient({ apiVersion: "2026-10-26" });

async function main() {
  const socials = footer.socials.map((social, i) => ({ _type: "link", _key: `social${i + 1}`, ...social }));
  const current = await client.fetch<{ label: string; href: string }[]>(`*[_id == "siteSettings"][0].socials[]{label, href}`);
  console.log("Now in Sanity:");
  for (const s of current ?? []) console.log(`  ${s.label}: ${s.href}`);
  console.log("\nNew:");
  for (const s of socials) console.log(`  ${s.label}: ${s.href}`);
  if (dry) return console.log("\nDry run: nothing written.");

  await client.patch("siteSettings").set({ socials }).commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
