"use client";

import { LayerVisibility, ActiveView } from "@/lib/types";
import {
  Shield,
  Crosshair,
  Building2,
  Anchor,
  Plane,
  Newspaper,
  Rocket,
} from "lucide-react";
import { ReactNode } from "react";

interface LayerMenuProps {
  layers: LayerVisibility;
  onToggle: (key: keyof LayerVisibility) => void;
  activeView: ActiveView;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  icon: ReactNode;
  active: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, icon, active, onToggle }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <span className={`transition-colors duration-200 ${active ? "text-white" : "text-zinc-500"}`}>
          {icon}
        </span>
        <span className={`text-sm font-medium transition-colors duration-200 ${active ? "text-zinc-200" : "text-zinc-500"}`}>
          {label}
        </span>
      </div>
      <button
        onClick={onToggle}
        className={`toggle-switch ${active ? "active" : ""}`}
        role="switch"
        aria-checked={active}
      />
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mt-4 mb-1 first:mt-0">
      {children}
    </div>
  );
}

export function LayerMenu({ layers, onToggle, activeView }: LayerMenuProps) {
  return (
    <div className="fixed top-16 right-5 z-40 w-64 glass-panel p-4 animate-fade-in">
      <SectionLabel>Situation</SectionLabel>
      <ToggleRow
        label="Areas of Control"
        icon={<Shield size={16} />}
        active={layers.controlZones}
        onToggle={() => onToggle("controlZones")}
      />
      <ToggleRow
        label="Conflict Events"
        icon={<Crosshair size={16} />}
        active={layers.conflictEvents}
        onToggle={() => onToggle("conflictEvents")}
      />

      <SectionLabel>Military</SectionLabel>
      <ToggleRow
        label="Installations"
        icon={<Building2 size={16} />}
        active={layers.militarySites}
        onToggle={() => onToggle("militarySites")}
      />
      <ToggleRow
        label="Naval Positions"
        icon={<Anchor size={16} />}
        active={layers.navalPositions}
        onToggle={() => onToggle("navalPositions")}
      />
      {activeView === "country" && (
        <ToggleRow
          label="Rocket Attacks"
          icon={<Rocket size={16} />}
          active={layers.rocketAttacks}
          onToggle={() => onToggle("rocketAttacks")}
        />
      )}

      <SectionLabel>Live Feeds</SectionLabel>
      <ToggleRow
        label="Flight Paths"
        icon={<Plane size={16} />}
        active={layers.flightPaths}
        onToggle={() => onToggle("flightPaths")}
      />
      <ToggleRow
        label="News"
        icon={<Newspaper size={16} />}
        active={layers.news}
        onToggle={() => onToggle("news")}
      />
    </div>
  );
}
