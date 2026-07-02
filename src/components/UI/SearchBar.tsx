"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { PLACES, searchPlaces, type Place } from "@/data/places";
import { COUNTRY_BBOXES } from "@/lib/mapStyle";

interface SearchBarProps {
  onFlyTo: (center: [number, number], zoom: number) => void;
}

/**
 * A search entry for the dropdown — unified shape across countries and curated places.
 */
interface SearchHit {
  name: string;
  category: Place["category"] | "country";
  center: [number, number];
  zoom: number;
}

const COUNTRY_HITS: SearchHit[] = Object.entries(COUNTRY_BBOXES).map(([name, bbox]) => {
  const cx = (bbox[0][0] + bbox[1][0]) / 2;
  const cy = (bbox[0][1] + bbox[1][1]) / 2;
  // Rough zoom-from-bbox heuristic: the smaller the span, the higher the zoom.
  const lngSpan = Math.abs(bbox[1][0] - bbox[0][0]);
  const latSpan = Math.abs(bbox[1][1] - bbox[0][1]);
  const span = Math.max(lngSpan, latSpan);
  const zoom = span > 20 ? 4 : span > 10 ? 5 : span > 5 ? 6 : 7;
  return { name, category: "country", center: [cx, cy], zoom };
});

/** Search bar rendered in the AppTopBar. Collapsed icon by default; expands on focus. */
export function SearchBar({ onFlyTo }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Focus the input when the user presses "/" anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        setExpanded(true);
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Collapse when the user clicks outside and the field is empty.
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        if (query.length === 0) setExpanded(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [query]);

  const hits = useMemo<SearchHit[]>(() => {
    if (query.trim().length === 0) return [];
    const lower = query.trim().toLowerCase();

    // Country matches first (typically what the user wants when typing "Iran").
    const countryMatches: SearchHit[] = COUNTRY_HITS.filter((c) =>
      c.name.toLowerCase().includes(lower),
    ).sort((a, b) => {
      const la = a.name.toLowerCase();
      const lb = b.name.toLowerCase();
      const sa = la.startsWith(lower) ? 0 : 1;
      const sb = lb.startsWith(lower) ? 0 : 1;
      return sa - sb;
    });

    const placeMatches: SearchHit[] = searchPlaces(query, 10).map((p) => ({
      name: p.name,
      category: p.category,
      center: p.center,
      zoom: p.zoom,
    }));

    // De-duplicate by name while preserving order.
    const seen = new Set<string>();
    const merged: SearchHit[] = [];
    for (const h of [...countryMatches, ...placeMatches]) {
      const key = h.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(h);
    }
    return merged.slice(0, 8);
  }, [query]);

  const commit = (h: SearchHit) => {
    onFlyTo(h.center, h.zoom);
    setQuery("");
    setExpanded(false);
    inputRef.current?.blur();
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center self-center"
      style={{ paddingLeft: 8, paddingRight: 8 }}
    >
      <div
        className="flex items-center overflow-hidden transition-all duration-150 border bg-black/25"
        style={{
          width: expanded ? 280 : 34,
          height: 28,
          borderColor: expanded ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.10)",
          borderRadius: 2,
        }}
      >
        <button
          type="button"
          onClick={() => {
            setExpanded(true);
            inputRef.current?.focus();
          }}
          className="shrink-0 w-8 h-full inline-flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          title="Search (press /)"
          aria-label="Search"
        >
          <Search size={13} strokeWidth={2.25} />
        </button>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setExpanded(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIdx((i) => Math.min(i + 1, hits.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIdx((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter" && hits[activeIdx]) {
              e.preventDefault();
              commit(hits[activeIdx]);
            } else if (e.key === "Escape") {
              if (query.length === 0) {
                setExpanded(false);
                inputRef.current?.blur();
              } else {
                setQuery("");
              }
            }
          }}
          placeholder="Search country or place…"
          className="flex-1 h-full bg-transparent text-[12px] text-zinc-100 placeholder-zinc-500 outline-none"
          style={{ width: expanded ? "100%" : 0 }}
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="shrink-0 w-7 h-full inline-flex items-center justify-center text-zinc-500 hover:text-white"
            aria-label="Clear search"
          >
            <X size={12} strokeWidth={2.25} />
          </button>
        )}
      </div>

      {expanded && hits.length > 0 && (
        <div
          className="absolute left-2 top-10 w-[280px] glass-panel py-1 z-[60] animate-fade-in"
          role="listbox"
        >
          {hits.map((h, idx) => (
            <button
              key={`${h.category}-${h.name}`}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                commit(h);
              }}
              className={`w-full flex items-baseline gap-2 px-3 py-1.5 text-left transition-colors ${
                activeIdx === idx ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
              }`}
              role="option"
              aria-selected={activeIdx === idx}
            >
              <span className="text-[12.5px] text-zinc-100 truncate flex-1">{h.name}</span>
              <span className="text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 shrink-0">
                {h.category}
              </span>
            </button>
          ))}
        </div>
      )}

      {expanded && query.trim().length > 0 && hits.length === 0 && (
        <div className="absolute left-2 top-10 w-[280px] glass-panel px-3 py-2 z-[60] animate-fade-in text-[11px] text-zinc-500 italic">
          No matches for &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}

export { PLACES };
