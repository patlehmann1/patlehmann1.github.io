import statsData from "@/content/discgolf/stats.json";

export interface DiscGolfPlayer {
  name: string;
  pdgaNumber: string;
  classification: string;
  rating: number | null;
  ratingDate: string | null;
}

export interface DiscGolfSeason {
  year: number;
  division: string;
  divisionCode: string;
  events: number | null;
  ratedRounds: number | null;
  points: number | null;
  rating: number | null;
}

/** Ratings of every US player in the same division and year, grouped into bins */
export interface DiscGolfField {
  year: number;
  division: string;
  players: number;
  lowerRated: number;
  rating: number;
  binSize: number;
  bins: { min: number; count: number }[];
}

export interface RatingEntry {
  date: string;
  rating: number;
  rounds: number | null;
}

export interface DiscGolfStats {
  player: DiscGolfPlayer | null;
  seasons: DiscGolfSeason[];
  field: DiscGolfField | null;
  ratingHistory: RatingEntry[];
}

export function formatNumber(value: number | null) {
  return value === null ? "-" : value.toLocaleString("en-US");
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function getDiscGolfStats(): DiscGolfStats {
  return statsData as DiscGolfStats;
}
