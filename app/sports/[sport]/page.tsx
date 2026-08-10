import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SportsFeedSection from "@/components/sports/SportsFeedSection";
import SportsHero from "@/components/sports/SportsHero";
import SportsNavigation from "@/components/sports/SportsNavigation";
import {
  getLiveSportsFeed,
  getSportsResultsFeed,
  getTodaySportsFeed,
  getUpcomingSportsFeed,
  parseSportParam,
} from "@/lib/sports/provider";
import { getSportLabel } from "@/lib/sports/thesportsdb";

type Props = {
  params: Promise<{ sport: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sport: sportSlug } = await params;
  const sport = parseSportParam(sportSlug);

  if (!sport) {
    return {
      title: "Sports | Nisha Global",
    };
  }

  const label = getSportLabel(sport);
  const canonicalSportSlug = sport === "football" ? "football" : sport;
  const pageUrl = `https://www.nishaglobaleducation.com/sports/${sport}`;
  const descriptionLabel =
    sport === "football" ? "Soccer (football outside USA)" : label;

  return {
    title: `${label} Scores & Fixtures | Nisha Global Sports`,
    description: `Track live ${descriptionLabel} matches, today's fixtures, latest results, and upcoming games on Nisha Global Sports.`,
    alternates: {
      canonical: `https://www.nishaglobaleducation.com/sports/${canonicalSportSlug}`,
    },
    openGraph: {
      title: `${label} Scores & Fixtures | Nisha Global Sports`,
      description: `Track live ${descriptionLabel} matches, today's fixtures, latest results, and upcoming games on Nisha Global Sports.`,
      url: `https://www.nishaglobaleducation.com/sports/${canonicalSportSlug}`,
      siteName: "Nisha Global",
      type: "website",
    },
  };
}

export default async function SportCategoryPage({ params }: Props) {
  const { sport: sportSlug } = await params;
  const sport = parseSportParam(sportSlug);

  if (!sport) {
    notFound();
  }

  const [liveFeed, todayFeed, latestResultsFeed, upcomingFeed] = await Promise.all([
    getLiveSportsFeed(sport),
    getTodaySportsFeed(sport),
    getSportsResultsFeed(sport),
    getUpcomingSportsFeed(sport),
  ]);

  const sportLabel = getSportLabel(sport);

  return (
    <div className="site-page">
      <SportsHero
        title={`NISHA GLOBAL SPORTS: ${sportLabel.toUpperCase()}`}
        subtitle="Live Scores • Results • Fixtures • Sports News"
        description={
          sport === "football"
            ? "Focused Soccer dashboard (football outside USA) with live updates, latest results, and upcoming fixtures."
            : `Focused ${sportLabel} dashboard with live updates, latest results, and upcoming fixtures.`
        }
      />

      <SportsNavigation activeSport={sport} />

      <SportsFeedSection title={`Live ${sportLabel} Now`} feed={liveFeed} variant="live" />
      <SportsFeedSection title={`Today's ${sportLabel} Matches`} feed={todayFeed} variant="schedule" />
      <SportsFeedSection title={`Latest ${sportLabel} Results`} feed={latestResultsFeed} variant="result" />
      <SportsFeedSection title={`Upcoming ${sportLabel} Matches`} feed={upcomingFeed} variant="schedule" />
    </div>
  );
}
