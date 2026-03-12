import { getCompetitiveFeasts, getLifetimeLeague, getBestDish, getWorstDish, getLineColor, getCityFlag } from "@/lib/feasts";
import Link from "next/link";

export default function StatsPage() {
  const competitive = getCompetitiveFeasts();
  const league = getLifetimeLeague();

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-2">Stats</h1>
      <p className="text-zinc-500 mb-8">Lifetime league and per-feast highlights.</p>

      {/* Lifetime League */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">Lifetime League</h2>
        <p className="text-sm text-zinc-500 mb-4">
          Accumulated scores across all competitive feasts. Lower total score is better (1 = top-ranked).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-zinc-200 rounded-lg">
            <thead>
              <tr className="bg-zinc-50">
                <th className="text-left p-3 font-medium">Rank</th>
                <th className="text-left p-3 font-medium">Participant</th>
                <th className="text-center p-3 font-medium">Wins</th>
                <th className="text-center p-3 font-medium">Feasts Played</th>
                <th className="text-center p-3 font-medium">Total Score</th>
              </tr>
            </thead>
            <tbody>
              {league.map((record, i) => (
                <tr key={record.participant} className={`border-t border-zinc-100 ${i === 0 ? "bg-amber-50" : ""}`}>
                  <td className="p-3">
                    {i === 0 ? "🏆" : i + 1}
                  </td>
                  <td className="p-3 font-medium">{record.participant}</td>
                  <td className="p-3 text-center">{record.wins}</td>
                  <td className="p-3 text-center">{record.feastsPlayed}</td>
                  <td className="p-3 text-center font-semibold">{record.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Winners per feast */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">Feast Winners</h2>
        <div className="space-y-3">
          {competitive.map((feast) => {
            const color = getLineColor(feast.id);
            const flag = getCityFlag(feast.city);
            return (
              <Link
                key={feast.id}
                href={`/feast/${feast.id}`}
                className="flex items-center justify-between border border-zinc-200 rounded-lg p-4 hover:border-zinc-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                  <span className="font-medium">{feast.name}</span>
                  <span>{flag}</span>
                </div>
                {feast.winner ? (
                  <span className="text-sm font-medium text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
                    🏆 {feast.winner}
                  </span>
                ) : (
                  <span className="text-sm text-zinc-500">Incomplete</span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Per-feast highlights */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Dish Highlights</h2>
        <p className="text-sm text-zinc-500 mb-4">Best and worst rated dish per feast.</p>
        <div className="space-y-4">
          {competitive.map((feast) => {
            const best = getBestDish(feast);
            const worst = getWorstDish(feast);
            if (!best && !worst) return null;
            return (
              <div key={feast.id} className="border border-zinc-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: getLineColor(feast.id) }}
                  />
                  <span className="font-semibold text-sm">{feast.name}</span>
                  <span className="text-sm">{getCityFlag(feast.city)}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {best && (
                    <div className="bg-green-50 rounded-md p-3">
                      <div className="text-xs font-medium text-green-800 mb-1">Best</div>
                      <div className="text-sm font-medium">{best.selection}</div>
                      <div className="text-xs text-green-700">
                        {best.station} · by {best.picker} · score {best.placePoints}
                      </div>
                    </div>
                  )}
                  {worst && (
                    <div className="bg-red-50 rounded-md p-3">
                      <div className="text-xs font-medium text-red-800 mb-1">Worst</div>
                      <div className="text-sm font-medium">{worst.selection}</div>
                      <div className="text-xs text-red-700">
                        {worst.station} · by {worst.picker} · score {worst.placePoints}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
