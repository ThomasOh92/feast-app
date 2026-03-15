import Link from "next/link";
import { feasts, getCityFlag, getLineColor, getCompetitiveFeasts, getNonCompetitiveFeasts } from "@/lib/feasts";

export default function Home() {
  const competitive = getCompetitiveFeasts();
  const nonCompetitive = getNonCompetitiveFeasts();

  return (
    <div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Feast History</h1>
        <p className="text-zinc-500 text-lg">
          The epic food adventures of Thomas, Derhui, and Eugene across transit lines around the world.
        </p>
      </div>

      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-6">Competitive Feasts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {competitive.map((feast) => (
            <FeastCard key={feast.id} feast={feast} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Origins</h2>
        <p className="text-zinc-500 text-sm mb-6">
          Before the competition — where it all began.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nonCompetitive.map((feast) => (
            <FeastCard key={feast.id} feast={feast} />
          ))}
        </div>
      </section>
    </div>
  );
}

function FeastCard({ feast }: { feast: typeof feasts[number] }) {
  const color = getLineColor(feast.id);
  const flag = getCityFlag(feast.city);

  return (
    <Link
      href={`/feast/${feast.id}`}
      className="block border border-zinc-200 rounded-lg p-5 hover:border-zinc-400 transition-colors group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="font-semibold">{feast.name}</span>
        </div>
        <span className="text-lg">{flag}</span>
      </div>

      <div className="text-sm text-zinc-500 mb-2">
        {feast.stations.length} stations · {feast.city}
        {feast.date && (
          <>
            {" · "}
            {new Date(feast.date + "T00:00:00").toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </>
        )}
      </div>

      {feast.competitive && feast.winner && (
        <div className="inline-flex items-center gap-1.5 text-sm bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full">
          <span>🏆</span>
          <span className="font-medium">{feast.winner}</span>
        </div>
      )}

      {feast.competitive && !feast.winner && (
        <div className="inline-flex items-center gap-1.5 text-sm bg-zinc-100 text-zinc-500 px-2.5 py-1 rounded-full">
          Incomplete data
        </div>
      )}

      {!feast.competitive && (
        <div className="inline-flex items-center gap-1.5 text-sm bg-zinc-100 text-zinc-500 px-2.5 py-1 rounded-full">
          Non-competitive
        </div>
      )}
    </Link>
  );
}
