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
  stations: Station[];
  winner?: Participant;
  totalScores?: {
    Thomas?: number;
    Derhui?: number;
    Eugene?: number;
  };
};

export type LifetimeRecord = {
  participant: Participant;
  totalPoints: number;
  wins: number;
  feastsPlayed: number;
};
