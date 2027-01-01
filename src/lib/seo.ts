import type { Metadata } from "next";
import { site } from "@/lib/site";

/** The share image from app/opengraph-image.tsx, shared by every page. */
export const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}: ${site.tagline} Personal, business and custom websites.`,
};

/**
 * Metadata for one page: title, meta description, canonical URL, and matching
 * Open Graph and Twitter tags. A page that sets its own openGraph replaces the
 * layout's, so the share image is attached here explicitly.
 * Keep descriptions between about 120 and 160 characters so search results
 * show them in full.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** Page name; the layout's template adds " · Dekavion". */
  title: string;
  description: string;
  /** Path from the site root, such as "/services". */
  path: string;
}): Metadata {
  const fullTitle = `${title} · ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: fullTitle,
      description,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [shareImage] },
  };
}
