import type { TelegramMedia, StationMedia } from "./types";
import rawMedia from "@/data/telegram-media.json";

const telegramMedia = rawMedia as TelegramMedia;

export function getStationMedia(
  feastId: string,
  stationName: string
): StationMedia | null {
  return telegramMedia[feastId]?.stations[stationName] ?? null;
}

export function hasFeastMedia(feastId: string): boolean {
  return !!telegramMedia[feastId];
}
