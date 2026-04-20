"use client";

import dynamic from "next/dynamic";

const WorldMap = dynamic(() => import("@/components/Map/WorldMap"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center" style={{ backgroundColor: "#e7ecf1" }}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-zinc-400 border-t-zinc-800 rounded-full animate-spin" />
        <span className="text-sm text-zinc-600 font-medium tracking-wide">
          Loading Situation Monitor
        </span>
      </div>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="h-screen w-screen overflow-hidden">
      <WorldMap />
    </main>
  );
}
