"use client";

import type { ReactNode } from "react";

interface DossierSectionProps {
  /** Plain-language heading, e.g. "At a glance", "What's happening now". */
  title: string;
  /** Optional kicker rendered above the title as a smaller eyebrow label. */
  eyebrow?: string;
  /** Optional short subtitle / explanatory line rendered under the title. */
  subtitle?: string;
  /**
   * When true, displays a `DRAFT · ANALYST PENDING` chip in the header. Used
   * for sections that will be backed by an LLM draft in Phase D.
   */
  pending?: boolean;
  /** Footer slot — typically aggregated source citations. */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Generic section primitive used throughout the Country Dossier. Keeps the
 * section chrome consistent and centralizes the look of the pending chip.
 */
export function DossierSection({
  title,
  eyebrow,
  subtitle,
  pending,
  footer,
  children,
}: DossierSectionProps) {
  return (
    <section className="px-6 py-5 border-b border-white/[0.05] last:border-b-0">
      <header className="mb-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 mb-1">
              {eyebrow}
            </div>
          )}
          <h3
            className="text-[15px] font-semibold text-white tracking-tight"
            style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
          >
            {title}
          </h3>
          {subtitle && (
            <div className="text-[12px] text-zinc-500 mt-0.5 leading-snug">
              {subtitle}
            </div>
          )}
        </div>
        {pending && <PendingChip />}
      </header>
      <div>{children}</div>
      {footer && (
        <div className="mt-4 pt-3 border-t border-white/[0.04] text-[11px] text-zinc-500 leading-relaxed">
          {footer}
        </div>
      )}
    </section>
  );
}

export function PendingChip() {
  return (
    <span
      className="shrink-0 inline-flex items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.14em] uppercase px-2 py-1 rounded border"
      style={{
        color: "#fbbf24",
        borderColor: "rgba(251,191,36,0.35)",
        backgroundColor: "rgba(251,191,36,0.06)",
      }}
      title="This section will be filled in by the LLM draft pipeline when it lands (Phase D)."
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#fbbf24" }} />
      Draft · Analyst pending
    </span>
  );
}
