"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { feasts } from "@/lib/feasts";
import mrtStationsData from "@/data/mrt-stations.json";
import telegramMediaData from "@/data/telegram-media.json";
import type { TelegramMedia } from "@/lib/types";

const telegramMedia = telegramMediaData as TelegramMedia;

type MrtStation = {
  name: string;
  line: string;
  code: string;
  lat: number;
  lng: number;
};

// Official LTA MRT line colors
const LINE_COLORS: Record<string, string> = {
  NS: "#D42E12",
  EW: "#009645",
  CG: "#009645",
  NE: "#9B30FF",
  CC: "#FA9E0D",
  DT: "#0354A6",
  TE: "#9D5B25",
};

// Map feast ID → matching station names (for media lookup)
const FEAST_STATION_MAP: Record<string, string> = {
  "downtown-line": "downtown-line",
  "tel-part-1": "tel-part-1",
  ginza: "ginza",
  "london-overground": "london-overground",
};

// Stations to exclude from the map
const EXCLUDED_STATIONS = new Set(["Bedok South", "Sungei Bedok"]);

type VisitEntry = { feast: string; feastId: string; stationKey: string; picker: string; food: string };

function getVisitedStations(): Map<string, VisitEntry[]> {
  const visited = new Map<string, VisitEntry[]>();
  const sgFeasts = feasts.filter((f) => f.city === "Singapore");

  for (const feast of sgFeasts) {
    for (const station of feast.stations) {
      const name = normalizeStationName(station.station);
      const entry: VisitEntry = {
        feast: feast.name,
        feastId: feast.id,
        stationKey: station.station, // original name as keyed in telegram-media.json
        picker: String(station.picker),
        food: station.selection,
      };
      if (!visited.has(name)) visited.set(name, []);
      visited.get(name)!.push(entry);
    }
  }
  return visited;
}

function normalizeStationName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function getVisitInfo(
  station: MrtStation,
  visited: Map<string, VisitEntry[]>
): VisitEntry[] | null {
  const normalized = normalizeStationName(station.name);
  if (visited.has(normalized)) return visited.get(normalized)!;

  for (const [key, val] of visited.entries()) {
    if (
      normalized.includes(key) ||
      key.includes(normalized) ||
      normalized.replace(" mrt", "") === key ||
      key.replace(" mrt", "") === normalized
    ) {
      return val;
    }
  }
  return null;
}

function getStationMedia(feastId: string, stationName: string) {
  return telegramMedia[feastId]?.stations[stationName] ?? null;
}

function sortLineStations(stations: MrtStation[]): MrtStation[] {
  return [...stations].sort((a, b) => {
    const numA = parseInt(a.code.replace(/[A-Z]+/g, "")) || 0;
    const numB = parseInt(b.code.replace(/[A-Z]+/g, "")) || 0;
    return numA - numB;
  });
}

export default function MrtMap() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const allStations = (mrtStationsData as MrtStation[]).filter(
    (s) => !EXCLUDED_STATIONS.has(s.name)
  );
  const visited = getVisitedStations();

  const stationsByLine: Record<string, MrtStation[]> = {};
  for (const s of allStations) {
    if (!stationsByLine[s.line]) stationsByLine[s.line] = [];
    stationsByLine[s.line].push(s);
  }

  // Deduplicate markers by lat/lng
  const uniqueStations = new Map<string, MrtStation>();
  for (const s of allStations) {
    const key = `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`;
    if (!uniqueStations.has(key)) uniqueStations.set(key, s);
  }

  return (
    <>
      {/* Legend */}
      <div className="mb-3 flex flex-wrap gap-3 text-xs text-zinc-600">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full border-2 border-zinc-400 bg-white" />
          <span>Not visited</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded-full bg-zinc-500" />
          <span>Visited</span>
        </div>
        <div className="ml-2 border-l border-zinc-200 pl-2 flex flex-wrap gap-3">
          {Object.entries(LINE_COLORS)
            .filter(([line]) => line !== "CG")
            .map(([line, color]) => (
              <div key={line} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span>{line}</span>
              </div>
            ))}
        </div>
      </div>

      <MapContainer
        center={[1.3521, 103.8198]}
        zoom={12}
        className="h-[600px] w-full rounded-lg border border-zinc-200"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {Object.entries(stationsByLine).map(([line, lineStations]) => (
          <Polyline
            key={line}
            positions={sortLineStations(lineStations).map((s) => [s.lat, s.lng])}
            pathOptions={{
              color: LINE_COLORS[line] || "#999",
              weight: 3,
              opacity: 0.6,
            }}
          />
        ))}

        {Array.from(uniqueStations.values()).map((station) => {
          const visitInfo = getVisitInfo(station, visited);
          const isVisited = visitInfo && visitInfo.length > 0;
          const lineColor = LINE_COLORS[station.line] || "#888";

          return (
            <CircleMarker
              key={`${station.code}-${station.lat}`}
              center={[station.lat, station.lng]}
              radius={isVisited ? 7 : 5}
              pathOptions={
                isVisited
                  ? { fillColor: lineColor, fillOpacity: 0.95, color: "#fff", weight: 1.5 }
                  : { fillColor: "#fff", fillOpacity: 0.7, color: lineColor, weight: 1.5 }
              }
            >
              <Popup maxWidth={280}>
                <div className="text-sm" style={{ minWidth: 160 }}>
                  <div className="font-semibold">{station.name}</div>
                  <div style={{ color: "#71717a", fontSize: "0.75rem" }}>
                    {station.code} ·{" "}
                    <span style={{ color: lineColor, fontWeight: 600 }}>
                      {station.line} Line
                    </span>
                  </div>

                  {isVisited ? (
                    <div style={{ marginTop: "0.5rem" }}>
                      {visitInfo!.map((v, i) => {
                        const media = FEAST_STATION_MAP[v.feastId]
                          ? getStationMedia(v.feastId, v.stationKey)
                          : null;
                        const photo = media?.photos?.[0];

                        return (
                          <div
                            key={i}
                            style={{
                              borderTop: i > 0 ? "1px solid #e4e4e7" : undefined,
                              paddingTop: i > 0 ? "0.5rem" : undefined,
                              marginTop: i > 0 ? "0.5rem" : undefined,
                            }}
                          >
                            <div style={{ fontWeight: 600, color: lineColor, fontSize: "0.75rem" }}>
                              {v.feast}
                            </div>
                            <div style={{ fontWeight: 500 }}>{v.food}</div>
                            <div style={{ color: "#71717a", fontSize: "0.75rem" }}>
                              picked by {v.picker}
                            </div>
                            {photo && (
                              <img
                                src={photo}
                                alt={v.food}
                                loading="lazy"
                                style={{
                                  marginTop: "0.4rem",
                                  width: "100%",
                                  height: 120,
                                  objectFit: "cover",
                                  borderRadius: "0.375rem",
                                  display: "block",
                                }}
                              />
                            )}
                            {media && media.photos.length > 1 && (
                              <div style={{ fontSize: "0.7rem", color: "#a1a1aa", marginTop: "0.2rem" }}>
                                +{media.photos.length - 1} more photos
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div style={{ marginTop: "0.25rem", color: "#a1a1aa", fontStyle: "italic", fontSize: "0.8rem" }}>
                      Not yet visited
                    </div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </>
  );
}
