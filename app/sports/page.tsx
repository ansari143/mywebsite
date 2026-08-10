import type { Metadata } from "next";
import SportsCategoryCardGrid from "@/components/sports/SportsCategoryCard";
import SportsFeedSection from "@/components/sports/SportsFeedSection";
import SportsHero from "@/components/sports/SportsHero";
import SportsNavigation from "@/components/sports/SportsNavigation";
import {
  getLiveSportsFeed,
  getSportsResultsFeed,
  getTodaySportsFeed,
  getUpcomingSportsFeed,
} from "@/lib/sports/provider";

export const metadata: Metadata = {
  title: "Nisha Global Sports | Live Scores, Results & Upcoming Matches",
  description:
    "Follow live sports scores, today's games, latest results and upcoming fixtures across Soccer (global football), American Football (NFL), MLB, NBA and NHL on Nisha Global Sports.",
  alternates: {
    canonical: "https://www.nishaglobaleducation.com/sports",
  },
  openGraph: {
    title: "Nisha Global Sports | Live Scores, Results & Upcoming Matches",
    description:
      "Follow live sports scores, today's games, latest results and upcoming fixtures across Soccer (global football), American Football (NFL), MLB, NBA and NHL on Nisha Global Sports.",
    url: "https://www.nishaglobaleducation.com/sports",
    siteName: "Nisha Global",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Nisha Global Sports",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nisha Global Sports | Live Scores, Results & Upcoming Matches",
    description:
      "Follow live sports scores, today's games, latest results and upcoming fixtures across Soccer (global football), American Football (NFL), MLB, NBA and NHL on Nisha Global Sports.",
    images: ["/logo.png"],
  },
};

export default async function SportsPage() {
  const [liveFeed, todayFeed, latestResultsFeed, upcomingFeed] = await Promise.all([
    getLiveSportsFeed(),
    getTodaySportsFeed(),
    getSportsResultsFeed(),
    getUpcomingSportsFeed(),
  ]);

  return (
    <div className="site-page">
      <SportsHero
        title="NISHA GLOBAL SPORTS"
        subtitle="Live Scores • Results • Fixtures • Sports News"
        description="Track live games, today's fixtures, latest results, and upcoming schedules across Soccer (global football), American Football (NFL), MLB, NBA, and NHL."
      />

      <SportsNavigation />

      <SportsFeedSection
        title="Live Now"
        subtitle="Real-time events returned by the active sports provider"
        feed={liveFeed}
        variant="live"
      />

      <SportsFeedSection
        title="Today's Matches"
        subtitle="Competition, teams, kickoff time, and current game status"
        feed={todayFeed}
        variant="schedule"
      />

      <SportsFeedSection
        title="Latest Results"
        subtitle="Recently completed games and final scores"
        feed={latestResultsFeed}
        variant="result"
      />

      <SportsFeedSection
        title="Upcoming Matches"
        subtitle="Upcoming fixtures across Soccer, American Football (NFL), MLB, NBA, and NHL"
        feed={upcomingFeed}
        variant="schedule"
      />

      <SportsCategoryCardGrid />
    </div>
  );
}
