import { NextResponse } from "next/server";
import { getSportsResultsFeed, parseSportParam } from "@/lib/sports/provider";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sport = parseSportParam(url.searchParams.get("sport") ?? undefined);
  const feed = await getSportsResultsFeed(sport);
  return NextResponse.json(feed);
}
