# Middle East Situational Monitor

An interactive, analyst-oriented situational monitor for the Middle East. Built on a modern-atlas cartographic base, it layers control zones, military sites, rocket arcs, naval positions, open-source news, OSINT X feeds, a per-country Indicators & Warnings matrix, and detailed faction dossiers with citations.

It is designed to look like something an intelligence analyst would actually use on a laptop — tight cartography, light cognitive load, and every claim traceable to a source.

## Quickstart

```bash
npm install
cp .env.example .env.local   # optional: add X_BEARER_TOKEN for OSINT feed
npm run dev                  # http://localhost:3000
# or
npm run demo                 # production build + server at http://127.0.0.1:3000 — use this when showing locally
```

## Environment

- `X_BEARER_TOKEN` (optional) — X (Twitter) API v2 bearer token. Without it, the OSINT tab shows an inline notice linking to the Sources page. With it, the app queries recent posts from your configured handles.

Everything else runs offline against static GeoJSON and the public GDELT news API (no key required).

## Features

- **Atlas map theme** — off-white canvas, soft pastel country fills, graticule, scale bar, compass rose, serif title block. Satellite alt-theme available.
- **Active countries** — Iran, Iraq, Syria, Lebanon, Yemen, Israel. Click to drill into province borders, cities, control zones, military sites, naval positions, rocket arcs, and conflict events.
- **Faction dossiers** — click any control zone for a detailed intel card (leadership, order of battle, funding, strategic objectives, footnote citations).
- **Indicators & Warnings** — per-country R/A/G matrix across five categories (mobilization, rhetoric, exercises, naval/air, cyber) with badge overlays on the world map.
- **News + OSINT feed** — GDELT-backed trusted-domain filter (max 10 sources) and X recent-search OSINT feed (max 5 accounts). All configurable at `/sources`.
- **Draw overlay** — annotate the map with freehand/polygon/point tools.

## Top-bar controls

| Button | Purpose |
|---|---|
| Sources (top-left) | Manage trusted news domains and OSINT X accounts. |
| I&W (top-left) | Open the Indicators & Warnings dashboard. |
| Settings (top-right) | Change map theme, toggle labels, borders, graticule. |
| Layers (top-right) | Toggle control zones, military sites, naval, rocket arcs, news feed. |
| Compass (top-right) | Click to reset north. |

## Architecture

- Next.js 16 App Router, React 19, TypeScript.
- MapLibre GL JS via `react-map-gl/maplibre`.
- TailwindCSS 4 for UI.
- Static GeoJSON under `public/` and `src/data/`; no DB.
- Server routes under `src/app/api/` wrap GDELT and X.

## Screenshot

_Add a screenshot at `public/screenshot.png` and reference it here once the map is themed to your taste._

## Roadmap

- Indicator history graphs, per-country trend lines.
- Analyst collaboration: shared notes and drawn annotations.
- Full Middle East expansion (Turkey, Saudi, Egypt, Jordan).
- Deploy target: Vercel; `npm run build` must stay clean.
