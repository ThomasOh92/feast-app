export type Participant = "Thomas" | "Derhui" | "Eugene";

export type Station = {
  number: number;
  station: string;
  selection: string;
  link?: string;
  notes?: string;
  picker: Participant | "Not Assigned" | "N/A" | "No IC";
  ratings: {
    Thomas?: number | null;
    Derhui?: number | null;
    Eugene?: number | null;
  };
  placePoints?: number;
};

export type Feast = {
  id: string;
  name: string;
  displayName: string;
  city: "Singapore" | "London" | "Tokyo";
  competitive: boolean;
  date?: string; // ISO date string "YYYY-MM-DD"
  stations: Station[];
  winner?: Participant;
  totalScores?: {
    Thomas?: number;
    Derhui?: number;
    Eugene?: number;
  };
};

export type StationMedia = {
  photos: string[];
  videos: string[];
  description: string;
  comments: { from: string; text: string; date: string }[];
};

export type TelegramMedia = {
  [feastId: string]: {
    stations: { [stationName: string]: StationMedia };
  };
};

export type LifetimeRecord = {
  participant: Participant;
  totalPoints: number;
  wins: number;
  feastsPlayed: number;
};
