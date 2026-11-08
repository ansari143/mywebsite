// Same-origin proxy to the Nisha Global Learning Assistant service (Python, /assistant).
// The browser never learns the service URL or the shared proxy secret. Only the learner
// endpoints are forwarded; admin endpoints are not reachable through this route.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ROUTES: Record<string, string[]> = { session: ["POST", "DELETE"], chat: ["POST"], "chat/stop": ["POST"] };
const MAX_BODY_BYTES = 4096;

function unavailable(status = 503) {
  return Response.json({ detail: "unavailable" }, { status, headers: { "cache-control": "no-store" } });
}

function sameOrigin(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

async function forward(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = path.join("/");
  const methods = ROUTES[target];
  if (!methods || !methods.includes(request.method)) return Response.json({ detail: "not found" }, { status: 404 });
  if (!sameOrigin(request)) return Response.json({ detail: "forbidden" }, { status: 403 });

  const base = process.env.ASSISTANT_SERVICE_URL;
  if (!base) return unavailable();

  const body = request.method === "POST" ? await request.text() : undefined;
  if (body && new TextEncoder().encode(body).length > MAX_BODY_BYTES) return Response.json({ detail: "too large" }, { status: 413 });

  const headers: Record<string, string> = { "content-type": "application/json", accept: request.headers.get("accept") ?? "application/json" };
  const session = request.headers.get("x-assistant-session");
  if (session && session.length <= 100) headers["x-assistant-session"] = session;
  if (process.env.ASSISTANT_PROXY_SECRET) headers["x-assistant-proxy-secret"] = process.env.ASSISTANT_PROXY_SECRET;
  const clientIp = (request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "").split(",")[0].trim();
  if (clientIp) headers["x-assistant-client-ip"] = clientIp.slice(0, 64);

  try {
    const upstream = await fetch(`${base.replace(/\/$/, "")}/v1/${target}`, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      // Stopping in the browser cancels the request to the service too.
      signal: request.signal,
    });
    if (upstream.status >= 500) return unavailable();
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
        // no-transform stops response compression from buffering the event stream, so
        // text appears as it is written and Stop takes effect immediately.
        "cache-control": "no-store, no-transform",
        "x-accel-buffering": "no",
      },
    });
  } catch {
    return unavailable();
  }
}

export { forward as POST, forward as DELETE };
