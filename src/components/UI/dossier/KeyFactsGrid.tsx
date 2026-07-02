"use client";

import { useMemo } from "react";
import type { CountryProfile, ProfileCitation, ProfileField } from "@/data/regions/middle-east/profiles";

interface KeyFactsGridProps {
  profile: CountryProfile;
}

/**
 * Anchor-fact grid rendered in Section 2 of the Country Dossier. Each fact
 * carries a superscript citation number that links out to the source
 * document, so a reader can audit any number on screen in one click.
 *
 * Six facts, 3 columns on wide, 2 on medium, 1 on narrow — this gives the
 * plan's "3×3 grid" shape at desktop without visually collapsing on phones.
 */
export function KeyFactsGrid({ profile }: KeyFactsGridProps) {
  const byField = useMemo(() => {
    const map = new Map<ProfileField, { label: string; url: string; index: number }[]>();
    profile.citations.forEach((c, i) => {
      const arr = map.get(c.field) ?? [];
      arr.push({ label: c.label, url: c.url, index: i + 1 });
      map.set(c.field, arr);
    });
    return map;
  }, [profile.citations]);

  const cells: {
    field: ProfileField;
    label: string;
    value: React.ReactNode;
  }[] = [
    {
      field: "capital",
      label: "Capital",
      value: profile.capital,
    },
    {
      field: "headOfState",
      label: "Head of state",
      value: (
        <>
          <span className="block truncate">{profile.headOfState.name}</span>
          <span className="block text-[11px] text-zinc-500 truncate">
            {profile.headOfState.title}
          </span>
        </>
      ),
    },
    {
      field: "populationMillions",
      label: "Population",
      value: (
        <>
          <span className="tabular-nums">{profile.populationMillions.toFixed(1)}</span>
          <span className="text-zinc-500"> million</span>
        </>
      ),
    },
    {
      field: "gdpUsdBillions",
      label: "GDP (nominal)",
      value: (
        <>
          <span className="tabular-nums">${formatBillions(profile.gdpUsdBillions)}</span>
          <span className="text-zinc-500"> B USD</span>
        </>
      ),
    },
    {
      field: "defenseSpendUsdBillions",
      label: "Defense spend",
      value: (
        <>
          <span className="tabular-nums">${formatBillions(profile.defenseSpendUsdBillions)}</span>
          <span className="text-zinc-500"> B USD</span>
        </>
      ),
    },
    {
      field: "alliances",
      label: "Alliances",
      value: (
        <span className="text-[12.5px] leading-snug">
          {profile.alliances.join(" · ")}
        </span>
      ),
    },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {cells.map((cell) => (
          <FactCell
            key={cell.field}
            label={cell.label}
            value={cell.value}
            citations={byField.get(cell.field) ?? []}
          />
        ))}
      </div>

      {profile.postureNotes && profile.postureNotes.length > 0 && (
        <div className="mt-4 p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 mb-2">
            Posture notes
          </div>
          <ul className="space-y-1.5">
            {profile.postureNotes.map((note, i) => (
              <li
                key={i}
                className="text-[12px] text-zinc-300 leading-snug pl-3 relative"
              >
                <span
                  className="absolute left-0 top-[9px] w-1 h-1 rounded-full bg-zinc-500"
                  aria-hidden
                />
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function FactCell({
  label,
  value,
  citations,
}: {
  label: string;
  value: React.ReactNode;
  citations: Array<Pick<ProfileCitation, "label" | "url"> & { index: number }>;
}) {
  return (
    <div className="p-3 rounded-lg border border-white/[0.06] bg-white/[0.02]">
      <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </div>
      <div className="mt-1 text-[13px] text-zinc-100 font-medium min-w-0">
        {value}
        {citations.map((c) => (
          <a
            key={c.index}
            href={c.url}
            target="_blank"
            rel="noopener noreferrer"
            title={c.label}
            className="ml-1 align-super text-[9px] font-semibold tabular-nums text-amber-300/80 hover:text-amber-200"
          >
            [{c.index}]
          </a>
        ))}
      </div>
    </div>
  );
}

function formatBillions(n: number): string {
  if (n >= 100) return n.toFixed(0);
  if (n >= 10) return n.toFixed(1);
  return n.toFixed(2);
}
