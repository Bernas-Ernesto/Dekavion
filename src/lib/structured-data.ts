import { faqs, offers, site, type Faq } from "@/lib/site";

/**
 * Structured data (schema.org JSON-LD) that tells search engines who Dekavion
 * is, what it offers and how the pages fit together. Entities link to each
 * other by "@id", so the organization is described once (in the layout) and
 * pages refer to it.
 * Check the output with https://search.google.com/test/rich-results
 */

type Thing = Record<string, unknown>;

const abs = (path: string) => new URL(path, site.url).toString();

export const ids = {
  organization: abs("/#organization"),
  website: abs("/#website"),
};

/** Dekavion as an organization, with its services as an offer catalog. */
export function organization(): Thing {
  return {
    "@type": "Organization",
    "@id": ids.organization,
    name: site.name,
    url: abs("/"),
    logo: {
      "@type": "ImageObject",
      url: abs("/brand/dekavion-logo.png"),
      width: 720,
      height: 431,
    },
    description: site.description,
    slogan: site.tagline,
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: site.email,
      url: abs("/contact"),
      availableLanguage: ["English"],
    },
    knowsAbout: ["Web design", "Web development", "Web accessibility", "Search engine optimization"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Website services",
      itemListElement: offers.map((o) => ({
        "@type": "Offer",
        itemOffered: { "@id": abs(`/services#${o.slug}`) },
      })),
    },
  };
}

export function website(): Thing {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    name: site.name,
    url: abs("/"),
    description: site.description,
    inLanguage: "en",
    publisher: { "@id": ids.organization },
  };
}

/** Each service, as its own entity. */
export function services(): Thing[] {
  return offers.map((o) => ({
    "@type": "Service",
    "@id": abs(`/services#${o.slug}`),
    name: o.name,
    description: o.summary,
    serviceType: "Website design and development",
    audience: { "@type": "Audience", audienceType: o.idealFor },
    provider: { "@id": ids.organization },
    url: abs(`/services#${o.slug}`),
  }));
}

export function faqPage(items: Faq[] = faqs): Thing {
  return {
    "@type": "FAQPage",
    "@id": abs("/services#faq"),
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** The page itself, with a Home › Page breadcrumb trail. */
export function webPage({
  type = "WebPage",
  name,
  description,
  path,
}: {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  name: string;
  description: string;
  path: string;
}): Thing[] {
  const url = abs(path);
  const page: Thing = {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en",
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.organization },
  };
  if (path === "/") return [page];

  const crumbs: Thing = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      { "@type": "ListItem", position: 2, name, item: url },
    ],
  };
  page.breadcrumb = { "@id": crumbs["@id"] };
  return [page, crumbs];
}

/** Wraps entities in one JSON-LD document. */
export function graph(...things: (Thing | Thing[])[]): Thing {
  return { "@context": "https://schema.org", "@graph": things.flat() };
}
