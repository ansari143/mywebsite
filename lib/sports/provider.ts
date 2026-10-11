import { unstable_cache } from "next/cache";
import { TheSportsDbProvider, isSportKey } from "@/lib/sports/thesportsdb";
import type { SportKey, SportsFeed, SportsProvider } from "@/lib/sports/types";

const FALLBACK_MESSAGE =
  "Sports data is temporarily unavailable. Please check again shortly.";

let providerInstance: SportsProvider | null = null;

function createProvider(): SportsProvider {
  const configuredProvider = process.env.SPORTS_API_PROVIDER?.trim().toLowerCase() ?? "thesportsdb";

  if (configuredProvider === "thesportsdb") {
    return new TheSportsDbProvider();
  }

  return new TheSportsDbProvider();
}

export function getSportsProvider(): SportsProvider {
  if (!providerInstance) {
    providerInstance = createProvider();
  }

  return providerInstance;
}

// The fallback wraps the cache rather than living inside it: a thrown error is never
// cached, so the next request retries, and a failed background revalidation keeps
// serving the last good feed.
function withGracefulFallback(loader: () => Promise<SportsFeed>): Promise<SportsFeed> {
  return loader().catch((error: unknown) => {
    console.error("[sports] feed unavailable:", error);
    return {
      events: [],
      message: FALLBACK_MESSAGE,
      unavailable: true,
    };
  });
}

const cachedLiveEvents = unstable_cache(
  async (sport?: SportKey) => getSportsProvider().getLiveEvents(sport),
  ["sports-live"],
  { revalidate: 60 },
);

const cachedTodayEvents = unstable_cache(
  async (sport?: SportKey) => getSportsProvider().getTodayMatches(sport),
  ["sports-today"],
  { revalidate: 60 },
);

const cachedResults = unstable_cache(
  async (sport?: SportKey) => getSportsProvider().getLatestResults(sport),
  ["sports-results"],
  { revalidate: 300 },
);

const cachedUpcoming = unstable_cache(
  async (sport?: SportKey) => getSportsProvider().getUpcomingMatches(sport),
  ["sports-upcoming"],
  { revalidate: 900 },
);

export async function getLiveSportsFeed(sport?: SportKey): Promise<SportsFeed> {
  return withGracefulFallback(() => cachedLiveEvents(sport));
}

export async function getTodaySportsFeed(sport?: SportKey): Promise<SportsFeed> {
  return withGracefulFallback(() => cachedTodayEvents(sport));
}

export async function getSportsResultsFeed(sport?: SportKey): Promise<SportsFeed> {
  return withGracefulFallback(() => cachedResults(sport));
}

export async function getUpcomingSportsFeed(sport?: SportKey): Promise<SportsFeed> {
  return withGracefulFallback(() => cachedUpcoming(sport));
}

export function parseSportParam(value?: string): SportKey | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.toLowerCase();

  // Alias for US visitors who search for soccer directly.
  if (normalized === "soccer") {
    return "football";
  }

  return isSportKey(normalized) ? normalized : undefined;
}
