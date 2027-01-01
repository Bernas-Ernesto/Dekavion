/**
 * Renders structured data as a JSON-LD script tag (the approach in
 * node_modules/next/dist/docs/app/guides/json-ld.md). "<" is escaped so no
 * string in the data can close the tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
