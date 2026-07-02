"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Map, {
  Layer,
  MapRef,
  Source,
  MapMouseEvent,
} from "react-map-gl/maplibre";
import { ScaleControl } from "maplibre-gl";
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
import { Legend } from "@/components/UI/Legend";
import { InfoCard } from "@/components/UI/InfoCard";
import { CountryDetailLayers } from "@/components/Map/CountryDetailLayers";
import { SettingsPanel, loadSettings } from "@/components/UI/SettingsPanel";
import type { MapSettings } from "@/components/UI/SettingsPanel";
import { FactionDossier } from "@/components/UI/FactionDossier";
import { CountryDossier } from "@/components/UI/CountryDossier";
import { StorylineDossier } from "@/components/UI/StorylineDossier";
import { AppTopBar } from "@/components/UI/AppTopBar";
import {
  AnnotationsLayer,
  ANNOTATION_CLICKABLE_LAYERS,
} from "@/components/Map/AnnotationsLayer";
import { AdminToolbar } from "@/components/UI/AdminToolbar";
import { ToolStatusPill } from "@/components/UI/ToolStatusPill";
import { Inspector } from "@/components/UI/Inspector";
import { LayersPanel } from "@/components/UI/LayersPanel";
import { MeasureLayer } from "@/components/Map/MeasureLayer";
import { haversineKm, bearingDeg, pathLengthKm, formatDistance, formatBearing } from "@/lib/geo";
import { annotationsStore, newId } from "@/lib/annotationsStore";
import type {
  Annotation,
  LineAnnotation,
  PaletteTool,
  PointAnnotation,
  TerritoryAnnotation,
} from "@/types/annotations";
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Record<string, unknown> | null>(null);
  const [mapSettings, setMapSettings] = useState<MapSettings>(loadSettings);
  const [layersPanelOpen, setLayersPanelOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<PaletteTool>({ kind: "none" });
  const [draftCoords, setDraftCoords] = useState<[number, number][]>([]);
  const [hoverCoord, setHoverCoord] = useState<[number, number] | null>(null);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const [factionDossier, setFactionDossier] = useState<FactionIntel | null>(null);
  /**
   * Routes the right-docked dossier panel. When `null`, no panel is shown.
   * Country and storyline targets swap cleanly: opening one closes the other.
   * The map's own state (`selectedCountry`, `activeView`) continues to drive
   * the country zoom and label filtering so storyline panels can hover over
   * the world view without re-zooming.
   */
  type DossierTarget =
    | { kind: "country"; country: string }
    | { kind: "storyline"; id: string }
    | null;
  const [dossierTarget, setDossierTarget] = useState<DossierTarget>(null);
  const [layers, setLayers] = useState<LayerVisibility>({
    controlZones: true,
    conflictEvents: true,
    militarySites: true,
    navalPositions: true,
    news: false,
  });

  // Subscribe to annotations store so lookups (for selection, focusing, snap hit-testing) are always fresh.
  useEffect(() => annotationsStore.subscribe(setAnnotations), []);

  // Disarming the measure tool (or switching to any other tool) clears its ephemeral state.
  useEffect(() => {
    if (activeTool.kind !== "measure") {
      setMeasurePoints([]);
    }
  }, [activeTool.kind]);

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

  // Right padding for fitBounds when the dossier is docked — it consumes the
  // right ~60% of the viewport on wide screens, so the country must fit in the
  // visible left sliver.
  const dossierFitPadding = useCallback((): {
    top: number;
    bottom: number;
    left: number;
    right: number;
  } => {
    if (typeof window === "undefined") {
      return { top: 60, bottom: 60, left: 60, right: 60 };
    }
    const w = window.innerWidth;
    // Matches the dossier width: `min(60vw, 880px)`.
    const dossierWidth = Math.min(w * 0.6, 880);
    return {
      top: 80,
      bottom: 60,
      left: 60,
      right: dossierWidth + 40,
    };
  }, []);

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
        setInfoOpen(false);
        setDossierTarget({ kind: "country", country: name });

        mapRef.current?.fitBounds(bbox, {
          padding: dossierFitPadding(),
          duration: 1500,
        });
      }
    },
    [dossierFitPadding]
  );

  /**
   * Imperative country open used by inter-panel navigation (e.g. clicking
   * a country chip inside a storyline dossier). Mirrors handleCountryClick
   * but skips the MapMouseEvent feature lookup.
   */
  const openCountry = useCallback(
    (name: string) => {
      if (!ATLAS_ACTIVE_COUNTRIES[name] || !COUNTRY_BBOXES[name]) return;
      setSelectedCountry(name);
      setActiveView("country");
      setInfoOpen(false);
      setDossierTarget({ kind: "country", country: name });
      mapRef.current?.fitBounds(COUNTRY_BBOXES[name], {
        padding: dossierFitPadding(),
        duration: 1500,
      });
    },
    [dossierFitPadding],
  );

  /**
   * Snap the given click point to the nearest stamp annotation if one is within
   * ~24 screen pixels, otherwise return the coordinate as-is. Used for line endpoints.
   * Returns { coord, snappedToId? } so line annotations can record which stamps their
   * endpoints are attached to.
   */
  const snapToNearestStamp = useCallback(
    (lngLat: [number, number]): { coord: [number, number]; snappedToId?: string } => {
      const map = mapRef.current?.getMap();
      if (!map) return { coord: lngLat };
      const clickPx = map.project(lngLat);
      const SNAP_RADIUS_PX = 24;
      let best: { id: string; coord: [number, number]; distance: number } | null = null;
      for (const a of annotations) {
        if (a.kind !== "stamp") continue;
        const sp = map.project(a.coord);
        const dx = sp.x - clickPx.x;
        const dy = sp.y - clickPx.y;
        const d = Math.hypot(dx, dy);
        if (d <= SNAP_RADIUS_PX && (!best || d < best.distance)) {
          best = { id: a.id, coord: a.coord, distance: d };
        }
      }
      if (best) return { coord: best.coord, snappedToId: best.id };
      return { coord: lngLat };
    },
    [annotations],
  );

  const commitLine = useCallback(
    (style: "solid" | "dashed", coords: [number, number][]) => {
      if (coords.length < 2) return;
      const first = snapToNearestStamp(coords[0]);
      const last = snapToNearestStamp(coords[coords.length - 1]);
      const finalCoords = [...coords];
      finalCoords[0] = first.coord;
      finalCoords[finalCoords.length - 1] = last.coord;
      const line: LineAnnotation = {
        id: newId(),
        createdAt: Date.now(),
        z: 0,
        kind: "line",
        style,
        color: style === "dashed" ? "#dc2626" : "#0f172a",
        coords: finalCoords,
        snapStartTo: first.snappedToId,
        snapEndTo: last.snappedToId,
      };
      annotationsStore.add(line);
    },
    [snapToNearestStamp],
  );

  const commitTerritory = useCallback((coords: [number, number][]) => {
    if (coords.length < 3) return;
    const territory: TerritoryAnnotation = {
      id: newId(),
      createdAt: Date.now(),
      z: 0,
      kind: "territory",
      // Empty name on purpose — the Inspector auto-focuses the name field
      // with a "Name this zone" placeholder, so no default junk text sticks around.
      name: "",
      fillColor: "#d97706",
      borderColor: "#7c2d12",
      borderStyle: "dashed",
      fillOpacity: 0.28,
      coords,
    };
    annotationsStore.add(territory);
    setSelectedAnnotationId(territory.id);
  }, []);

  const handleMapClick = useCallback(
    (e: MapMouseEvent) => {
      const lngLat: [number, number] = [e.lngLat.lng, e.lngLat.lat];

      // 1. Placement mode: stamp tool places immediately.
      if (activeTool.kind === "stamp") {
        const stamp: PointAnnotation = {
          id: newId(),
          createdAt: Date.now(),
          z: 0,
          kind: "stamp",
          stamp: activeTool.stamp,
          coord: lngLat,
          rotation: 0,
          scale: 1,
        };
        annotationsStore.add(stamp);
        return;
      }

      // 2. Line tool: each click appends a vertex, with the first/last vertex optionally
      //    snapping to the nearest placed stamp. Double-click / Enter finishes.
      if (activeTool.kind === "line") {
        const next = draftCoords.length === 0
          ? snapToNearestStamp(lngLat).coord
          : lngLat;
        setDraftCoords([...draftCoords, next]);
        return;
      }

      // 3. Territory tool: like a line, but the shape is closed on finish.
      if (activeTool.kind === "territory") {
        setDraftCoords([...draftCoords, lngLat]);
        return;
      }

      // 4. Measure tool: each click appends a vertex. Distances compute live off the list.
      if (activeTool.kind === "measure") {
        setMeasurePoints((prev) => [...prev, lngLat]);
        return;
      }

      // 5. Select mode (no armed tool): if the user clicked an existing annotation
      //    and admin is on, open the inspector on it. Otherwise fall through to country click.
      const annFeature = e.features?.find((f) =>
        ANNOTATION_CLICKABLE_LAYERS.includes((f.layer as { id?: string } | undefined)?.id ?? ""),
      );
      if (annFeature && mapSettings.adminMode) {
        const id = annFeature.properties?.id as string | undefined;
        if (id) {
          setSelectedAnnotationId(id);
          return;
        }
      }

      // 6. I&W badge click → route like a country click (opens the Country Dossier in Phase B).
      const iwFeature = e.features?.find(
        (f) => (f.layer as { id?: string } | undefined)?.id === "iw-badge",
      );
      if (iwFeature) {
        const country = iwFeature.properties?.country as string | undefined;
        if (country && ATLAS_ACTIVE_COUNTRIES[country] && COUNTRY_BBOXES[country]) {
          setSelectedCountry(country);
          setActiveView("country");
          setInfoOpen(false);
          setDossierTarget({ kind: "country", country });
          mapRef.current?.fitBounds(COUNTRY_BBOXES[country], {
            padding: dossierFitPadding(),
            duration: 1500,
          });
          return;
        }
      }

      handleCountryClick(e);
    },
    [activeTool, draftCoords, snapToNearestStamp, handleCountryClick, mapSettings.adminMode, dossierFitPadding],
  );

  const finishDraft = useCallback(() => {
    if (activeTool.kind === "line") {
      commitLine(activeTool.style, draftCoords);
    } else if (activeTool.kind === "territory") {
      commitTerritory(draftCoords);
    }
    setDraftCoords([]);
    setActiveTool({ kind: "none" });
    setHoverCoord(null);
  }, [activeTool, draftCoords, commitLine, commitTerritory]);

  const cancelDraft = useCallback(() => {
    setDraftCoords([]);
    setActiveTool({ kind: "none" });
    setHoverCoord(null);
  }, []);

  // Keyboard: Enter finishes a line/territory, Escape cancels (or clears a measurement).
  useEffect(() => {
    const drawing = activeTool.kind === "line" || activeTool.kind === "territory";
    const measuring = activeTool.kind === "measure";
    if (!drawing && !measuring) return;
    const handler = (e: KeyboardEvent) => {
      if (drawing && e.key === "Enter") {
        e.preventDefault();
        finishDraft();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (measuring) {
          setMeasurePoints([]);
          setHoverCoord(null);
        } else {
          cancelDraft();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeTool.kind, finishDraft, cancelDraft]);

  const handleBackToWorld = useCallback(() => {
    setActiveView("world");
    setSelectedCountry(null);
    setInfoOpen(false);
    setSelectedEntity(null);
    setDossierTarget(null);

    mapRef.current?.flyTo({
      center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
      zoom: INITIAL_VIEW.zoom,
      duration: 1500,
    });
  }, []);

  const handleMouseMove = useCallback((e: MapMouseEvent) => {
    const map = mapRef.current?.getMap();
    if (!map) return;

    // When drawing or measuring, track the cursor's lng/lat so we can preview an
    // elastic segment from the last committed vertex to the cursor.
    if (
      activeTool.kind === "line" ||
      activeTool.kind === "territory" ||
      activeTool.kind === "measure"
    ) {
      setHoverCoord([e.lngLat.lng, e.lngLat.lat]);
    }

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
  }, [hoveredFeatureId, activeTool.kind]);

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

  const loadMapIcons = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    const icons = [
      "military", "airbase", "naval", "missile", "headquarters", "checkpoint", "carrier",
      "anchor", "barracks",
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
        if (factionDossier) {
          setFactionDossier(null);
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (infoOpen) {
          setInfoOpen(false);
          setSelectedEntity(null);
        } else if (activeView === "country") {
          handleBackToWorld();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView, infoOpen, settingsOpen, factionDossier, handleBackToWorld]);

  // Alt+M toggles the map theme. The Settings panel no longer exposes a theme
  // picker; the shortcut is the only way to switch atlas/satellite for now.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key !== "m" && e.key !== "M") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      e.preventDefault();
      setMapSettings((prev) => {
        const next = { ...prev, theme: prev.theme === "atlas" ? "satellite" as const : "atlas" as const };
        try { localStorage.setItem("sitmon-settings", JSON.stringify(next)); } catch { /* ignore */ }
        return next;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /**
   * Admin keyboard shortcuts for the annotation toolbar. Only active while admin mode
   * is on. Skipped when focus is inside an input / textarea so we don't hijack typing.
   */
  useEffect(() => {
    if (!mapSettings.adminMode) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "v" || e.key === "V") {
        setActiveTool({ kind: "none" });
        setDraftCoords([]);
        setHoverCoord(null);
      } else if (e.key === "L") {
        // Shift+L → dashed line
        setActiveTool({ kind: "line", style: "dashed" });
        setDraftCoords([]);
      } else if (e.key === "l") {
        setActiveTool({ kind: "line", style: "solid" });
        setDraftCoords([]);
      } else if (e.key === "t" || e.key === "T") {
        setActiveTool({ kind: "territory" });
        setDraftCoords([]);
      } else if (e.key === "m" || e.key === "M") {
        setActiveTool({ kind: "measure" });
        setDraftCoords([]);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedAnnotationId) {
        annotationsStore.remove(selectedAnnotationId);
        setSelectedAnnotationId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapSettings.adminMode, selectedAnnotationId]);

  const geojsonWithIds = countriesData
    ? ({
        type: "FeatureCollection" as const,
        features: (countriesData.features as Record<string, unknown>[]).map(
          (f: Record<string, unknown>, i: number) => ({ ...f, id: i })
        ),
      } as GeoJSON.FeatureCollection)
    : null;

  /** GeoJSON feature representing the in-progress drawing — an elastic line or polygon
   *  extending from the vertices the user has clicked so far, with an optional trailing
   *  segment tracking the mouse cursor. Null when no draft is active. */
  const draftFeature = useMemo<GeoJSON.Feature | null>(() => {
    if (activeTool.kind !== "line" && activeTool.kind !== "territory") return null;
    if (draftCoords.length === 0 && !hoverCoord) return null;
    const trailing = hoverCoord && draftCoords.length > 0 ? [hoverCoord] : [];
    if (activeTool.kind === "line") {
      const coords = [...draftCoords, ...trailing];
      if (coords.length < 2) return null;
      return {
        type: "Feature",
        geometry: { type: "LineString", coordinates: coords },
        properties: {},
      };
    }
    // territory → polygon, closed with first vertex so the preview renders as a shape.
    const ring = [...draftCoords, ...trailing];
    if (ring.length < 3) {
      return {
        type: "Feature",
        geometry: { type: "LineString", coordinates: ring },
        properties: {},
      };
    }
    return {
      type: "Feature",
      geometry: { type: "Polygon", coordinates: [[...ring, ring[0]]] },
      properties: {},
    };
  }, [activeTool.kind, draftCoords, hoverCoord]);

  const selectedAnnotation = useMemo(
    () => annotations.find((a) => a.id === selectedAnnotationId) ?? null,
    [annotations, selectedAnnotationId],
  );

  /**
   * Live distance / bearing readout for the Measure tool. Uses the hover position as
   * the last vertex when it's set, so the user sees numbers update as they move the
   * cursor before clicking.
   */
  const measureReadout = useMemo(() => {
    if (activeTool.kind !== "measure") return null;
    const effective =
      hoverCoord && measurePoints.length > 0
        ? [...measurePoints, hoverCoord]
        : measurePoints;
    if (effective.length < 2) return null;
    const segStart = effective[effective.length - 2];
    const segEnd = effective[effective.length - 1];
    const seg = haversineKm(segStart, segEnd);
    const total = pathLengthKm(effective);
    const bearing = bearingDeg(segStart, segEnd);
    // Only show total separately when it's meaningfully different from the segment.
    const totalPart =
      effective.length > 2 ? `  ·  TOTAL ${formatDistance(total)}` : "";
    return `SEG ${formatDistance(seg)}${totalPart}  ·  ${formatBearing(bearing)}`;
  }, [activeTool.kind, measurePoints, hoverCoord]);

  const interactiveLayers = useMemo(
    () => ["country-fill", "iw-badge", ...ANNOTATION_CLICKABLE_LAYERS],
    [],
  );

  // Cursor shape: crosshair while a placement/drawing tool is active, so it's clear
  // the next click will drop something on the map.
  const mapCursor = useMemo(() => {
    if (activeTool.kind !== "none") return "crosshair";
    return hoveredCountry ? "pointer" : "grab";
  }, [activeTool.kind, hoveredCountry]);

  return (
    <div className="relative h-full w-full">
      <AppTopBar
        activeView={activeView}
        selectedCountry={selectedCountry}
        settingsOpen={settingsOpen}
        map={mapRef.current?.getMap() ?? null}
        onBackToWorld={handleBackToWorld}
        onOpenSettings={() => { setSettingsOpen((s) => !s); }}
        onFlyTo={(center, zoom) => {
          mapRef.current?.flyTo({ center, zoom, essential: true, duration: 1400 });
        }}
        getCurrentView={() => {
          const map = mapRef.current?.getMap();
          if (!map) {
            return {
              center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
              zoom: INITIAL_VIEW.zoom,
            };
          }
          const c = map.getCenter();
          return { center: [c.lng, c.lat], zoom: map.getZoom() };
        }}
      />
      <div className="absolute inset-x-0 top-12 bottom-0">
      <Map
        ref={mapRef}
        initialViewState={INITIAL_VIEW}
        style={{ width: "100%", height: "100%" }}
        mapStyle={currentStyle}
        interactiveLayerIds={interactiveLayers}
        onClick={handleMapClick}
        onDblClick={(e) => {
          if (activeTool.kind === "line" || activeTool.kind === "territory") {
            e.preventDefault();
            finishDraft();
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        cursor={mapCursor}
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

        {/* Map-annotation overlay: stored stamps/lines/territories + the in-progress draft. */}
        <AnnotationsLayer
          map={mapRef.current?.getMap() ?? null}
          draftFeature={draftFeature}
        />

        {/* Ephemeral measure-tool overlay. Only renders geometry when the tool is armed. */}
        {activeTool.kind === "measure" && (
          <MeasureLayer
            points={measurePoints}
            hover={hoverCoord}
          />
        )}
      </Map>
      </div>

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

      {/* Right-docked dossier panel — routes between country and storyline targets. */}
      {dossierTarget?.kind === "country" && (() => {
        const row = COUNTRY_INDICATORS.find(
          (c) => c.country === dossierTarget.country,
        );
        if (!row) return null;
        return (
          <CountryDossier
            country={row}
            onOpenFaction={(f) => setFactionDossier(f)}
            onClose={handleBackToWorld}
            onOpenStoryline={(id) => setDossierTarget({ kind: "storyline", id })}
          />
        );
      })()}

      {dossierTarget?.kind === "storyline" && (
        <StorylineDossier
          storylineId={dossierTarget.id}
          onClose={() => {
            // Closing a storyline returns to the underlying country dossier
            // when the user opened it from one; otherwise drops back to world.
            if (selectedCountry) {
              setDossierTarget({ kind: "country", country: selectedCountry });
            } else {
              setDossierTarget(null);
            }
          }}
          onOpenCountry={(name) => openCountry(name)}
          onOpenFaction={(f) => setFactionDossier(f)}
        />
      )}

      {/* Admin annotation system — only rendered when admin mode is on. */}
      {mapSettings.adminMode && (
        <>
          <AdminToolbar
            activeTool={activeTool}
            onPickTool={(tool) => {
              setDraftCoords([]);
              setHoverCoord(null);
              setActiveTool(tool);
            }}
            layersOpen={layersPanelOpen}
            onToggleLayers={() => setLayersPanelOpen((o) => !o)}
            shortcuts={{
              select: "V",
              line: "L",
              lineDashed: "Shift+L",
              territory: "T",
              measure: "M",
            }}
          />

          {layersPanelOpen && (
            <LayersPanel
              onClose={() => setLayersPanelOpen(false)}
              selectedAnnotationId={selectedAnnotationId}
              inspectorOpen={!!selectedAnnotation}
              onFocusAnnotation={(id) => {
                const item = annotations.find((a) => a.id === id);
                if (!item) return;
                const center =
                  item.kind === "stamp"
                    ? item.coord
                    : (item.coords.reduce(
                        (acc, c) => [acc[0] + c[0], acc[1] + c[1]],
                        [0, 0] as [number, number],
                      ).map((v) => v / item.coords.length) as [number, number]);
                mapRef.current?.flyTo({ center, zoom: 6, duration: 800 });
                setSelectedAnnotationId(id);
              }}
            />
          )}

          {selectedAnnotation && (
            <Inspector
              annotation={selectedAnnotation}
              onClose={() => setSelectedAnnotationId(null)}
              onDuplicate={(id) => setSelectedAnnotationId(id)}
            />
          )}
        </>
      )}

      {/* Bottom-center status pill — visible whenever any tool is armed. */}
      <ToolStatusPill
        tool={activeTool}
        draftCount={
          activeTool.kind === "measure" ? measurePoints.length : draftCoords.length
        }
        measureReadout={measureReadout}
      />
    </div>
  );
}
