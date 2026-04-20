import { DEFAULT_TRUSTED_DOMAINS, DEFAULT_X_HANDLES } from "@/lib/sources";

export const SOURCES_STORAGE_KEY = "sitmon-sources-config";

export interface SourcesConfig {
  domains: string[];
  xHandles: string[];
}

export function defaultSourcesConfig(): SourcesConfig {
  return {
    domains: [...DEFAULT_TRUSTED_DOMAINS],
    xHandles: [...DEFAULT_X_HANDLES],
  };
}

export function loadSourcesConfig(): SourcesConfig {
  if (typeof window === "undefined") return defaultSourcesConfig();
  try {
    const raw = localStorage.getItem(SOURCES_STORAGE_KEY);
    if (!raw) return defaultSourcesConfig();
    const p = JSON.parse(raw) as Partial<SourcesConfig>;
    const base = defaultSourcesConfig();
    return {
      domains: Array.isArray(p.domains) && p.domains.length ? p.domains.map((d) => String(d).trim().toLowerCase()) : base.domains,
      xHandles: Array.isArray(p.xHandles) && p.xHandles.length
        ? p.xHandles.map((h) => String(h).replace(/^@/, "").trim())
        : base.xHandles,
    };
  } catch {
    return defaultSourcesConfig();
  }
}

export function saveSourcesConfig(c: SourcesConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    SOURCES_STORAGE_KEY,
    JSON.stringify({
      domains: c.domains.map((d) => d.trim().toLowerCase()).filter(Boolean),
      xHandles: c.xHandles.map((h) => h.replace(/^@/, "").trim()).filter(Boolean),
    }),
  );
}
