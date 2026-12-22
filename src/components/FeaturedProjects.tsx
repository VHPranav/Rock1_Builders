import Image from "next/image";
import Link from "next/link";
import Eyebrow from "@/components/Eyebrow";
import RevealWords from "@/components/RevealWords";
import type { Project } from "@/sanity/content";

// Home page, second section: the two Montenegro projects side by side (Dec 2026, replaced "Our story").
const featured = ["life-bay", "ocean-crest"];
// Shown in bold here; the Sanity status ("Ongoing") still drives the project filters and menus.
const statusLabel: Record<string, string> = { Ongoing: "Under Construction" };

export default function FeaturedProjects({ projects }: { projects: Project[] }) {
  const items = featured.map((slug) => projects.find((item) => item.slug === slug)).filter((item): item is Project => !!item);
  if (!items.length) return null;

  return (
    <section aria-labelledby="featured-projects" className="bg-linen py-24 text-ink sm:py-32">
      <div className="px-[clamp(1.25rem,6vw,6rem)]">
        <Eyebrow className="text-ink/60">Our projects in Montenegro</Eyebrow>
        <h2
          id="featured-projects"
          data-reveal="words"
          className="mt-8 text-balance text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-[-0.025em]"
        >
          <RevealWords text="Life Bay & Ocean Crest" />
        </h2>

        <ul className="mt-14 grid gap-x-6 gap-y-16 md:grid-cols-2">
          {items.map((item) => (
            <li key={item.slug}>
              <Link href={item.href} className="group block">
                <div data-reveal="image" className="relative aspect-[4/3] overflow-hidden bg-ink/10">
                  {(item.photo ?? item.image) && (
                    <Image
                      src={(item.photo ?? item.image)!}
                      alt={`${item.name}, ${item.location}`}
                      fill
                      quality={85}
                      sizes="(min-width: 768px) 45vw, 92vw"
                      className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <p data-reveal className="mt-6 font-mono text-sm font-bold uppercase tracking-[0.14em] sm:text-base">
                  {statusLabel[item.status] ?? item.status}
                </p>
                <p data-reveal className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/60">
                  {item.category} · {item.location}
                </p>
                <div data-reveal className="mt-3 flex items-baseline justify-between gap-6">
                  <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight tracking-[-0.02em]">{item.name}</h3>
                  <p className="flex shrink-0 items-baseline gap-2">
                    <span className="text-2xl font-light sm:text-3xl">{item.stat.value}</span>
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink/60">{item.stat.label}</span>
                  </p>
                </div>
                <p data-reveal className="mt-3 max-w-[52ch] text-base leading-relaxed text-ink/70 sm:text-lg sm:leading-relaxed">
                  {item.cardSummary ?? item.summary}
                </p>
                <span
                  data-reveal
                  className="mt-6 inline-flex items-center gap-4 border border-ink/40 px-7 py-4 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-linen"
                >
                  Know more
                  <svg aria-hidden="true" viewBox="0 0 24 8" className="h-2 w-6 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M0 4h22M18 1l4 3-4 3" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
