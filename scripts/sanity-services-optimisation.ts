// Nov 2026 Our Services content optimisation: copies the updated text from src/content/pages.ts and
// src/content/home.ts into the published Our Services document in Sanity: the H1, "What we do", stats,
// contact block intro, the services section intro and each service's text, bullet points and button.
// Services are matched to the code by position (the order is the same); their images, tone and tag line
// are left as they are.
//
//   npx sanity exec scripts/sanity-services-optimisation.ts -- --dry      → lists the changes, writes nothing
//   npx sanity exec scripts/sanity-services-optimisation.ts --with-user-token
//
// Safe to run again: it only sets values.

import { getCliClient } from "sanity/cli";
import { services } from "../src/content/home";
import { servicesPage } from "../src/content/pages";

const dry = process.argv.includes("--dry");
const client = getCliClient({ apiVersion: "2026-10-26" });

async function main() {
  const items = await client.fetch<{ _key: string; title?: string }[] | null>(`*[_id == "servicesPage"][0].section.items[]{_key, title}`);
  if (items?.length !== services.items.length) {
    throw new Error(`Expected ${services.items.length} services in Sanity, found ${items?.length ?? 0}.`);
  }

  const set: Record<string, unknown> = {
    title: servicesPage.title,
    body: servicesPage.body,
    stats: servicesPage.stats.map((stat, i) => ({ _type: "stat", _key: `stat${i + 1}`, ...stat })),
    contactIntro: servicesPage.contactIntro,
    "section.intro": services.intro,
  };
  items.forEach((item, i) => {
    const code = services.items[i];
    const path = `section.items[_key=="${item._key}"]`;
    console.log(`Service ${i + 1}: "${item.title}" → "${code.title}"`);
    set[`${path}.title`] = code.title;
    set[`${path}.short`] = code.short;
    set[`${path}.description`] = code.description;
    if (code.points) set[`${path}.points`] = code.points;
    if (code.button) set[`${path}.button`] = code.button;
  });

  console.log("\nservicesPage");
  for (const [path, value] of Object.entries(set)) {
    const text = typeof value === "string" ? value : JSON.stringify(value);
    console.log(`  ${path}: ${text.slice(0, 110)}${text.length > 110 ? "…" : ""}`);
  }
  if (dry) return console.log("\nDry run: nothing written.");

  await client.patch("servicesPage").set(set).commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
