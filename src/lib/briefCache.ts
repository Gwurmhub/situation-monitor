/**
 * Tiny in-memory cache for /api/country-brief results.
 *
 * Scope: process-local. Good enough for a single-instance Next.js dev + prod
 * deployment where repeated dossier opens within 24h should not re-hit the
 * LLM provider. When we move to multi-instance, swap this for Redis/KV — the
 * interface is deliberately narrow.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function yyyymmdd(d: Date = new Date()): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

/**
 * Build a stable cache key that rotates daily. The date component means a
 * drafted brief naturally ages out once a calendar day passes, regardless of
 * TTL, so readers don't see yesterday's framing against today's news cycle.
 */
export function briefCacheKey(country: string, section: string, date: Date = new Date()): string {
  return `${country.toLowerCase()}:${section}:${yyyymmdd(date)}`;
}

export function getCachedBrief<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCachedBrief<T>(key: string, value: T, ttlMs: number = DEFAULT_TTL_MS): void {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateBriefCache(prefix?: string): void {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix.toLowerCase())) store.delete(key);
  }
}

/**
 * Turn a country name into a slug usable as a filename, e.g.
 * `"Iran"` -> `"iran"`, `"Saudi Arabia"` -> `"saudi-arabia"`.
 */
export function countrySlug(country: string): string {
  return country
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
