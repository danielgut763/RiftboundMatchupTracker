import { timingSafeEqual } from "node:crypto";

const TIMEOUT_MS = 10_000;
const HOST = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;

function authorized(request: Request, secret: string): boolean {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authorized(request, secret)) return new Response("Unauthorized", { status: 401 });

  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key || !HOST.test(url)) return Response.json({ ok: false, error: "not configured" }, { status: 500 });

  try {
    const res = await fetch(`${url}/rest/v1/rpc/keepalive`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return Response.json({ ok: res.ok, status: res.status }, { status: res.ok ? 200 : 502 });
  } catch {
    return Response.json({ ok: false, error: "request failed" }, { status: 502 });
  }
}
