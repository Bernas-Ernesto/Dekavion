import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { graph, webPage } from "@/lib/structured-data";
import { CtaBand, PageHero } from "@/components/ui";
import { Reveal } from "@/components/motion/reveal";
import { MissionLens } from "@/components/about/mission-lens";

const description =
  "Dekavion is a web design and development studio built on more than a decade of friendship, helping people and businesses launch websites that take off.";

export const metadata: Metadata = pageMetadata({ title: "About", description, path: "/about" });

export default function AboutPage() {
  return (
    <>
      <JsonLd data={graph(webPage({ type: "AboutPage", name: "About", description, path: "/about" }))} />
      <PageHero
        title="We help good ideas get off the ground."
        intro="Dekavion is a web design and development studio. We combine thoughtful design with modern engineering so your website looks great, loads fast and works for everyone."
      />

      <section className="container-page grid gap-12 pb-20 md:grid-cols-2">
        <Reveal>
          <MissionLens />
        </Reveal>
        <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-ink-soft">
          <p>
            The name tells our story. <strong className="text-ink">Deka</strong> comes from{" "}
            <em>dekada</em>: more than a decade of friendship between the people behind this
            studio. <strong className="text-ink">Avion</strong> means flight. Together, it’s a team
            that grew up side by side, now helping your work take off.
          </p>
          <p>
            Because we’re a close-knit group of friends, you work directly with the people designing
            and building your site, with no account-manager relay and no bloated retainers.
          </p>
          <p>
            Every site we ship is accessible, search-friendly and yours to own outright.
          </p>
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
