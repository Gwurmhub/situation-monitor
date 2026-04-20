"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Pencil,
  Pentagon,
  Minus,
  Circle,
  MapPin,
  Eraser,
  Trash2,
  X,
  MousePointer,
  Download,
} from "lucide-react";
import {
  TerraDraw,
  TerraDrawPointMode,
  TerraDrawLineStringMode,
  TerraDrawPolygonMode,
  TerraDrawCircleMode,
  TerraDrawFreehandMode,
  TerraDrawSelectMode,
  TerraDrawRenderMode,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import type { Map as MaplibreMap } from "maplibre-gl";

type DrawMode = "select" | "point" | "line" | "polygon" | "circle" | "freehand" | null;

interface DrawToolbarProps {
  map: MaplibreMap | null;
  visible: boolean;
  onClose: () => void;
}

const DRAW_COLOR = "#ee0000";

const TOOLS: { id: DrawMode; label: string; icon: typeof Pencil }[] = [
  { id: "select", label: "Select", icon: MousePointer },
  { id: "freehand", label: "Draw", icon: Pencil },
  { id: "polygon", label: "Polygon", icon: Pentagon },
  { id: "line", label: "Line", icon: Minus },
  { id: "circle", label: "Circle", icon: Circle },
  { id: "point", label: "Point", icon: MapPin },
];

export function DrawToolbar({ map, visible, onClose }: DrawToolbarProps) {
  const [activeMode, setActiveMode] = useState<DrawMode>(null);
  const [color, setColor] = useState(DRAW_COLOR);
  const drawRef = useRef<TerraDraw | null>(null);

  useEffect(() => {
    if (!map || !visible) return;
    if (drawRef.current) return;

    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      modes: [
        new TerraDrawPointMode(),
        new TerraDrawLineStringMode(),
        new TerraDrawPolygonMode(),
        new TerraDrawCircleMode(),
        new TerraDrawFreehandMode(),
        new TerraDrawSelectMode({
          flags: {
            point: { feature: { draggable: true, coordinates: { deletable: true } } },
            linestring: { feature: { draggable: true, coordinates: { midpoints: true, draggable: true, deletable: true } } },
            polygon: { feature: { draggable: true, coordinates: { midpoints: true, draggable: true, deletable: true } } },
            circle: { feature: { draggable: true } },
            freehand: { feature: { draggable: true } },
          },
        }),
        new TerraDrawRenderMode({
          modeName: "render",
          styles: {
            polygonFillColor: "#ee000040",
            polygonOutlineColor: "#ee0000",
            polygonOutlineWidth: 2,
            lineStringColor: "#ee0000",
            lineStringWidth: 2,
            pointColor: "#ee0000",
            pointOutlineColor: "#ffffff",
            pointOutlineWidth: 2,
            pointWidth: 6,
          },
        }),
      ],
    });

    draw.start();
    drawRef.current = draw;

    return () => {
      try {
        draw.stop();
      } catch {
        // may already be stopped
      }
      drawRef.current = null;
    };
  }, [map, visible]);

  useEffect(() => {
    const draw = drawRef.current;
    if (!draw) return;
    if (activeMode) {
      try {
        draw.setMode(activeMode);
      } catch {
        // mode may not exist
      }
    }
  }, [activeMode]);

  const handleClearAll = useCallback(() => {
    const draw = drawRef.current;
    if (!draw) return;
    const snapshot = draw.getSnapshot();
    for (const feature of snapshot) {
      try {
        draw.removeFeatures([feature.id as string]);
      } catch {
        // ignore
      }
    }
  }, []);

  const handleExport = useCallback(() => {
    const draw = drawRef.current;
    if (!draw) return;
    const snapshot = draw.getSnapshot();
    const geojson = {
      type: "FeatureCollection",
      features: snapshot.map((f) => ({
        type: "Feature",
        properties: f.properties,
        geometry: f.geometry,
      })),
    };
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "drawn-features.geojson";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleClose = useCallback(() => {
    setActiveMode(null);
    onClose();
  }, [onClose]);

  if (!visible) return null;

  return (
    <div className="fixed left-5 top-1/2 -translate-y-1/2 z-50 glass-panel p-2 animate-fade-in flex flex-col gap-1">
      {TOOLS.map((tool) => {
        const Icon = tool.icon;
        const isActive = activeMode === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => setActiveMode(isActive ? null : tool.id)}
            className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200
              ${isActive
                ? "bg-white/15 text-white shadow-inner"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            title={tool.label}
          >
            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
          </button>
        );
      })}

      <div className="h-px bg-white/10 my-1" />

      {/* Color picker */}
      <div className="flex items-center justify-center">
        <label className="relative w-8 h-8 rounded-lg overflow-hidden cursor-pointer border border-white/10">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <span
            className="block w-full h-full"
            style={{ backgroundColor: color }}
          />
        </label>
      </div>

      <div className="h-px bg-white/10 my-1" />

      <button
        onClick={handleClearAll}
        className="flex items-center justify-center w-10 h-10 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
        title="Clear all"
      >
        <Trash2 size={18} />
      </button>

      <button
        onClick={handleExport}
        className="flex items-center justify-center w-10 h-10 rounded-xl text-zinc-400 hover:text-green-400 hover:bg-green-400/10 transition-all duration-200"
        title="Export as GeoJSON"
      >
        <Download size={18} />
      </button>

      <div className="h-px bg-white/10 my-1" />

      <button
        onClick={handleClose}
        className="flex items-center justify-center w-10 h-10 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-200"
        title="Close draw tools"
      >
        <X size={18} />
      </button>
    </div>
  );
}
