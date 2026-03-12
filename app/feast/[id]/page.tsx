import { feasts, getFeastById, getLineColor, getCityFlag, getBestDish, getWorstDish } from "@/lib/feasts";
import { Station, Participant } from "@/lib/types";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return feasts.map((f) => ({ id: f.id }));
}

export default async function FeastPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const feast = getFeastById(id);
  if (!feast) notFound();

  const color = getLineColor(feast.id);
  const flag = getCityFlag(feast.city);
  const best = getBestDish(feast);
  const worst = getWorstDish(feast);

  const participants: Participant[] = ["Thomas", "Derhui", "Eugene"];

  // Group stations by picker
  const stationsByPicker: Record<string, Station[]> = {};
  for (const s of feast.stations) {
    const picker = s.picker;
    if (!stationsByPicker[picker]) stationsByPicker[picker] = [];
    stationsByPicker[picker].push(s);
  }

  return (
    <div>
      <Link
        href="/"
        className="text-sm text-zinc-500 hover:text-zinc-700 transition-colors mb-6 inline-block"
      >
        &larr; Back to all feasts
      </Link>

      {/* Hero */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: color }}
          />
          <h1 className="text-3xl font-bold tracking-tight">{feast.name}</h1>
          <span className="text-2xl">{flag}</span>
        </div>
        <p className="text-zinc-500">
          {feast.stations.length} stations · {feast.city}
          {feast.competitive ? " · Competitive" : " · Non-competitive"}
        </p>
      </div>

      {/* Winner banner */}
      {feast.winner && (
        <div
          className="rounded-lg p-4 mb-8 border"
          style={{ borderColor: color, backgroundColor: color + "08" }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🏆</span>
            <div>
              <div className="font-semibold text-lg">{feast.winner} wins!</div>
              {feast.totalScores && (
                <div className="text-sm text-zinc-600">
                  Scores (lower is better):{" "}
                  {participants
                    .filter((p) => feast.totalScores?.[p] != null)
                    .map((p) => `${p}: ${feast.totalScores![p]}`)
                    .join(" · ")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Best / Worst dish */}
      {(best || worst) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {best && (
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <div className="text-sm font-medium text-green-800 mb-1">Best Rated Dish</div>
              <div className="font-semibold">{best.selection}</div>
              <div className="text-sm text-green-700">
                at {best.station} · picked by {best.picker} · score: {best.placePoints}
              </div>
            </div>
          )}
          {worst && (
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <div className="text-sm font-medium text-red-800 mb-1">Worst Rated Dish</div>
              <div className="font-semibold">{worst.selection}</div>
              <div className="text-sm text-red-700">
                at {worst.station} · picked by {worst.picker} · score: {worst.placePoints}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Station list */}
      <h2 className="text-xl font-semibold mb-4">Stations</h2>
      <div className="space-y-3 mb-8">
        {feast.stations.map((station, i) => (
          <StationCard
            key={i}
            station={station}
            color={color}
            competitive={feast.competitive}
            isBest={best?.station === station.station && best?.selection === station.selection}
            isWorst={worst?.station === station.station && worst?.selection === station.selection}
          />
        ))}
      </div>

      {/* Ranking table for competitive feasts */}
      {feast.competitive && feast.stations.some((s) => s.placePoints != null) && (
        <>
          <h2 className="text-xl font-semibold mb-4">Rankings</h2>
          <div className="overflow-x-auto mb-8">
            <table className="w-full text-sm border border-zinc-200 rounded-lg">
              <thead>
                <tr className="bg-zinc-50">
                  <th className="text-left p-3 font-medium">#</th>
                  <th className="text-left p-3 font-medium">Station</th>
                  <th className="text-left p-3 font-medium">Food</th>
                  <th className="text-left p-3 font-medium">Picker</th>
                  <th className="text-center p-3 font-medium">DH</th>
                  <th className="text-center p-3 font-medium">Eugene</th>
                  <th className="text-center p-3 font-medium">Thomas</th>
                  <th className="text-center p-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {feast.stations
                  .filter((s) => s.placePoints != null)
                  .sort((a, b) => (a.placePoints ?? 999) - (b.placePoints ?? 999))
                  .map((s, i) => (
                    <tr
                      key={i}
                      className={`border-t border-zinc-100 ${i === 0 ? "bg-amber-50" : ""}`}
                    >
                      <td className="p-3">{i + 1}</td>
                      <td className="p-3 font-medium">{s.station}</td>
                      <td className="p-3 text-zinc-600">{s.selection}</td>
                      <td className="p-3">
                        <span
                          className="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor:
                              s.picker === "Thomas"
                                ? "#dbeafe"
                                : s.picker === "Derhui"
                                ? "#fce7f3"
                                : s.picker === "Eugene"
                                ? "#d1fae5"
                                : "#f4f4f5",
                            color:
                              s.picker === "Thomas"
                                ? "#1e40af"
                                : s.picker === "Derhui"
                                ? "#9d174d"
                                : s.picker === "Eugene"
                                ? "#065f46"
                                : "#71717a",
                          }}
                        >
                          {s.picker}
                        </span>
                      </td>
                      <td className="p-3 text-center text-zinc-600">
                        {s.ratings.Derhui ?? "—"}
                      </td>
                      <td className="p-3 text-center text-zinc-600">
                        {s.ratings.Eugene ?? "—"}
                      </td>
                      <td className="p-3 text-center text-zinc-600">
                        {s.ratings.Thomas ?? "—"}
                      </td>
                      <td className="p-3 text-center font-semibold">{s.placePoints}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function StationCard({
  station,
  color,
  competitive,
  isBest,
  isWorst,
}: {
  station: Station;
  color: string;
  competitive: boolean;
  isBest: boolean;
  isWorst: boolean;
}) {
  return (
    <div
      className={`border rounded-lg p-4 ${
        isBest ? "border-green-300 bg-green-50/50" : isWorst ? "border-red-300 bg-red-50/50" : "border-zinc-200"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
          />
          <div>
            <div className="font-medium">
              {station.station}
              {isBest && <span className="ml-2 text-green-600 text-xs">★ Best</span>}
              {isWorst && <span className="ml-2 text-red-600 text-xs">✗ Worst</span>}
            </div>
            <div className="text-sm text-zinc-600">
              {station.selection !== "TBD" ? station.selection : "No selection"}
            </div>
          </div>
        </div>
        <div className="text-right shrink-0 ml-4">
          <span
            className="inline-block px-2 py-0.5 rounded-full text-xs font-medium"
            style={{
              backgroundColor:
                station.picker === "Thomas"
                  ? "#dbeafe"
                  : station.picker === "Derhui"
                  ? "#fce7f3"
                  : station.picker === "Eugene"
                  ? "#d1fae5"
                  : "#f4f4f5",
              color:
                station.picker === "Thomas"
                  ? "#1e40af"
                  : station.picker === "Derhui"
                  ? "#9d174d"
                  : station.picker === "Eugene"
                  ? "#065f46"
                  : "#71717a",
            }}
          >
            {station.picker}
          </span>
        </div>
      </div>

      {competitive && station.placePoints != null && (
        <div className="mt-2 flex items-center gap-3 text-xs text-zinc-500">
          {station.ratings.Derhui != null && <span>DH: {station.ratings.Derhui}</span>}
          {station.ratings.Eugene != null && <span>Eugene: {station.ratings.Eugene}</span>}
          {station.ratings.Thomas != null && <span>Thomas: {station.ratings.Thomas}</span>}
          <span className="font-medium text-zinc-700">Total: {station.placePoints}</span>
        </div>
      )}

      {station.link && (
        <a
          href={station.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-xs text-blue-600 hover:underline"
        >
          View on map &rarr;
        </a>
      )}
    </div>
  );
}
