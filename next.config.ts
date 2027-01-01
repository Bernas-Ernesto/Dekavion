import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn(
    "\n⚠ NEXT_PUBLIC_SITE_URL is not set: canonical links, Open Graph URLs and sitemap.xml will point at localhost.\n",
  );
}

/**
 * Content Security Policy: the browser only runs scripts, styles, fonts and
 * images that come from this site, so injected third-party code cannot run or
 * rewrite the page. Pages stay statically prerendered, so inline scripts that
 * Next.js writes into the HTML are allowed with 'unsafe-inline' (nonces would
 * force every page to render per request). Add a host here only when you add a
 * third-party service on purpose.
 * Guide: node_modules/next/dist/docs/app/guides/content-security-policy.md
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // HTTPS only, for two years, on every subdomain. Browsers ignore it on plain-HTTP localhost.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // No other site can show these pages in a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Other sites cannot embed these images, fonts and scripts (hotlinking).
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  // Never publish source maps: they would expose the original source to visitors.
  productionBrowserSourceMaps: false,
  // Hide the Next.js "N" badge in development; error overlays still appear.
  devIndicators: false,
  experimental: {
    serverActions: {
      // The contact form is the only Server Action; its payload is a few KB at most.
      bodySizeLimit: "64kb",
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
