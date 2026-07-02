"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  glossaryMatchStrings,
  getGlossaryEntry,
} from "@/data/regions/middle-east/glossary";

const POPUP_WIDTH = 256; // matches w-64
const POPUP_HEIGHT_ESTIMATE = 96; // generous so we flip a touch early
const VIEWPORT_MARGIN = 12;

/**
 * Crusader-Kings-style hover/focus popover. Wraps a glossary term in
 * an inline element that:
 *   - looks like normal body text with a subtle dotted underline
 *   - on hover or keyboard focus, fades in a small popover with the title +
 *     one-line gloss
 *   - is keyboard accessible (Tab to focus, Esc to dismiss)
 *   - flips its anchor (right/up) when the term sits near a viewport edge,
 *     so the tooltip never spills off-screen inside narrow right-docked panels
 */
export function Term({ term, children }: { term: string; children?: React.ReactNode }) {
  const entry = getGlossaryEntry(term);
  const [open, setOpen] = useState(false);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const popId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // When the popup opens, measure its trigger and decide whether the tooltip
  // would overflow either viewport edge. Flip horizontally first (the dossier
  // is right-docked, so this is the dominant case), then vertically.
  useLayoutEffect(() => {
    if (!open || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    setFlipX(rect.left + POPUP_WIDTH + VIEWPORT_MARGIN > window.innerWidth);
    setFlipY(
      rect.bottom + POPUP_HEIGHT_ESTIMATE + VIEWPORT_MARGIN > window.innerHeight,
    );
  }, [open]);

  if (!entry) return <>{children ?? term}</>;

  const popoverClass = [
    "absolute z-40 w-64 p-2.5 rounded-md border border-white/10 bg-zinc-950/95 backdrop-blur-sm shadow-xl text-[11px] leading-snug text-zinc-200",
    flipX ? "right-0" : "left-0",
    flipY ? "bottom-full mb-1.5" : "top-full mt-1.5",
  ].join(" ");

  return (
    <span
      ref={wrapRef}
      className="relative inline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span
        tabIndex={0}
        role="button"
        aria-describedby={open ? popId : undefined}
        className="text-zinc-100 underline decoration-dotted decoration-zinc-500 underline-offset-[3px] cursor-help focus:outline-none focus:decoration-amber-400 focus:text-amber-200"
      >
        {children ?? term}
      </span>
      {open && (
        <span id={popId} role="tooltip" className={popoverClass}>
          <span className="block font-semibold text-zinc-100 mb-0.5">
            {entry.title}
          </span>
          <span className="block text-zinc-400">{entry.gloss}</span>
        </span>
      )}
    </span>
  );
}

/**
 * Walks a plain string and replaces glossary terms with `<Term>` elements.
 * Returns a `React.ReactNode` array safe to render. The matcher is greedy
 * by length, so multi-word terms ("Quds Force") beat single-word ones.
 *
 * Notes:
 *   - Case-sensitive on purpose: most acronyms are already capitalized in
 *     reporting, and we don't want to double-decorate words like "us" or "is".
 *   - Word-boundary aware so "Hamas" in "Hamasayya" wouldn't match (we still
 *     match adjacent punctuation like commas).
 */
export function glossText(input: string | null | undefined): React.ReactNode {
  if (!input) return input ?? "";
  const terms = glossaryMatchStrings();
  if (terms.length === 0) return input;

  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$1"));
  const pattern = new RegExp(
    String.raw`(^|[^A-Za-z0-9_-])(${escaped.join("|")})(?![A-Za-z0-9_-])`,
  );

  const out: React.ReactNode[] = [];
  let rest = input;
  let key = 0;
  // Cap iterations defensively in case of regex weirdness.
  for (let i = 0; i < 200 && rest.length > 0; i++) {
    const m = rest.match(pattern);
    if (!m || m.index === undefined) {
      out.push(rest);
      break;
    }
    const matchStart = m.index + m[1].length;
    const before = rest.slice(0, matchStart);
    if (before) out.push(before);
    out.push(<Term key={`gl-${key++}`} term={m[2]} />);
    rest = rest.slice(matchStart + m[2].length);
  }
  return out;
}
