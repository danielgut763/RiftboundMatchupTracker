import type { AppData, Deck, Matchup } from "./types";
import { supabase } from "./supabase";
import { cleanDeck, cleanMatchup, isCardId, isUuid } from "./validate";
import { emptyData } from "./store";

const PAGE = 1000;
const CHUNK = 50;

function db() {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

async function fetchAll<T>(table: "decks" | "matchups", columns: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from(table)
      .select(columns)
      .order(table === "decks" ? "id" : "deck_id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export async function pullAll(): Promise<AppData> {
  const [deckRows, muRows] = await Promise.all([
    fetchAll<{ id: string; data: unknown }>("decks", "id,data"),
    fetchAll<{ deck_id: string; opp_id: string; data: unknown }>("matchups", "deck_id,opp_id,data"),
  ]);
  const out = emptyData();
  for (const r of deckRows) {
    if (!isUuid(r.id)) continue;
    const deck = cleanDeck({ ...(r.data as object), id: r.id });
    if (deck) out.decks.push(deck);
  }
  const ids = new Set(out.decks.map((d) => d.id));
  for (const r of muRows) {
    if (!ids.has(r.deck_id) || !isCardId(r.opp_id)) continue;
    const mu = cleanMatchup(r.data);
    if (mu) out.matchups[`${r.deck_id}|${r.opp_id}`] = mu;
  }
  out.selectedDeckId = out.decks[0]?.id ?? null;
  return out;
}

const ser = (v: unknown) => JSON.stringify(v);

function deckPayload(d: Deck) {
  const { id: _id, ...rest } = d;
  void _id;
  return rest;
}

function chunks<T>(arr: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += CHUNK) out.push(arr.slice(i, i + CHUNK));
  return out;
}

export async function pushDiff(userId: string, prev: AppData, next: AppData): Promise<void> {
  const client = db();
  const prevDecks = new Map(prev.decks.map((d) => [d.id, d]));
  const nextIds = new Set(next.decks.map((d) => d.id));

  const removed = prev.decks.filter((d) => !nextIds.has(d.id)).map((d) => d.id);
  for (const part of chunks(removed)) {
    const { error } = await client.from("decks").delete().in("id", part);
    if (error) throw error;
  }

  const changedDecks = next.decks.filter((d) => ser(prevDecks.get(d.id)) !== ser(d));
  for (const part of chunks(changedDecks)) {
    const rows = part.map((d) => ({ id: d.id, user_id: userId, data: deckPayload(d) }));
    const { error } = await client.from("decks").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  const changedMu: [string, Matchup][] = Object.entries(next.matchups).filter(
    ([k, v]) => nextIds.has(k.split("|")[0]) && ser(prev.matchups[k]) !== ser(v),
  );
  for (const part of chunks(changedMu)) {
    const rows = part.map(([k, v]) => {
      const [deck_id, opp_id] = k.split("|");
      return { deck_id, opp_id, user_id: userId, data: v };
    });
    const { error } = await client.from("matchups").upsert(rows, { onConflict: "deck_id,opp_id" });
    if (error) throw error;
  }

  for (const k of Object.keys(prev.matchups)) {
    const [deckId, opp] = k.split("|");
    if (k in next.matchups || !nextIds.has(deckId)) continue;
    const { error } = await client.from("matchups").delete().eq("deck_id", deckId).eq("opp_id", opp);
    if (error) throw error;
  }
}

export async function deleteAccount(): Promise<void> {
  const { error } = await db().rpc("delete_my_account");
  if (error) throw error;
}
