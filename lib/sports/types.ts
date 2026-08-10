export type SportKey = "football" | "nfl" | "mlb" | "nba" | "nhl";

export interface SportsEvent {
  id: string;
  sport: SportKey;
  league: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: string | number | null;
  awayScore?: string | number | null;
  status: string;
  startTime?: string | null;
  date: string;
  thumbnail?: string | null;
}

export interface SportsFeed {
  events: SportsEvent[];
  message?: string;
  unavailable?: boolean;
}

export interface SportsProvider {
  getLiveEvents(sport?: SportKey): Promise<SportsFeed>;
  getTodayMatches(sport?: SportKey): Promise<SportsFeed>;
  getLatestResults(sport?: SportKey): Promise<SportsFeed>;
  getUpcomingMatches(sport?: SportKey): Promise<SportsFeed>;
}
