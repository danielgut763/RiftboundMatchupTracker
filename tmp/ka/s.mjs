import { PGlite } from "@electric-sql/pglite";
import fs from "fs";
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.uid', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated; grant usage on schema public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
await db.exec(fs.readFileSync(process.argv[2], "utf8"));
await db.exec("set role anon");
console.log("anon keepalive():", JSON.stringify((await db.query("select public.keepalive() as t")).rows[0]));
try { await db.query("select * from public.decks"); } catch (e) { console.log("anon still blocked on decks:", e.message); }
await db.exec("reset role");
await db.exec(fs.readFileSync(process.argv[2], "utf8"));
console.log("schema re-run idempotent: OK");
