"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Map, {
  Layer,
  MapRef,
  Source,
  MapMouseEvent,
} from "react-map-gl/maplibre";
import { ScaleControl } from "maplibre-gl";
import Link from "next/link";
import { Settings2 } from "lucide-react";
import {
  ATLAS_STYLE,
  SATELLITE_STYLE,
  ATLAS_ACTIVE_COUNTRIES,
  SATELLITE_ACTIVE_COUNTRIES,
  ATLAS_INACTIVE_COLOR,
  SATELLITE_INACTIVE_COLOR,
  COUNTRY_BBOXES,
  INITIAL_VIEW,
} from "@/lib/mapStyle";
import type { CountryColors } from "@/lib/mapStyle";
import { LayerVisibility, ActiveView } from "@/lib/types";
import { MenuButton } from "@/components/UI/MenuButton";
import { LayerMenu } from "@/components/UI/LayerMenu";
import { Legend } from "@/components/UI/Legend";
import { InfoCard } from "@/components/UI/InfoCard";
import { BackButton } from "@/components/UI/BackButton";
import { CountryDetailLayers } from "@/components/Map/CountryDetailLayers";
import { SubmitIntel } from "@/components/UI/SubmitIntel";
import { SettingsButton, SettingsPanel, loadSettings } from "@/components/UI/SettingsPanel";
import type { MapSettings } from "@/components/UI/SettingsPanel";
import { DrawToolbar } from "@/components/UI/DrawToolbar";
import { NewsFeed } from "@/components/UI/NewsFeed";
import { FactionDossier } from "@/components/UI/FactionDossier";
import { TitleCard } from "@/components/UI/TitleCard";
import { CompassRose } from "@/components/UI/CompassRose";
import { IWButton, IWPanel } from "@/components/UI/IWPanel";
import { matchFactionByZone } from "@/data/factionIntel";
import { COUNTRY_INDICATORS, STATUS_COLORS } from "@/data/indicators";
import type { FactionIntel } from "@/data/factionIntel";
import type { StyleSpecification } from "maplibre-gl";
import { FACTION_MAP_ICON_IDS } from "@/lib/factionMapIcons";
import { buildGraticule } from "@/lib/graticule";

const ACTIVE_NAMES = Object.keys(ATLAS_ACTIVE_COUNTRIES);

const COUNTRY_FLAGS: Record<string, string> = {
  Iran: "\u{1F1EE}\u{1F1F7}",
  Syria: "\u{1F1F8}\u{1F1FE}",
  Iraq: "\u{1F1EE}\u{1F1F6}",
  Yemen: "\u{1F1FE}\u{1F1EA}",
  Lebanon: "\u{1F1F1}\u{1F1E7}",
  Israel: "\u{1F1EE}\u{1F1F1}",
};

export default function WorldMap() {
  const mapRef = useRef<MapRef>(null);
  const scaleControlRef = useRef<ScaleControl | null>(null);
  const [countriesData, setCountriesData] = useState<Record<string, unknown> | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>("world");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [hoveredFeatureId, setHoveredFeatureId] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [iwOpen, setIwOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Record<string, unknown> | null>(null);
  const [mapSettings, setMapSettings] = useState<MapSettings>(loadSettings);
  const [drawMode, setDrawMode] = useState(false);
  const [factionDossier, setFactionDossier] = useState<FactionIntel | null>(null);
  const [layers, setLayers] = useState<LayerVisibility>({
    controlZones: true,
    conflictEvents: true,
    militarySites: true,
    navalPositions: true,
    flightPaths: false,
    news: false,
    rocketAttacks: true,
  });

  const graticuleData = useMemo(() => buildGraticule(10), []);

  const iwByCountry = useMemo(() => {
    const m = new globalThis.Map<string, string>();
    for (const row of COUNTRY_INDICATORS) m.set(row.country, row.overall);
    return m;
  }, []);

  /** Build a GeoJSON point layer of I&W badges — one per active country. */
  const iwBadges = useMemo<GeoJSON.FeatureCollection>(() => {
    const features: GeoJSON.Feature[] = [];
    for (const [name, bbox] of Object.entries(COUNTRY_BBOXES)) {
      const cx = (bbox[0][0] + bbox[1][0]) / 2;
      const cy = (bbox[0][1] + bbox[1][1]) / 2;
      const status = iwByCountry.get(name) ?? "green";
      features.push({
        type: "Feature",
        properties: { country: name, status, color: STATUS_COLORS[status as "green" | "amber" | "red"].fill },
        geometry: { type: "Point", coordinates: [cx, cy] },
      });
    }
    return { type: "FeatureCollection", features };
  }, [iwByCountry]);

  const handleCountryClick = useCallback(
    (e: MapMouseEvent) => {
      const features = e.features;
      if (!features?.length) return;

      const feature = features[0];
      const name = feature.properties?.NAME || feature.properties?.ADMIN;
      if (!name) return;

      if (ATLAS_ACTIVE_COUNTRIES[name] && COUNTRY_BBOXES[name]) {
        const bbox = COUNTRY_BBOXES[name];
        setSelectedCountry(name);
        setActiveView("country");
        setMenuOpen(false);
        setInfoOpen(false);

        mapRef.current?.fitBounds(bbox, {
          padding: 60,
          duration: 1500,
        });
      }
    },
    []
  );

  const handleBackToWorld = useCallback(() => {
    setActiveView("world");
    setSelectedCountry(null);
    setInfoOpen(false);
    setSelectedEntity(null);

    mapRef.current?.flyTo({
      center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
      zoom: INITIAL_VIEW.zoom,
      duration: 1500,
    });
  }, []);

  const handleMouseMove = useCallback((e: MapMouseEvent) => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    if (hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: "countries", id: hoveredFeatureId },
        { hover: false }
      );
    }

    if (e.features?.length) {
      const feature = e.features[0];
      const name = feature.properties?.NAME || feature.properties?.ADMIN;
      const id = feature.id as number;
      setHoveredCountry(name || null);
      setHoveredFeatureId(id);
      map.setFeatureState(
        { source: "countries", id },
        { hover: true }
      );
    } else {
      setHoveredCountry(null);
      setHoveredFeatureId(null);
    }
  }, [hoveredFeatureId]);

  const handleMouseLeave = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map && hoveredFeatureId !== null) {
      map.setFeatureState(
        { source: "countries", id: hoveredFeatureId },
        { hover: false }
      );
    }
    setHoveredCountry(null);
    setHoveredFeatureId(null);
  }, [hoveredFeatureId]);

  const toggleLayer = useCallback((key: keyof LayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const loadMapIcons = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    const icons = [
      "military", "airbase", "naval", "missile", "headquarters", "checkpoint", "carrier",
      "rocket-arrow", "anchor", "rocket", "barracks",
      ...FACTION_MAP_ICON_IDS,
    ];
    icons.forEach((name) => {
      if (map.hasImage(name)) return;
      const img = new Image(32, 32);
      img.onload = () => {
        if (!map.hasImage(name)) map.addImage(name, img);
      };
      img.onerror = () => {
        /* skip missing assets */
      };
      img.src = `/icons/factions/${name}.svg`;
    });

    // Add a cartographic scale bar once, bottom-left
    if (!scaleControlRef.current) {
      scaleControlRef.current = new ScaleControl({ maxWidth: 120, unit: "metric" });
      map.addControl(scaleControlRef.current, "bottom-left");
    }
  }, []);

  useEffect(() => {
    fetch("/countries.geojson")
      .then((res) => res.json())
      .then((data) => setCountriesData(data))
      .catch(console.error);
  }, []);

  const isAtlas = mapSettings.theme === "atlas";

  const currentStyle: StyleSpecification = isAtlas ? ATLAS_STYLE : SATELLITE_STYLE;
  const palette: CountryColors = isAtlas ? ATLAS_ACTIVE_COUNTRIES : SATELLITE_ACTIVE_COUNTRIES;
  const inactiveColor = isAtlas ? ATLAS_INACTIVE_COLOR : SATELLITE_INACTIVE_COLOR;

  /** Country-fill color expression — theme-aware. */
  const colorExpression: unknown = [
    "case",
    ...ACTIVE_NAMES.flatMap((name) => [
      ["==", ["get", "NAME"], name],
      palette[name].color,
    ]),
    inactiveColor,
  ];

  /** Country-label text color — dark ink on atlas, light on satellite. */
  const labelTextColor = isAtlas ? "#1f2937" : "#f8fafc";
  const labelHaloColor = isAtlas ? "#eef1f5" : "#000000";
  const inactiveLabelTextColor = isAtlas ? "#9ca3af" : "#6b7280";
  const borderColorActive = isAtlas ? "rgba(40,48,64,0.35)" : "rgba(255,255,255,0.25)";
  const borderColorInactive = isAtlas ? "rgba(40,48,64,0.08)" : "rgba(255,255,255,0.05)";

  /**
   * Country view: suppress the world country labels for everything EXCEPT the selected
   * country (so the name appears once, at one location). In world view, show all.
   */
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !map.isStyleLoaded()) return;
    try {
      if (activeView === "country" && selectedCountry) {
        map.setFilter("country-label", ["==", ["get", "NAME"], selectedCountry]);
        map.setFilter("iw-badge", ["==", true, false]);
        map.setFilter("iw-badge-glow", ["==", true, false]);
      } else {
        map.setFilter("country-label", null);
        map.setFilter("iw-badge", null);
        map.setFilter("iw-badge-glow", null);
      }
    } catch {
      /* layers not yet mounted */
    }
  }, [activeView, selectedCountry]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !map.isStyleLoaded()) return;
    try {
      const labelVis = mapSettings.showCountryNames ? "visible" : "none";
      map.setLayoutProperty("country-label", "visibility", labelVis);
      const borderVis = mapSettings.showBorders ? "visible" : "none";
      map.setLayoutProperty("country-border", "visibility", borderVis);
      const gratVis = mapSettings.showGraticule && activeView === "world" ? "visible" : "none";
      map.setLayoutProperty("graticule-line", "visibility", gratVis);
    } catch {
      /* layers may not be ready */
    }
  }, [mapSettings.showCountryNames, mapSettings.showBorders, mapSettings.showGraticule, activeView]);

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !map.isStyleLoaded()) return;
    try {
      if (mapSettings.showCountryFlags) {
        const flagCases: unknown[] = ACTIVE_NAMES.flatMap((name) => [
          ["==", ["get", "NAME"], name],
          COUNTRY_FLAGS[name] ? `${COUNTRY_FLAGS[name]} ${name}` : name,
        ]);
        map.setLayoutProperty("country-label", "text-field", [
          "case", ...flagCases, ["get", "NAME"],
        ]);
      } else {
        map.setLayoutProperty("country-label", "text-field", ["get", "NAME"]);
      }
    } catch { /* layer may not be ready */ }
  }, [mapSettings.showCountryFlags]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (iwOpen) {
          setIwOpen(false);
        } else if (factionDossier) {
          setFactionDossier(null);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (infoOpen) {
          setInfoOpen(false);
          setSelectedEntity(null);
        } else if (activeView === "country") {
          handleBackToWorld();
        }
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView, infoOpen, settingsOpen, iwOpen, factionDossier, handleBackToWorld]);

  const geojsonWithIds = countriesData
    ? ({
        type: "FeatureCollection" as const,
        features: (countriesData.features as Record<string, unknown>[]).map(
          (f: Record<string, unknown>, i: number) => ({ ...f, id: i })
        ),
      } as GeoJSON.FeatureCollection)
    : null;

  const iwSelectCountry = (name: string) => {
    if (!COUNTRY_BBOXES[name]) return;
    setSelectedCountry(name);
    setActiveView("country");
    mapRef.current?.fitBounds(COUNTRY_BBOXES[name], { padding: 60, duration: 1200 });
  };

  return (
    <div className="relative h-full w-full">
      <Map
        ref={mapRef}
        initialViewState={INITIAL_VIEW}
        style={{ width: "100%", height: "100%" }}
        mapStyle={currentStyle}
        interactiveLayerIds={["country-fill", "iw-badge"]}
        onClick={handleCountryClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        cursor={hoveredCountry ? "pointer" : "grab"}
        attributionControl={false}
        maxZoom={18}
        minZoom={1.5}
        onLoad={loadMapIcons}
      >
        {/* Graticule (lat/lon grid) — classical atlas accent, world view only */}
        <Source id="graticule" type="geojson" data={graticuleData}>
          <Layer
            id="graticule-line"
            type="line"
            paint={{
              "line-color": isAtlas ? "#9fb0c4" : "rgba(255,255,255,0.15)",
              "line-width": 0.5,
              "line-opacity": isAtlas ? 0.5 : 0.35,
              "line-dasharray": [2, 4],
            } as Record<string, unknown>}
            layout={{
              visibility: mapSettings.showGraticule && activeView === "world" ? "visible" : "none",
            }}
          />
        </Source>

        {geojsonWithIds && (
          <Source id="countries" type="geojson" data={geojsonWithIds}>
            <Layer
              id="country-fill"
              type="fill"
              paint={{
                "fill-color": colorExpression,
                "fill-opacity": [
                  "case",
                  ["boolean", ["feature-state", "hover"], false],
                  [
                    "case",
                    ...ACTIVE_NAMES.flatMap((name) => [
                      ["==", ["get", "NAME"], name],
                      0.95,
                    ]),
                    isAtlas ? 0.75 : 0.55,
                  ],
                  [
                    "case",
                    ...ACTIVE_NAMES.flatMap((name) => [
                      ["==", ["get", "NAME"], name],
                      0.85,
                    ]),
                    isAtlas ? 0.65 : 0.4,
                  ],
                ],
              } as Record<string, unknown>}
            />
            <Layer
              id="country-border"
              type="line"
              paint={{
                "line-color": [
                  "case",
                  ...ACTIVE_NAMES.flatMap((name) => [
                    ["==", ["get", "NAME"], name],
                    borderColorActive,
                  ]),
                  borderColorInactive,
                ],
                "line-width": [
                  "case",
                  ...ACTIVE_NAMES.flatMap((name) => [
                    ["==", ["get", "NAME"], name],
                    1.4,
                  ]),
                  0.5,
                ],
              } as Record<string, unknown>}
            />
            <Layer
              id="country-label"
              type="symbol"
              layout={{
                "text-field": ["get", "NAME"],
                "text-size": [
                  "interpolate", ["linear"], ["zoom"],
                  1, 10,
                  3, 13,
                  5, 16,
                  7, 18,
                ],
                "text-font": ["Noto Sans Regular"],
                "text-anchor": "center",
                "text-allow-overlap": false,
                "text-ignore-placement": false,
                "text-padding": 80,
                "text-letter-spacing": 0.14,
                "text-transform": "uppercase",
                "symbol-placement": "point",
              } as Record<string, unknown>}
              paint={{
                "text-color": [
                  "case",
                  ...ACTIVE_NAMES.flatMap((name) => [
                    ["==", ["get", "NAME"], name],
                    labelTextColor,
                  ]),
                  inactiveLabelTextColor,
                ],
                "text-halo-color": labelHaloColor,
                "text-halo-width": 1.5,
              } as Record<string, unknown>}
            />
          </Source>
        )}

        {/* I&W badge per active country — world view only */}
        <Source id="iw-badges" type="geojson" data={iwBadges}>
          <Layer
            id="iw-badge-glow"
            type="circle"
            paint={{
              "circle-radius": 14,
              "circle-color": ["get", "color"],
              "circle-opacity": 0.22,
              "circle-blur": 1,
            } as Record<string, unknown>}
          />
          <Layer
            id="iw-badge"
            type="circle"
            paint={{
              "circle-radius": 6,
              "circle-color": ["get", "color"],
              "circle-stroke-color": isAtlas ? "#0a0b10" : "#ffffff",
              "circle-stroke-width": 1.5,
              "circle-opacity": 0.95,
            } as Record<string, unknown>}
          />
        </Source>

        {activeView === "country" && selectedCountry && (
          <CountryDetailLayers
            country={selectedCountry}
            countryColor={palette[selectedCountry]?.color || "#1a1a22"}
            layers={layers}
            showCities={mapSettings.showCapitalCities}
            themeIsAtlas={isAtlas}
            onSelectEntity={(entity) => {
              const shortName = entity.shortName as string | undefined;
              if (shortName) {
                const intel = matchFactionByZone(shortName);
                if (intel) {
                  setFactionDossier(intel);
                  return;
                }
              }
              setSelectedEntity(entity);
              setInfoOpen(true);
            }}
          />
        )}
      </Map>

      {/* Cartographic title block and compass rose */}
      <TitleCard selectedCountry={selectedCountry} />
      <CompassRose map={mapRef.current?.getMap() ?? null} />

      {activeView === "country" && (
        <BackButton onClick={handleBackToWorld} countryName={selectedCountry} />
      )}

      {/* Top-bar controls */}
      <SettingsButton
        onClick={() => { setSettingsOpen(!settingsOpen); setMenuOpen(false); setIwOpen(false); }}
      />
      <IWButton onClick={() => { setIwOpen(true); setSettingsOpen(false); setMenuOpen(false); }} />

      {activeView === "world" && (
        <Link
          href="/sources"
          className="fixed top-5 left-5 z-50 flex items-center gap-2 px-3.5 py-2.5 glass-panel-sm
            text-zinc-300 hover:text-white transition-all duration-300
            hover:border-white/15 active:scale-95 select-none"
          title="Manage news and X sources"
        >
          <Settings2 size={16} strokeWidth={2} />
          <span className="text-sm font-medium">Sources</span>
        </Link>
      )}

      <IWPanel
        open={iwOpen}
        onClose={() => setIwOpen(false)}
        onSelectCountry={iwSelectCountry}
      />

      <MenuButton
        isOpen={menuOpen}
        onClick={() => { setMenuOpen(!menuOpen); setSettingsOpen(false); setIwOpen(false); }}
        hasBadge={false}
      />

      {menuOpen && (
        <LayerMenu
          layers={layers}
          onToggle={toggleLayer}
          activeView={activeView}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {settingsOpen && (
        <SettingsPanel
          settings={mapSettings}
          onSettingsChange={setMapSettings}
        />
      )}

      {activeView === "country" && layers.controlZones && (
        <Legend country={selectedCountry} />
      )}

      {infoOpen && selectedEntity && (
        <InfoCard
          entity={selectedEntity}
          onClose={() => {
            setInfoOpen(false);
            setSelectedEntity(null);
          }}
        />
      )}

      {factionDossier && (
        <FactionDossier
          faction={factionDossier}
          onClose={() => setFactionDossier(null)}
        />
      )}

      <SubmitIntel />

      {layers.news && activeView === "country" && selectedCountry && (
        <div className="fixed top-20 left-5 z-40 w-[22rem] max-w-[min(22rem,calc(100vw-2.5rem))] max-h-[calc(100vh-120px)] overflow-y-auto glass-panel p-5 animate-fade-in">
          <NewsFeed country={selectedCountry} />
        </div>
      )}

      {/* Draw toggle button */}
      {!drawMode && (
        <button
          onClick={() => setDrawMode(true)}
          className="fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 glass-panel-sm
            text-zinc-300 hover:text-white transition-all duration-300
            hover:border-white/15 hover:shadow-lg hover:shadow-black/20 active:scale-95"
          title="Draw on map"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            <path d="m15 5 4 4" />
          </svg>
          <span className="text-sm font-medium">Draw</span>
        </button>
      )}

      <DrawToolbar
        map={mapRef.current?.getMap() ?? null}
        visible={drawMode}
        onClose={() => setDrawMode(false)}
      />
    </div>
  );
}
