"use client";

import { Layers, X } from "lucide-react";

interface MenuButtonProps {
  isOpen: boolean;
  onClick: () => void;
  hasBadge: boolean;
}

export function MenuButton({ isOpen, onClick, hasBadge }: MenuButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 glass-panel-sm
        text-zinc-300 hover:text-white transition-all duration-300
        hover:border-white/15 hover:shadow-lg hover:shadow-black/20 active:scale-95 select-none"
      aria-label="Toggle layer menu"
    >
      {isOpen ? (
        <X size={18} strokeWidth={2} />
      ) : (
        <Layers size={18} strokeWidth={2} />
      )}
      <span className="text-sm font-medium">
        {isOpen ? "Close" : "Layers"}
      </span>
      {hasBadge && !isOpen && (
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-black" />
      )}
    </button>
  );
}
