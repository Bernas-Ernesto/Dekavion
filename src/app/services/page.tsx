import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import { graph, webPage, faqPage, services } from "@/lib/structured-data";
import { faqs, offers } from "@/lib/site";
import { CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { ServiceBrochures } from "@/components/services/brochures";

const description =
  "Personal, business and custom websites from Dekavion. Open each service to see what’s included and the typical timeline, then choose the one that fits.";

export const metadata: Metadata = pageMetadata({ title: "Services", description, path: "/services" });

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={graph(webPage({ type: "CollectionPage", name: "Services", description, path: "/services" }), services(), faqPage())} />
      <PageHero
        title="Pick your service."
        intro="Three ways to get online. Bring a service forward, open it to see everything inside, and choose the one that fits. Every package is tailored to you, with a fixed quote before work begins."
      />

      <ServiceBrochures offers={offers} />

      <section id="faq" className="container-page pt-20 pb-8" aria-labelledby="faq-title">
        <SectionHeading title={<span id="faq-title">Questions, answered.</span>} />
        <div className="mt-10 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-line transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
