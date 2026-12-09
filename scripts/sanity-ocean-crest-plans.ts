// Dec 2026 Ocean Crest update: uploads the Phase II elevation renders, site plan and floor plans (converted
// from the client's PDFs into public/images/projects/ocean-crest/) and points the Ocean Crest project at them.
// Replaces the old Block A / Block B floor plans and site plan; every other field is left as it is.
// The floor plan PDF itself is served from public/documents (the download's `href`), so it ships with the deploy.
//
//   npx sanity exec scripts/sanity-ocean-crest-plans.ts -- --dry      → lists the changes, uploads and writes nothing
//   npx sanity exec scripts/sanity-ocean-crest-plans.ts --with-user-token

import { createReadStream } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { projectDetails } from "../src/content/projectDetails";

const dry = process.argv.includes("--dry");
const client = getCliClient({ apiVersion: "2026-10-26" });
const id = "project-ocean-crest";
const detail = projectDetails["ocean-crest"];

async function upload(src: string) {
  if (dry) return "image-dry-run";
  const file = path.join(process.cwd(), "public", src);
  const asset = await client.assets.upload("image", createReadStream(file), { filename: path.basename(src) });
  console.log(`  uploaded ${src} → ${asset._id}`);
  return asset._id;
}

const photo = (ref: string, caption: string, key?: string) => ({
  _type: "photo",
  ...(key && { _key: key }),
  asset: { _type: "reference", _ref: ref },
  alt: caption,
  caption,
});

async function main() {
  const { elevation, sitePlan, floorPlans } = detail;
  if (!elevation || !sitePlan || !floorPlans) throw new Error("Ocean Crest content is missing elevation, site plan or floor plans.");

  console.log(`${id}:`);
  const set = {
    elevation: await Promise.all(elevation.map(async (e, i) => photo(await upload(e.src), e.caption, `elevation${i + 1}`))),
    // The full-size file is the one uploaded; the page asks Sanity's CDN for a 1600 px copy.
    sitePlan: photo(await upload(sitePlan.full), sitePlan.caption),
    "floorPlans.pages": await Promise.all(floorPlans.pages.map(async (p, i) => photo(await upload(p.src), p.caption, `floor${i + 1}`))),
  };

  for (const [field, value] of Object.entries(set)) {
    const list = Array.isArray(value) ? value : [value];
    console.log(`  ${field}: ${list.map((v) => v.caption).join(" | ")}`);
  }
  if (dry) return console.log("\nDry run: nothing uploaded or written.");

  await client.patch(id).set(set).commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
