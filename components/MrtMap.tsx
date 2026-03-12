"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { feasts } from "@/lib/feasts";
import mrtStationsData from "@/data/mrt-stations.json";

type MrtStation = {
  name: string;
  line: string;
  code: string;
  lat: number;
  lng: number;
};

const LINE_COLORS: Record<string, string> = {
  NE: "#9B30FF",
  DT: "#0354A6",
  TE: "#9D5B25",
  EW: "#009645",
  CC: "#FA9E0D",
  NS: "#D42E12",
  CG: "#009645",
};

function getVisitedStations(): Map<string, { feast: string; picker: string; food: string }[]> {
  const visited = new Map<string, { feast: string; picker: string; food: string }[]>();

  // Only Singapore feasts
  const sgFeasts = feasts.filter((f) => f.city === "Singapore");

  for (const feast of sgFeasts) {
    for (const station of feast.stations) {
      const name = station.station.trim().toLowerCase();
      const entry = { feast: feast.name, picker: String(station.picker), food: station.selection };

      // Try to match station names
      if (!visited.has(name)) visited.set(name, []);
      visited.get(name)!.push(entry);
    }
  }

  return visited;
}

function normalizeStationName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export default function MrtMap() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const stations = mrtStationsData as MrtStation[];
  const visited = getVisitedStations();

  // Group stations by line for polylines
  const stationsByLine: Record<string, MrtStation[]> = {};
  for (const s of stations) {
    if (!stationsByLine[s.line]) stationsByLine[s.line] = [];
    stationsByLine[s.line].push(s);
  }

  // Check if a station was visited
  function getVisitInfo(station: MrtStation) {
    const normalized = normalizeStationName(station.name);
    // Try exact match first
    if (visited.has(normalized)) return visited.get(normalized)!;

    // Try fuzzy match - remove "MRT" suffix, etc.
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

  // Deduplicate stations by name+coords for rendering markers
  const uniqueStations = new Map<string, MrtStation>();
  for (const s of stations) {
    const key = `${s.lat.toFixed(4)},${s.lng.toFixed(4)}`;
    if (!uniqueStations.has(key)) {
      uniqueStations.set(key, s);
    }
  }

  return (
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

      {/* Draw lines */}
      {Object.entries(stationsByLine).map(([line, lineStations]) => (
        <Polyline
          key={line}
          positions={lineStations.map((s) => [s.lat, s.lng])}
          pathOptions={{
            color: LINE_COLORS[line] || "#999",
            weight: 3,
            opacity: 0.4,
          }}
        />
      ))}

      {/* Draw station markers */}
      {Array.from(uniqueStations.values()).map((station) => {
        const visitInfo = getVisitInfo(station);
        const isVisited = visitInfo && visitInfo.length > 0;

        return (
          <CircleMarker
            key={`${station.code}-${station.lat}`}
            center={[station.lat, station.lng]}
            radius={isVisited ? 7 : 4}
            pathOptions={{
              fillColor: isVisited ? "#f59e0b" : "#d4d4d8",
              fillOpacity: isVisited ? 0.9 : 0.6,
              color: isVisited ? "#d97706" : "#a1a1aa",
              weight: isVisited ? 2 : 1,
            }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{station.name}</div>
                <div className="text-zinc-500">{station.code} · {station.line} Line</div>
                {isVisited && (
                  <div className="mt-2 space-y-1">
                    {visitInfo!.map((v, i) => (
                      <div key={i} className="border-t pt-1">
                        <div className="font-medium text-amber-800">{v.feast}</div>
                        <div>{v.food}</div>
                        <div className="text-zinc-500">picked by {v.picker}</div>
                      </div>
                    ))}
                  </div>
                )}
                {!isVisited && (
                  <div className="mt-1 text-zinc-400 italic">Not yet visited</div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
