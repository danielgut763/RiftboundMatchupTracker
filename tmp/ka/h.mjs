import{createRequire}from'module';const require=createRequire(import.meta.url);

// ../../api/keepalive.ts
import { timingSafeEqual } from "node:crypto";
var TIMEOUT_MS = 1e4;
var HOST = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;
function authorized(request, secret) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
async function GET(request) {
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
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    return Response.json({ ok: res.ok, status: res.status }, { status: res.ok ? 200 : 502 });
  } catch {
    return Response.json({ ok: false, error: "request failed" }, { status: 502 });
  }
}

// h.ts
var calls = [];
globalThis.fetch = async (u, init) => {
  calls.push([u, init.method, init.headers.apikey]);
  return new Response('"2026-12-20T09:00:00Z"', { status: 200 });
};
var req = (auth) => new Request("https://x/api/keepalive", { headers: auth ? { authorization: auth } : {} });
var show = async (label, r) => console.log(label.padEnd(28), r.status, await r.text());
process.env.VITE_SUPABASE_URL = "https://abcd1234.supabase.co";
process.env.VITE_SUPABASE_ANON_KEY = "anon";
delete process.env.CRON_SECRET;
await show("no CRON_SECRET configured", await GET(req("Bearer x")));
process.env.CRON_SECRET = "s3cret";
await show("no auth header", await GET(req()));
await show("wrong secret", await GET(req("Bearer nope")));
await show("wrong length", await GET(req("Bearer s3cret-and-more")));
await show("correct secret", await GET(req("Bearer s3cret")));
console.log("fetch calls:", JSON.stringify(calls));
process.env.VITE_SUPABASE_URL = "https://evil.example.com";
await show("bad host", await GET(req("Bearer s3cret")));
process.env.VITE_SUPABASE_URL = "https://abcd1234.supabase.co";
globalThis.fetch = async () => new Response("err", { status: 401 });
await show("supabase 401", await GET(req("Bearer s3cret")));
globalThis.fetch = async () => {
  throw new Error("boom");
};
await show("network error", await GET(req("Bearer s3cret")));
