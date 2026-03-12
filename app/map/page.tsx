"use client";

import dynamic from "next/dynamic";

const MrtMap = dynamic(() => import("@/components/MrtMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-500">
      Loading map...
    </div>
  ),
});

export default function MapPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-2">Singapore MRT Map</h1>
      <p className="text-zinc-500 mb-6">
        Stations visited during feasts are highlighted. Click a station for details.
      </p>
      <div className="flex gap-4 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <span>Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-zinc-300" />
          <span>Not yet visited</span>
        </div>
      </div>
      <MrtMap />
    </div>
  );
}
