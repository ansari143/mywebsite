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
  idLeague?: string;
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

function getApiBaseUrl(): string {
  return process.env.SPORTS_API_BASE_URL?.trim() || DEFAULT_BASE_URL;
}

let warnedAboutTestKey = false;

function getApiKey(): string {
  const key = process.env.SPORTS_API_KEY?.trim();
  if (key) return key;

  // "3" is TheSportsDB's shared test key: heavily rate-limited with partial data.
  if (!warnedAboutTestKey && process.env.NODE_ENV === "production") {
    warnedAboutTestKey = true;
    console.warn("[sports] SPORTS_API_KEY is not set; falling back to the public test key.");
  }
  return "3";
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

    // Throw instead of returning [] so outages surface as "unavailable", not "no matches".
    if (!response.ok) {
      throw new Error(`TheSportsDB ${path} responded ${response.status}`);
    }

    const payload = (await response.json()) as TheSportsDbResponse;
    return payload.events ?? payload.event ?? [];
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

  return normalizeLeagueEvents(events, sport);
}

async function getTodayEventsBySport(sport: SportKey): Promise<SportsEvent[]> {
  const { sportsDbName } = SPORTS_META[sport];
  const today = currentDateString();
  const events = await fetchSportsDb(
    `eventsday.php?d=${today}&s=${encodeURIComponent(sportsDbName)}`,
    60,
  );

  return normalizeLeagueEvents(events, sport);
}

// Live and day endpoints return every league for a sport (e.g. Australian NBL under
// "Basketball"), so keep only the leagues this sport page covers.
function normalizeLeagueEvents(events: TheSportsDbEvent[], sport: SportKey): SportsEvent[] {
  const { leagueIds } = SPORTS_META[sport];
  return events
    .filter((event) => event.idLeague && leagueIds.includes(event.idLeague))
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

// Loads each sport independently so one failing league does not blank the whole feed.
// Throws only when every sport failed.
async function collectBySport(
  sport: SportKey | undefined,
  loader: (key: SportKey) => Promise<SportsEvent[]>,
): Promise<SportsEvent[]> {
  const settled = await Promise.allSettled(resolveSports(sport).map(loader));
  const failures = settled.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  const events = settled.flatMap((r) => (r.status === "fulfilled" ? r.value : []));

  if (failures.length === settled.length) {
    throw failures[0].reason;
  }
  for (const failure of failures) {
    console.error("[sports] partial feed failure:", failure.reason);
  }
  return dedupeEvents(events);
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
  // These throw when every source fails; provider.ts turns that into an "unavailable" feed.
  async getLiveEvents(sport?: SportKey): Promise<SportsFeed> {
    const events = await collectBySport(sport, getLiveEventsBySport);
    return buildFeed(sortByStartTime(events, "asc"), "No live games right now. Check today's fixtures below.");
  }

  async getTodayMatches(sport?: SportKey): Promise<SportsFeed> {
    const events = await collectBySport(sport, getTodayEventsBySport);
    return buildFeed(sortByStartTime(events, "asc"), "No scheduled games found for today.");
  }

  async getLatestResults(sport?: SportKey): Promise<SportsFeed> {
    const events = await collectBySport(sport, getLatestBySport);
    return buildFeed(sortByStartTime(events, "desc"), "No recent results are available right now.");
  }

  async getUpcomingMatches(sport?: SportKey): Promise<SportsFeed> {
    const events = await collectBySport(sport, getUpcomingBySport);
    return buildFeed(sortByStartTime(events, "asc"), "No upcoming fixtures available at the moment.");
  }
}
