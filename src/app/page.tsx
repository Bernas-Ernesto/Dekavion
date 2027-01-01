import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { graph, webPage } from "@/lib/structured-data";
import { processSteps, site, values } from "@/lib/site";
import { Hero } from "@/components/home/hero";
import { Marquee } from "@/components/home/marquee";
import { CtaBand, SectionHeading } from "@/components/ui";
import { ProcessFlowPreview } from "@/components/process-flow";
import { RevealGroup, RevealItem } from "@/components/motion/reveal";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={graph(webPage({ name: `${site.name} — ${site.tagline}`, description: site.description, path: "/" }))} />
      <Hero />
      <Marquee />

      {/* Process */}
      <section className="bg-night py-20 text-paper md:py-28" aria-labelledby="process-title">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 id="process-title" className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
                From first call to launch in five clear steps.
              </h2>
            </div>
            <Link href="/process" className="text-sm font-semibold text-accent-bright hover:underline">
              See all five steps
            </Link>
          </div>

          {/* Flowchart draws itself step by step when scrolled into view */}
          <div className="mt-14">
            <ProcessFlowPreview steps={processSteps} tone="dark" />
          </div>
          <ol className="sr-only">
            {processSteps.map((step, i) => (
              <li key={step.title}>
                Step {i + 1}: {step.title}. {step.body}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="container-page py-20 md:py-28" aria-labelledby="values-title">
        <SectionHeading
          title={<span id="values-title">Built right from the ground up.</span>}
        />
        <RevealGroup className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <RevealItem key={v.title} className="border-t-2 border-ink pt-6">
              <h3 className="text-xl font-semibold">{v.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{v.body}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <CtaBand />
    </>
  );
}
