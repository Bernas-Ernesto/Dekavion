import "server-only";

/**
 * A small fixed-window rate limiter, kept in memory.
 *
 * It slows down a single visitor or bot hammering the contact form. On
 * serverless hosting each instance keeps its own counts, so treat it as a first
 * line of defence; for a hard limit across instances, swap in a shared store
 * such as Upstash Ratelimit (see SECURITY.md).
 */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, { limit, windowMs }: { limit: number; windowMs: number }) {
  const now = Date.now();

  // Drop expired entries so the map cannot grow without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }

  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  entry.count += 1;
  return { ok: entry.count <= limit };
}
