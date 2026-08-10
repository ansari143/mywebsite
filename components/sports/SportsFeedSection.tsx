import MatchCard from "@/components/sports/MatchCard";
import SportsEmptyState from "@/components/sports/SportsEmptyState";
import SportsErrorState from "@/components/sports/SportsErrorState";
import SportsSectionHeader from "@/components/sports/SportsSectionHeader";
import type { SportsFeed } from "@/lib/sports/types";

type SportsFeedSectionProps = {
  title: string;
  subtitle?: string;
  feed: SportsFeed;
  variant?: "schedule" | "result" | "live";
  limit?: number;
};

export default function SportsFeedSection({
  title,
  subtitle,
  feed,
  variant = "schedule",
  limit = 8,
}: SportsFeedSectionProps) {
  return (
    <section className="site-section">
      <SportsSectionHeader title={title} subtitle={subtitle} />

      {feed.unavailable ? (
        <SportsErrorState message={feed.message} />
      ) : feed.events.length === 0 ? (
        <SportsEmptyState message={feed.message || "No matches available right now."} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {feed.events.slice(0, limit).map((event) => (
            <MatchCard key={event.id} event={event} variant={variant} />
          ))}
        </div>
      )}
    </section>
  );
}
