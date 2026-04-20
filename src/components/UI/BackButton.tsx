"use client";

import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  onClick: () => void;
  countryName: string | null;
}

const COUNTRY_CODES: Record<string, string> = {
  Iran: "ir",
  Syria: "sy",
  Iraq: "iq",
  Yemen: "ye",
  Lebanon: "lb",
  Israel: "il",
};

export function BackButton({ onClick, countryName }: BackButtonProps) {
  const code = countryName ? COUNTRY_CODES[countryName] : null;

  return (
    <button
      onClick={onClick}
      className="fixed top-5 left-5 z-50 flex items-center gap-2.5 px-4 py-2.5 glass-panel-sm
        text-zinc-300 hover:text-white transition-all duration-300
        hover:border-white/15 hover:shadow-lg hover:shadow-black/20 active:scale-95 animate-fade-in select-none"
    >
      <ArrowLeft size={18} strokeWidth={2} />
      {code && (
        <img
          src={`https://flagcdn.com/20x15/${code}.png`}
          alt={countryName || ""}
          className="w-5 h-[15px] rounded-[2px] object-cover"
          loading="lazy"
        />
      )}
      <span className="text-sm font-medium">
        {countryName || "Back"}
      </span>
    </button>
  );
}
