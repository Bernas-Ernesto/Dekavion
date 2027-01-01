import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { graph, webPage } from "@/lib/structured-data";
import { Suspense } from "react";
import { NEEDED, site } from "@/lib/site";
import { PageHero } from "@/components/ui";
import { Reveal } from "@/components/motion/reveal";
import { ContactForm, ContactFormFromParams } from "./contact-form";

const description =
  "Tell Dekavion about your website project. We’ll reply by email, set up a free discovery call, and send you a fixed quote before any work begins.";

export const metadata: Metadata = pageMetadata({ title: "Start a project", description, path: "/contact" });

const nextSteps = [
  `We reply within ${NEEDED} business days.`,
  `A free ${NEEDED}-minute discovery call to understand your goals.`,
  "You receive a proposal with a fixed quote and timeline.",
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={graph(webPage({ type: "ContactPage", name: "Start a project", description, path: "/contact" }))} />
      <PageHero
        title="Let’s talk about your website."
        intro="Share a few details and we’ll get back to you with next steps. No pressure, no jargon."
      />

      <section className="container-page grid gap-12 pb-24 lg:grid-cols-[1.5fr_1fr]">
        <Reveal>
          {/* The static shell renders the form immediately; ?service= is applied once the URL is known. */}
          <Suspense fallback={<ContactForm />}>
            <ContactFormFromParams />
          </Suspense>
        </Reveal>

        <Reveal delay={0.1} className="space-y-10">
          <div>
            <h2 className="eyebrow text-ink-soft">What happens next</h2>
            <ol className="mt-5 space-y-5">
              {nextSteps.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink tabular-nums text-sm text-paper">
                    {i + 1}
                  </span>
                  <span className="pt-1 leading-relaxed">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-paper-deep p-7">
            <h2 className="eyebrow text-ink-soft">Prefer email?</h2>
            <a href={`mailto:${site.email}`} className="mt-3 block text-2xl font-semibold text-accent-ink hover:underline">
              {site.email}
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
