import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * robots.txt: Google (and every other crawler) may crawl the whole site.
 * Googlebot gets its own rule so it is explicit, and the sitemap is listed so
 * new pages are found quickly.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "Googlebot", allow: "/" },
      { userAgent: "Googlebot-Image", allow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: new URL("/sitemap.xml", site.url).toString(),
    host: new URL(site.url).origin,
  };
}
