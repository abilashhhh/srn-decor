"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";
import { Box, Minus, Plus, Square } from "lucide-react";
import { siteConfig } from "@/config/site";
import { towns, type Town } from "@/data/content";
import geometry from "@/data/map-geometry.json";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { cn } from "@/lib/utils";

/*
 * A real map: Palakkad district, the hills on both sides of the Palakkad
 * Gap, and the actual roads from our place to every town served.
 *
 *  1. A light SVG drawn from the same coordinates (Web Mercator projection)
 *     is in the page from the start, so there is always a map.
 *  2. When it scrolls near, MapLibre loads and replaces it with the live
 *     3D terrain map (OpenStreetMap data, no API key). If the browser or
 *     network can't do that, the drawing simply stays.
 */

type LngLat = [number, number];
type RouteId = keyof typeof geometry.routes;

const district = geometry.district as LngLat[];
const routeOf = (id: string) => geometry.routes[id as RouteId] as LngLat[] | undefined;
const home = towns[0];
const others = towns.slice(1);
const allRoutes = others.map((t) => routeOf(t.id)!).filter(Boolean);

function boundsOf(points: LngLat[]): [LngLat, LngLat] {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return [
    [Math.min(...xs), Math.min(...ys)],
    [Math.max(...xs), Math.max(...ys)],
  ];
}
const region = boundsOf(towns.map((t) => t.at));

const line = (coordinates: LngLat[]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates } });
const collection = (lines: LngLat[][]) => ({ type: "FeatureCollection" as const, features: lines.map(line) });

const gold = "#d4b77e";

const style: StyleSpecification = {
  version: 8,
  sources: {
    osm: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    hills: {
      type: "raster-dem",
      tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      encoding: "terrarium",
      tileSize: 256,
      maxzoom: 12,
      attribution: '<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank">Terrain Tiles</a>',
    },
    district: { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [district] } } },
    routes: { type: "geojson", data: collection(allRoutes) },
    active: { type: "geojson", data: collection([]) },
  },
  layers: [
    { id: "land", type: "background", paint: { "background-color": "#16352c" } },
    { id: "wood", type: "fill", source: "osm", "source-layer": "landcover", filter: ["==", ["get", "class"], "wood"], paint: { "fill-color": "#123026", "fill-opacity": 0.8 } },
    { id: "district-fill", type: "fill", source: "district", paint: { "fill-color": gold, "fill-opacity": 0.09 } },
    {
      id: "hillshade",
      type: "hillshade",
      source: "hills",
      paint: {
        "hillshade-shadow-color": "#071510",
        "hillshade-highlight-color": "#5d8370",
        "hillshade-accent-color": "#0c231b",
        "hillshade-exaggeration": 0.62,
      },
    },
    { id: "water", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": "#3a6c72" } },
    { id: "rivers", type: "line", source: "osm", "source-layer": "waterway", filter: ["==", ["get", "class"], "river"], paint: { "line-color": "#3a6c72", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.8, 13, 3] } },
    {
      id: "roads",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary"]]],
      paint: { "line-color": "#6c8a7b", "line-opacity": 0.5, "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 13, 3] },
    },
    { id: "minor-roads", type: "line", source: "osm", "source-layer": "transportation", minzoom: 11, filter: ["in", ["get", "class"], ["literal", ["tertiary", "minor"]]], paint: { "line-color": "#6c8a7b", "line-opacity": 0.3, "line-width": 1 } },
    { id: "district-line", type: "line", source: "district", paint: { "line-color": gold, "line-opacity": 0.75, "line-width": 1.2, "line-dasharray": [3, 2.5] } },
    { id: "routes", type: "line", source: "routes", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": gold, "line-opacity": 0.5, "line-width": 1.6 } },
    { id: "active-glow", type: "line", source: "active", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": gold, "line-width": 14, "line-blur": 10, "line-opacity": 0.55 } },
    { id: "active", type: "line", source: "active", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#f6e3b8", "line-width": 4 } },
  ],
  terrain: { source: "hills", exaggeration: 2.2 },
  sky: { "sky-color": "#0f2a22", "horizon-color": "#2a5445", "fog-color": "#16352c", "sky-horizon-blend": 0.8, "horizon-fog-blend": 0.8, "fog-ground-blend": 0.6 },
};

function markerElement(town: Town, label: string, onSelect: () => void) {
  const isHome = town.id === home.id;
  const el = document.createElement("button");
  el.type = "button";
  el.tabIndex = -1; // the town list beside the map is the keyboard route
  el.setAttribute("aria-hidden", "true");
  el.dataset.town = town.id;
  el.className = cn("map-town", isHome && "map-town-home", !town.major && "map-town-minor");
  const dot = document.createElement("span");
  const text = document.createElement("span");
  text.textContent = label;
  el.append(dot, text);
  el.addEventListener("click", onSelect);
  return el;
}

/** Room for the labels, and for the buttons on the right of a phone screen. */
const regionPadding = () => (innerWidth < 640 ? { top: 40, bottom: 40, left: 36, right: 72 } : 56);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function AreaMap() {
  const { locale, dict } = useI18n();
  const t = dict.areas;
  const [selected, setSelected] = useState<string | null>(null);
  const [tilted, setTilted] = useState(true);
  const [live, setLive] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  // Load the live map only when the section is close to view.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    let disposed = false;
    const markers: Marker[] = [];

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const [{ Map, Marker, setWorkerUrl }] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
          if (disposed) return;
          setWorkerUrl("/map-worker.mjs");
          const map = new Map({
            container: box,
            style,
            bounds: region,
            fitBoundsOptions: { padding: regionPadding() },
            pitch: 48,
            bearing: -6,
            minZoom: 7,
            maxZoom: 13.5,
            maxPitch: 65,
            scrollZoom: false,
            cooperativeGestures: true,
            attributionControl: { compact: true },
            locale: { "CooperativeGesturesHandler.MobileHelpText": t.gesture },
          });
          mapRef.current = map;
          for (const town of towns) {
            const el = markerElement(town, town.name[locale], () => setSelected(town.id === home.id ? null : town.id));
            markers.push(new Marker({ element: el, anchor: "center" }).setLngLat(town.at).addTo(map));
          }
          map.once("idle", () => !disposed && setLive(true));
        } catch {
          // No WebGL or no network: the drawn map stays in place.
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(box);

    return () => {
      disposed = true;
      observer.disconnect();
      markers.forEach((m) => m.remove());
      mapRef.current?.remove();
      mapRef.current = null;
      setLive(false);
    };
  }, [locale, t.gesture]);

  // Follow the road to the chosen town, then draw it.
  useEffect(() => {
    const map = mapRef.current;
    if (!live || !map) return;
    map.getContainer().querySelectorAll<HTMLElement>("[data-town]").forEach((el) => {
      el.classList.toggle("map-town-active", el.dataset.town === selected);
    });
    const source = map.getSource<import("maplibre-gl").GeoJSONSource>("active");
    const route = selected ? routeOf(selected) : undefined;
    const still = reducedMotion();
    map.setPaintProperty("routes", "line-opacity", route ? 0.22 : 0.5);
    map.fitBounds(route ? boundsOf(route) : region, {
      padding: route ? (innerWidth < 640 ? 70 : 90) : regionPadding(),
      maxZoom: 12,
      pitch: tilted ? (route ? 56 : 48) : 0,
      bearing: tilted ? -6 : 0,
      duration: still ? 0 : 1600,
      essential: true,
    });
    if (!route) {
      source?.setData(collection([]));
      return;
    }
    if (still) {
      source?.setData(collection([route]));
      return;
    }
    let frame = 0;
    const startedAt = performance.now() + 350;
    const draw = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - startedAt) / 1500));
      const count = Math.max(2, Math.ceil((1 - (1 - p) ** 3) * route.length));
      source?.setData(collection([route.slice(0, count)]));
      if (p < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [selected, tilted, live]);

  const current = others.find((town) => town.id === selected);
  const control =
    "flex size-11 items-center justify-center rounded-full border border-on-band/30 bg-band/85 text-on-band backdrop-blur-sm transition-colors hover:border-band-accent hover:text-band-accent";

  return (
    <div className="grid lg:grid-cols-[1fr_25rem]">
      <div className="relative isolate h-[27rem] overflow-hidden bg-[#16352c] sm:h-[34rem] lg:h-[44rem]">
        <DrawnMap className={cn("transition-opacity duration-1000", live && "opacity-0")} selected={selected} label={t.mapLabel} />
        <div className={cn("absolute inset-0 transition-opacity duration-1000", live ? "opacity-100" : "opacity-0")}>
          {/* MapLibre adds its own classes here, so React must never change this one's. */}
          <div ref={boxRef} className="size-full" />
        </div>

        {live && (
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 sm:top-6 sm:right-6">
            <button type="button" className={control} onClick={() => mapRef.current?.zoomIn()} aria-label={t.zoomIn} title={t.zoomIn}>
              <Plus className="size-5" strokeWidth={1.6} />
            </button>
            <button type="button" className={control} onClick={() => mapRef.current?.zoomOut()} aria-label={t.zoomOut} title={t.zoomOut}>
              <Minus className="size-5" strokeWidth={1.6} />
            </button>
            <button type="button" className={control} onClick={() => setTilted(!tilted)} aria-label={tilted ? t.flat : t.tilted} title={tilted ? t.flat : t.tilted}>
              {tilted ? <Square className="size-4.5" strokeWidth={1.6} /> : <Box className="size-5" strokeWidth={1.6} />}
            </button>
          </div>
        )}

        <div aria-live="polite" className="pointer-events-none absolute inset-x-4 bottom-14 z-10 sm:bottom-10 sm:inset-x-6">
          {!current && (
            <p className="pointer-events-auto inline-flex flex-wrap items-baseline gap-x-4 rounded-2xl bg-[#0b1410]/88 px-5 py-3 text-on-band">
              <span className="t-h3">{home.name[locale]}</span>
              <span className="text-[0.9375rem]">{siteConfig.address.line[locale]}</span>
              <a href={siteConfig.mapUrl} target="_blank" rel="noopener noreferrer" className="text-[0.9375rem] text-band-accent underline underline-offset-4">
                {t.directions}
              </a>
            </p>
          )}
          {current && (
            <p className="pointer-events-auto inline-flex flex-wrap items-baseline gap-x-4 rounded-2xl bg-[#0b1410]/88 px-5 py-3 text-on-band">
              <span className="t-h3">{current.name[locale]}</span>
              <span className="text-[0.9375rem]">{format(t.distance, { km: current.km })}</span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${home.at[1]},${home.at[0]}&destination=${current.at[1]},${current.at[0]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.9375rem] text-band-accent underline underline-offset-4"
              >
                {t.directions}
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col bg-band p-5 sm:p-8 lg:h-[44rem]">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="t-h3 text-on-band">{t.towns}</h3>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className={cn("min-h-11 text-sm text-band-accent underline underline-offset-4", !selected && "invisible")}
          >
            {t.whole}
          </button>
        </div>
        <p className="text-sm text-on-band-2">{t.from}</p>
        <ul data-lenis-prevent className="mt-3 max-h-80 overflow-y-auto border-t border-on-band-2/20 pr-1 lg:max-h-none lg:flex-1">
          {others.map((town) => {
            const active = town.id === selected;
            return (
              <li key={town.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(active ? null : town.id)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-4 border-b border-on-band-2/15 px-2 py-2 text-left transition-colors",
                    active ? "bg-band-2 text-band-accent" : "text-on-band hover:bg-band-2",
                  )}
                >
                  <span>{town.name[locale]}</span>
                  <span className="text-sm whitespace-nowrap text-on-band-2 tabular-nums">{format(t.distance, { km: town.km })}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Web Mercator, the projection online maps use, in degrees. */
const mercator = ([lng, lat]: LngLat): LngLat => [lng, (-Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI];

function DrawnMap({ selected, label, className }: { selected: string | null; label: string; className?: string }) {
  const { locale } = useI18n();
  const { path, spot, viewBox } = useMemo(() => {
    const [min, max] = boundsOf([...district, ...towns.map((t) => t.at)].map(mercator));
    const scale = 1000 / (max[0] - min[0]);
    // Rounded so server and browser print identical numbers.
    const spot = (p: LngLat) => mercator(p).map((v, i) => Math.round((v - min[i]) * scale * 10) / 10) as LngLat;
    return {
      spot,
      path: (points: LngLat[]) => `M${points.map((p) => spot(p).join(" ")).join("L")}`,
      viewBox: `-90 -60 1180 ${Math.round((max[1] - min[1]) * scale) + 120}`,
    };
  }, []);

  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={cn("absolute inset-0 size-full", className)}>
      <path d={`${path(district)}Z`} fill={gold} fillOpacity={0.09} stroke={gold} strokeWidth={2} strokeDasharray="8 7" />
      {others.map((town) => {
        const route = routeOf(town.id);
        return route && <path key={town.id} d={path(route)} fill="none" stroke={gold} strokeWidth={town.id === selected ? 7 : 2.5} strokeOpacity={town.id === selected ? 1 : 0.6} />;
      })}
      {towns
        .filter((town) => town.major || town.id === selected)
        .map((town) => {
          const [x, y] = spot(town.at);
          return (
            <g key={town.id}>
              <circle cx={x} cy={y} r={town.id === home.id ? 13 : 7} fill={town.id === home.id ? gold : "#f5f1e8"} />
              <text x={x} y={y - 20} textAnchor="middle" fill="#f5f1e8" fontSize={town.id === home.id ? 38 : 28} fontWeight={600}>
                {town.name[locale]}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
