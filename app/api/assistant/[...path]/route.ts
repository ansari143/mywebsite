// The Nisha Global Learning Assistant API. Everything runs here, on the website itself;
// see lib/assistant/service.ts for the endpoints and docs/learning-assistant.md.

import { getAssistant } from "@/lib/assistant/runtime";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// An AI answer is limited to AI_STREAM_DEADLINE_SECONDS (60 s by default).
export const maxDuration = 120;

async function handle(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "false") return Response.json({ detail: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  const { path } = await params;
  try {
    const assistant = await getAssistant();
    return await assistant.handle(request, path.join("/"));
  } catch {
    return Response.json({ detail: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}

export { handle as GET, handle as POST };
