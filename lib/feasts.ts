import feastsData from "@/data/feasts.json";
import { Feast, Participant, LifetimeRecord, Station } from "./types";

export const feasts: Feast[] = feastsData as Feast[];

export function getFeastById(id: string): Feast | undefined {
  return feasts.find((f) => f.id === id);
}

export function getCompetitiveFeasts(): Feast[] {
  return feasts
    .filter((f) => f.competitive)
    .sort((a, b) => {
      // Most recent first; undated feasts go to the bottom
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return b.date.localeCompare(a.date);
    });
}

export function getNonCompetitiveFeasts(): Feast[] {
  return feasts.filter((f) => !f.competitive);
}

export function getBestDish(feast: Feast): Station | undefined {
  const scored = feast.stations.filter((s) => s.placePoints != null && s.placePoints > 0);
  if (scored.length === 0) return undefined;
  // Lower placePoints = better ranked
  return scored.sort((a, b) => (a.placePoints ?? 999) - (b.placePoints ?? 999))[0];
}

export function getWorstDish(feast: Feast): Station | undefined {
  const scored = feast.stations.filter((s) => s.placePoints != null && s.placePoints > 0);
  if (scored.length === 0) return undefined;
  return scored.sort((a, b) => (b.placePoints ?? 0) - (a.placePoints ?? 0))[0];
}

export function getLifetimeLeague(): LifetimeRecord[] {
  const participants: Participant[] = ["Thomas", "Derhui", "Eugene"];
  const records: LifetimeRecord[] = participants.map((p) => {
    let totalPoints = 0;
    let wins = 0;
    let feastsPlayed = 0;

    for (const feast of getCompetitiveFeasts()) {
      if (!feast.totalScores) continue;
      const score = feast.totalScores[p];
      if (score != null) {
        totalPoints += score;
        feastsPlayed++;
      }
      if (feast.winner === p) wins++;
    }

    return { participant: p, totalPoints, wins, feastsPlayed };
  });

  // Sort by totalPoints asc (lower = better)
  return records.sort((a, b) => a.totalPoints - b.totalPoints);
}

export function getCityFlag(city: string): string {
  switch (city) {
    case "Singapore": return "🇸🇬";
    case "London": return "🇬🇧";
    case "Tokyo": return "🇯🇵";
    default: return "🌍";
  }
}

export function getLineColor(id: string): string {
  switch (id) {
    case "purple-line": return "#9B30FF";
    case "downtown-line": return "#0354A6";
    case "tel-part-1": return "#9D5B25";
    case "ew-line": return "#009645";
    case "semi-circle": return "#FA9E0D";
    case "london-overground": return "#E86A10";
    case "ginza": return "#FF9500";
    default: return "#666";
  }
}
