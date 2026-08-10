import type { SportKey, SportsEvent, SportsFeed, SportsProvider } from "@/lib/sports/types";

const DEFAULT_BASE_URL = "https://www.thesportsdb.com/api/v1/json";

const SPORTS_META: Record<
  SportKey,
  { sportsDbName: string; leagueIds: string[]; label: string }
> = {
  football: {
    sportsDbName: "Soccer",
    label: "Soccer (Global Football)",
    leagueIds: ["4328", "4335", "4480"],
  },
  nfl: {
    sportsDbName: "American Football",
    label: "American Football (NFL)",
    leagueIds: ["4391"],
  },
  mlb: {
    sportsDbName: "Baseball",
    label: "MLB",
    leagueIds: ["4424"],
  },
  nba: {
    sportsDbName: "Basketball",
    label: "NBA",
    leagueIds: ["4387"],
  },
  nhl: {
    sportsDbName: "Ice Hockey",
    label: "NHL",
    leagueIds: ["4380"],
  },
};

type TheSportsDbEvent = {
  idEvent?: string;
  strSport?: string;
  strLeague?: string;
  strHomeTeam?: string;
  strAwayTeam?: string;
  intHomeScore?: string | number | null;
  intAwayScore?: string | number | null;
  strStatus?: string;
  strTimestamp?: string;
  dateEvent?: string;
  strTime?: string;
  strThumb?: string;
};

type TheSportsDbResponse = {
  events?: TheSportsDbEvent[] | null;
  event?: TheSportsDbEvent[] | null;
};

const FALLBACK_ERROR_MESSAGE =
  "Sports data is temporarily unavailable. Please check again shortly.";

function getApiBaseUrl(): string {
  return process.env.SPORTS_API_BASE_URL?.trim() || DEFAULT_BASE_URL;
}

function getApiKey(): string {
  return process.env.SPORTS_API_KEY?.trim() || "3";
}

function toIsoDate(dateValue?: string, timeValue?: string): string | null {
  if (!dateValue) {
    return null;
  }

  if (timeValue) {
    const normalizedTime = timeValue.length === 5 ? `${timeValue}:00` : timeValue;
    const composed = new Date(`${dateValue}T${normalizedTime}Z`);
    if (!Number.isNaN(composed.getTime())) {
      return composed.toISOString();
    }
  }

  const dateOnly = new Date(`${dateValue}T00:00:00Z`);
  if (!Number.isNaN(dateOnly.getTime())) {
    return dateOnly.toISOString();
  }

  return null;
}

function normalizeEvent(event: TheSportsDbEvent, sport: SportKey): SportsEvent | null {
  if (!event.idEvent || !event.strHomeTeam || !event.strAwayTeam) {
    return null;
  }

  const startTime = event.strTimestamp ?? toIsoDate(event.dateEvent, event.strTime);
  const date = event.dateEvent ?? (startTime ? startTime.slice(0, 10) : "");

  if (!date) {
    return null;
  }

  return {
    id: event.idEvent,
    sport,
    league: event.strLeague ?? SPORTS_META[sport].label,
    homeTeam: event.strHomeTeam,
    awayTeam: event.strAwayTeam,
    homeScore: event.intHomeScore ?? null,
    awayScore: event.intAwayScore ?? null,
    status: event.strStatus ?? "Scheduled",
    startTime: startTime ?? null,
    date,
    thumbnail: event.strThumb ?? null,
  };
}

async function fetchSportsDb(
  path: string,
  revalidateSeconds: number,
): Promise<TheSportsDbEvent[]> {
  const apiBase = getApiBaseUrl();
  const apiKey = getApiKey();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${apiBase}/${apiKey}/${path}`, {
      signal: controller.signal,
      next: { revalidate: revalidateSeconds },
    });

    if (!response.ok) {
      return [];
    }

    const payload = (await response.json()) as TheSportsDbResponse;
    return payload.events ?? payload.event ?? [];
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function sortByStartTime(events: SportsEvent[], direction: "asc" | "desc" = "asc"): SportsEvent[] {
  const copy = [...events];
  copy.sort((a, b) => {
    const aTime = a.startTime ? new Date(a.startTime).getTime() : Number.NaN;
    const bTime = b.startTime ? new Date(b.startTime).getTime() : Number.NaN;

    if (Number.isNaN(aTime) && Number.isNaN(bTime)) return 0;
    if (Number.isNaN(aTime)) return 1;
    if (Number.isNaN(bTime)) return -1;
    return direction === "asc" ? aTime - bTime : bTime - aTime;
  });
  return copy;
}

function dedupeEvents(events: SportsEvent[]): SportsEvent[] {
  const map = new Map<string, SportsEvent>();
  for (const event of events) {
    map.set(event.id, event);
  }
  return Array.from(map.values());
}

function currentDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

async function loadLeagueEvents(
  endpoint: "eventspastleague.php" | "eventsnextleague.php",
  sport: SportKey,
  revalidateSeconds: number,
): Promise<SportsEvent[]> {
  const { leagueIds } = SPORTS_META[sport];
  const allEvents = await Promise.all(
    leagueIds.map(async (leagueId) => {
      const events = await fetchSportsDb(`${endpoint}?id=${leagueId}`, revalidateSeconds);
      return events
        .map((event) => normalizeEvent(event, sport))
        .filter((event): event is SportsEvent => Boolean(event));
    }),
  );

  return dedupeEvents(allEvents.flat());
}

async function getLiveEventsBySport(sport: SportKey): Promise<SportsEvent[]> {
  const { sportsDbName } = SPORTS_META[sport];
  const events = await fetchSportsDb(
    `livescore.php?s=${encodeURIComponent(sportsDbName)}`,
    60,
  );

  return events
    .map((event) => normalizeEvent(event, sport))
    .filter((event): event is SportsEvent => Boolean(event));
}

async function getTodayEventsBySport(sport: SportKey): Promise<SportsEvent[]> {
  const { sportsDbName } = SPORTS_META[sport];
  const today = currentDateString();
  const events = await fetchSportsDb(
    `eventsday.php?d=${today}&s=${encodeURIComponent(sportsDbName)}`,
    60,
  );

  return events
    .map((event) => normalizeEvent(event, sport))
    .filter((event): event is SportsEvent => Boolean(event));
}

async function getLatestBySport(sport: SportKey): Promise<SportsEvent[]> {
  const events = await loadLeagueEvents("eventspastleague.php", sport, 300);
  return sortByStartTime(events, "desc").slice(0, 20);
}

async function getUpcomingBySport(sport: SportKey): Promise<SportsEvent[]> {
  const events = await loadLeagueEvents("eventsnextleague.php", sport, 900);
  return sortByStartTime(events, "asc").slice(0, 20);
}

function buildFeed(events: SportsEvent[], emptyMessage: string): SportsFeed {
  if (events.length === 0) {
    return {
      events: [],
      message: emptyMessage,
    };
  }

  return { events };
}

function resolveSports(sport?: SportKey): SportKey[] {
  if (sport) {
    return [sport];
  }
  return ["football", "nfl", "mlb", "nba", "nhl"];
}

export function isSportKey(value: string): value is SportKey {
  return ["football", "nfl", "mlb", "nba", "nhl"].includes(value);
}

export function getSportLabel(sport: SportKey): string {
  return SPORTS_META[sport].label;
}

export class TheSportsDbProvider implements SportsProvider {
  async getLiveEvents(sport?: SportKey): Promise<SportsFeed> {
    try {
      const eventsBySport = await Promise.all(resolveSports(sport).map((key) => getLiveEventsBySport(key)));
      const events = sortByStartTime(dedupeEvents(eventsBySport.flat()), "asc");
      return buildFeed(events, "No live games right now. Check today's fixtures below.");
    } catch {
      return {
        events: [],
        message: FALLBACK_ERROR_MESSAGE,
        unavailable: true,
      };
    }
  }

  async getTodayMatches(sport?: SportKey): Promise<SportsFeed> {
    try {
      const eventsBySport = await Promise.all(resolveSports(sport).map((key) => getTodayEventsBySport(key)));
      const events = sortByStartTime(dedupeEvents(eventsBySport.flat()), "asc");
      return buildFeed(events, "No scheduled games found for today.");
    } catch {
      return {
        events: [],
        message: FALLBACK_ERROR_MESSAGE,
        unavailable: true,
      };
    }
  }

  async getLatestResults(sport?: SportKey): Promise<SportsFeed> {
    try {
      const eventsBySport = await Promise.all(resolveSports(sport).map((key) => getLatestBySport(key)));
      const events = sortByStartTime(dedupeEvents(eventsBySport.flat()), "desc");
      return buildFeed(events, "No recent results are available right now.");
    } catch {
      return {
        events: [],
        message: FALLBACK_ERROR_MESSAGE,
        unavailable: true,
      };
    }
  }

  async getUpcomingMatches(sport?: SportKey): Promise<SportsFeed> {
    try {
      const eventsBySport = await Promise.all(resolveSports(sport).map((key) => getUpcomingBySport(key)));
      const events = sortByStartTime(dedupeEvents(eventsBySport.flat()), "asc");
      return buildFeed(events, "No upcoming fixtures available at the moment.");
    } catch {
      return {
        events: [],
        message: FALLBACK_ERROR_MESSAGE,
        unavailable: true,
      };
    }
  }
}
