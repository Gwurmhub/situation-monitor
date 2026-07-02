"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Plus, Trash2, RotateCcw, Save } from "lucide-react";
import {
  loadSourcesConfig,
  saveSourcesConfig,
  defaultSourcesConfig,
} from "@/lib/sourcesConfig";
import { DEFAULT_X_HANDLES, DEFAULT_TRUSTED_DOMAINS } from "@/lib/sources";
import { loadSettings } from "@/components/UI/SettingsPanel";

type Tab = "news" | "x" | "about";

export default function SourcesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#0a0b10]" />}>
      <SourcesPageInner />
    </Suspense>
  );
}

function SourcesPageInner() {
  const searchParams = useSearchParams();
  const highlight = searchParams.get("highlight")?.toLowerCase() || null;

  const [tab, setTab] = useState<Tab>("news");
  const [domains, setDomains] = useState<string[]>([]);
  const [handles, setHandles] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [newHandle, setNewHandle] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [xTokenConfigured, setXTokenConfigured] = useState<boolean | null>(null);
  const [adminMode, setAdminMode] = useState(false);

  useEffect(() => {
    const c = loadSourcesConfig();
    setDomains([...c.domains]);
    setHandles([...c.xHandles]);
    setAdminMode(loadSettings().adminMode);
  }, []);

  // Reader view can't land on the hidden X tab; bounce to News if it tries to.
  useEffect(() => {
    if (!adminMode && tab === "x") setTab("news");
  }, [adminMode, tab]);

  useEffect(() => {
    if (highlight) setTab("news");
  }, [highlight]);

  // Ping the X endpoint to see whether the bearer token is configured server-side
  useEffect(() => {
    let alive = true;
    fetch("/api/x-posts?accounts=status_check_only")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d.tokenConfigured === false || d.error?.toLowerCase?.().includes("token")) {
          setXTokenConfigured(false);
        } else {
          setXTokenConfigured(true);
        }
      })
      .catch(() => alive && setXTokenConfigured(null));
    return () => { alive = false; };
  }, []);

  const addDomain = () => {
    const v = newDomain.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
    if (!v || domains.includes(v)) return;
    setDomains((prev) => [...prev, v]);
    setNewDomain("");
  };

  const removeDomain = (d: string) => {
    setDomains((prev) => prev.filter((x) => x !== d));
  };

  const addHandle = () => {
    const v = newHandle.replace(/^@/, "").trim();
    if (!v) return;
    if (handles.some((h) => h.toLowerCase() === v.toLowerCase())) return;
    setHandles((prev) => [...prev, v]);
    setNewHandle("");
  };

  const removeHandle = (h: string) => {
    setHandles((prev) => prev.filter((x) => x !== h));
  };

  const reset = () => {
    const d = defaultSourcesConfig();
    setDomains([...d.domains]);
    setHandles([...d.xHandles]);
  };

  const persist = () => {
    const current = loadSourcesConfig();
    saveSourcesConfig({
      ...current,
      domains,
      xHandles: handles,
    });
    setSavedAt(Date.now());
    setTimeout(() => setSavedAt(null), 2500);
  };

  const handleCount = handles.length;
  const domainCount = domains.length;

  return (
    <div className="min-h-screen w-full bg-[#0a0b10] text-zinc-200">
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Back to map</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 border border-white/10 hover:border-white/20 transition-colors"
              title="Reset to defaults"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={persist}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/20 text-white transition-colors"
            >
              <Save size={13} />
              <span>{savedAt ? "Saved" : "Save"}</span>
            </button>
          </div>
        </div>

        <div className="mb-8">
          <h1
            className="text-2xl font-semibold text-white tracking-tight"
            style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
          >
            Sources
          </h1>
          <p className="text-sm text-zinc-500 mt-1 leading-relaxed max-w-2xl">
            Curate the news domains and OSINT X accounts that feed every country panel.
            Changes are stored locally in your browser and take effect on next refresh.
          </p>
        </div>

        {/* Tab row */}
        <div className="flex gap-1 border-b border-white/[0.06] mb-6">
          <TabBtn active={tab === "news"} onClick={() => setTab("news")}>
            News domains <span className="ml-1.5 text-[11px] text-zinc-500">({domainCount})</span>
          </TabBtn>
          {adminMode && (
            <TabBtn active={tab === "x"} onClick={() => setTab("x")}>
              X / OSINT accounts <span className="ml-1.5 text-[11px] text-zinc-500">({handleCount})</span>
            </TabBtn>
          )}
          <TabBtn active={tab === "about"} onClick={() => setTab("about")}>
            How this works
          </TabBtn>
        </div>

        {tab === "news" && (
          <div>
            <p className="text-xs text-zinc-500 leading-relaxed mb-4 max-w-2xl">
              GDELT articles are kept only if their URL hostname matches one of these entries.
              Use bare hostnames (<code className="text-zinc-300">reuters.com</code>, not{" "}
              <code className="text-zinc-300">https://reuters.com/path</code>). We recommend keeping
              this list to the 10 highest-quality outlets you trust.
            </p>

            <div className="flex gap-2 mb-5">
              <input
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addDomain()}
                placeholder="e.g. apnews.com"
                className="flex-1 rounded-lg bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20"
              />
              <button
                type="button"
                onClick={addDomain}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-100 text-sm transition-colors"
              >
                <Plus size={15} />
                <span>Add</span>
              </button>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {domains.map((d) => {
                const isHighlighted = highlight && (d === highlight || highlight.endsWith(`.${d}`) || d.endsWith(`.${highlight}`));
                return (
                  <li
                    key={d}
                    className={`flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 border transition-all ${
                      isHighlighted
                        ? "bg-amber-500/10 border-amber-500/40 shadow-[0_0_0_1px_rgba(245,158,11,0.25)]"
                        : "bg-white/[0.03] border-white/[0.05]"
                    }`}
                  >
                    <span className="text-sm text-zinc-200 font-mono truncate">{d}</span>
                    <button
                      type="button"
                      onClick={() => removeDomain(d)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors shrink-0"
                      aria-label={`Remove ${d}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>

            <details className="mt-6 text-xs text-zinc-500">
              <summary className="cursor-pointer hover:text-zinc-300 transition-colors">
                Default list ({DEFAULT_TRUSTED_DOMAINS.length})
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEFAULT_TRUSTED_DOMAINS.map((d) => (
                  <span key={d} className="font-mono text-[11px] px-2 py-1 rounded bg-white/[0.03] text-zinc-400">
                    {d}
                  </span>
                ))}
              </div>
            </details>
          </div>
        )}

        {tab === "x" && (
          <div>
            {xTokenConfigured === false && (
              <div className="mb-5 p-4 rounded-lg border border-amber-500/30 bg-amber-500/[0.08] text-[13px] leading-relaxed text-amber-100/90">
                <div className="font-semibold text-amber-200 mb-1">X bearer token not configured</div>
                <p className="text-amber-100/80">
                  The X feed returns nothing until you add an <code className="text-amber-100">X_BEARER_TOKEN</code> to <code className="text-amber-100">.env.local</code> and restart the dev server.
                  X&apos;s free tier has heavy rate limits, so posts may still be sparse even once the token is set.
                </p>
              </div>
            )}

            <p className="text-xs text-zinc-500 leading-relaxed mb-4 max-w-2xl">
              OSINT accounts whose recent posts are fetched via X&apos;s recent search (<code className="text-zinc-300">from:</code> query).
              Keep this tight — we recommend 5 accounts.
            </p>

            <div className="flex gap-2 mb-5">
              <input
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addHandle()}
                placeholder="@username or username"
                className="flex-1 rounded-lg bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-white/20"
              />
              <button
                type="button"
                onClick={addHandle}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-100 text-sm transition-colors"
              >
                <Plus size={15} />
                <span>Add</span>
              </button>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {handles.map((h) => (
                <li
                  key={h}
                  className="flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 bg-white/[0.03] border border-white/[0.05]"
                >
                  <span className="text-sm text-zinc-200">
                    <span className="text-zinc-500">@</span>
                    {h}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeHandle(h)}
                    className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors shrink-0"
                    aria-label={`Remove @${h}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>

            <details className="mt-6 text-xs text-zinc-500">
              <summary className="cursor-pointer hover:text-zinc-300 transition-colors">
                Default list ({DEFAULT_X_HANDLES.length})
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {DEFAULT_X_HANDLES.map((h) => (
                  <span key={h} className="font-mono text-[11px] px-2 py-1 rounded bg-white/[0.03] text-zinc-400">
                    @{h}
                  </span>
                ))}
              </div>
            </details>
          </div>
        )}

        {tab === "about" && (
          <div className="text-sm text-zinc-400 leading-relaxed space-y-4 max-w-2xl">
            <section>
              <h3 className="text-white text-sm font-semibold mb-1.5">Where news comes from</h3>
              <p>
                News is fetched from the GDELT 2.0 Article List API (no API key required).
                We deduplicate by URL and keep only articles whose hostname matches one of your
                configured domains. Results are capped at 10 per country request.
              </p>
            </section>
            <section>
              <h3 className="text-white text-sm font-semibold mb-1.5">Where X posts come from</h3>
              <p>
                The X tab uses X&apos;s recent-search endpoint with a <code className="text-zinc-300">from:</code>{" "}
                query joining your configured accounts. This requires a bearer token set as{" "}
                <code className="text-zinc-300">X_BEARER_TOKEN</code> in <code className="text-zinc-300">.env.local</code>.
                The free tier is heavily rate-limited; a demo will often see an empty tab until the rate-limit window resets.
              </p>
            </section>
            <section>
              <h3 className="text-white text-sm font-semibold mb-1.5">Where settings live</h3>
              <p>
                Changes are persisted to your browser&apos;s localStorage (<code className="text-zinc-300">sitmon-sources-config</code>).
                They never leave your machine.
              </p>
            </section>
          </div>
        )}

        {savedAt && (
          <div className="fixed bottom-6 right-6 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-200 text-sm animate-fade-in">
            Saved
          </div>
        )}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
        active
          ? "text-white border-white/60"
          : "text-zinc-500 border-transparent hover:text-zinc-300"
      }`}
    >
      {children}
    </button>
  );
}
