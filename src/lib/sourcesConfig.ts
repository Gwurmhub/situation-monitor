import {
  DEFAULT_TRUSTED_DOMAINS,
  DEFAULT_X_HANDLES,
  DEFAULT_DOMAINS_VERSION,
} from "@/lib/sources";

export const SOURCES_STORAGE_KEY = "sitmon-sources-config";

export interface SourcesConfig {
  domains: string[];
  xHandles: string[];
  primaryOnly: boolean;
  /** Monotonic version tag — used to trigger one-shot migrations when DEFAULT_TRUSTED_DOMAINS changes. */
  defaultsVersion?: number;
}

export function defaultSourcesConfig(): SourcesConfig {
  return {
    domains: [...DEFAULT_TRUSTED_DOMAINS],
    xHandles: [...DEFAULT_X_HANDLES],
    primaryOnly: true,
    defaultsVersion: DEFAULT_DOMAINS_VERSION,
  };
}

export function loadSourcesConfig(): SourcesConfig {
  if (typeof window === "undefined") return defaultSourcesConfig();
  try {
    const raw = localStorage.getItem(SOURCES_STORAGE_KEY);
    if (!raw) return defaultSourcesConfig();

    const parsed = JSON.parse(raw) as Partial<SourcesConfig>;
    const base = defaultSourcesConfig();

    // Migration: if a stored config predates the current default set, replace the
    // domains wholesale so users who took defaults last time pick up the new ones.
    // Users who customised their list can opt out by having any defaultsVersion >= current.
    const storedVersion = typeof parsed.defaultsVersion === "number" ? parsed.defaultsVersion : 0;
    const needsMigration = storedVersion < DEFAULT_DOMAINS_VERSION;

    const domains = Array.isArray(parsed.domains) && parsed.domains.length && !needsMigration
      ? parsed.domains.map((d) => String(d).trim().toLowerCase())
      : base.domains;

    const xHandles = Array.isArray(parsed.xHandles) && parsed.xHandles.length
      ? parsed.xHandles.map((h) => String(h).replace(/^@/, "").trim())
      : base.xHandles;

    const migrated: SourcesConfig = {
      domains,
      xHandles,
      primaryOnly: typeof parsed.primaryOnly === "boolean" ? parsed.primaryOnly : base.primaryOnly,
      defaultsVersion: DEFAULT_DOMAINS_VERSION,
    };

    if (needsMigration) {
      try {
        localStorage.setItem(SOURCES_STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        /* ignore quota / private-mode errors — migration will retry next load */
      }
    }

    return migrated;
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
      primaryOnly: c.primaryOnly,
      defaultsVersion: DEFAULT_DOMAINS_VERSION,
    }),
  );
}
