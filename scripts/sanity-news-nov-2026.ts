// Nov 2026 Newsroom posts: the Hyderabad property expo (with its YouTube video) and Montenegro reaching
// 25 of 33 closed EU chapters. Fixed IDs, so running it again updates the same two posts.
//
//   npx sanity exec scripts/sanity-news-nov-2026.ts -- --dry --youtube=<YouTube link>
//   npx sanity exec scripts/sanity-news-nov-2026.ts --with-user-token -- --youtube=<YouTube link>
//
// Without --youtube only the EU post is written.

import { getCliClient } from "sanity/cli";

const dry = process.argv.includes("--dry");
const youtubeArg = process.argv.find((arg) => arg.startsWith("--youtube="))?.slice("--youtube=".length);
// youtu.be/<id>, watch?v=<id>, shorts/<id> or live/<id>
const youtubeId = youtubeArg?.match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/)?.[1];

const client = getCliClient({ apiVersion: "2026-10-26" });

type NewsDoc = { _id: string; _type: string; title: string; date: string; category: string; video?: { _type: string; title: string; youtubeId: string }; [field: string]: unknown };

const posts: NewsDoc[] = [
  ...(youtubeId
    ? [
        {
          _id: "news-hyderabad-expo-2026",
          _type: "newsPost",
          title: "Rock1 Builders at the UAE Property Expo in Hyderabad",
          slug: { _type: "slug", current: "uae-property-expo-hyderabad-2026" },
          category: "Events",
          date: "2026-11-01",
          summary:
            "Our team presented Ocean Crest Adriatic, our villas in Dobra Voda, Montenegro, at the UAE Property Expo at JRC Conventions & Trade Fairs, Hyderabad, on 31 October and 1 November.",
          paragraphs: [
            "Visitors to Stall G5 met our team to learn about owning a villa in Montenegro: sea-view villas with private infinity pools on the Bar Riviera, a few minutes from Dobra Voda beach and Bar Old Town.",
            "Thank you to everyone who visited us in Hyderabad. If you missed the expo, our team is happy to answer your questions about Ocean Crest and Life Bay.",
          ],
          video: { _type: "video", title: "Rock1 Builders at the UAE Property Expo, Hyderabad", youtubeId },
        },
      ]
    : []),
  {
    _id: "news-eu-chapters-25-of-33",
    _type: "newsPost",
    title: "Montenegro closes two more EU chapters, reaching 25 out of 33",
    slug: { _type: "slug", current: "montenegro-closes-two-more-eu-chapters-25-of-33" },
    category: "EU accession",
    date: "2026-11-20",
    summary:
      "On 19 November in Brussels, Montenegro provisionally closed chapter 16 (taxation) and chapter 22 (regional policy), bringing its total to 25 of the 33 negotiating chapters.",
    paragraphs: [
      "The closures follow the accession conference of 6 November, when chapters 1 (free movement of goods) and 12 (food safety, veterinary and phytosanitary policy) were closed. Montenegro has opened all 33 chapters, and its goal is to close the remaining eight by the end of 2026.",
      "EU Commissioner for Enlargement Marta Kos said that \"step by step, Montenegro is making EU enlargement a reality again.\" Provisionally closed chapters become final only when the overall accession agreement is reached.",
      "For buyers on the Adriatic coast, steady progress towards EU membership supports long-term stability and demand for property in Montenegro.",
    ],
    source: {
      _type: "link",
      label: "Read the full report on European Western Balkans",
      href: "https://europeanwesternbalkans.com/2026/11/19/montenegro-closes-two-more-chapters-with-eu-reaches-18-out-of-33-2",
    },
  },
];

async function main() {
  if (!youtubeId) console.warn(youtubeArg ? `Could not read a YouTube video ID from: ${youtubeArg}` : "No --youtube link: skipping the Hyderabad expo post.");
  for (const post of posts) {
    console.log(`\n${post._id}\n  ${post.date} · ${post.category}\n  ${post.title}${post.video ? `\n  video: ${post.video.youtubeId}` : ""}`);
  }
  if (dry) return console.log("\nDry run: nothing written.");

  const tx = client.transaction();
  for (const post of posts) tx.createOrReplace(post);
  await tx.commit();
  console.log("\nDone: Sanity updated.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
