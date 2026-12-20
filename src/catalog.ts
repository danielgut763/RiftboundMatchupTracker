import type { Card, Timing } from "./types";

const BULK_URL = "https://api.rifthunt.com/bulk/cards";
const CACHE_KEY = "rmt.catalog.v3";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface RawCard {
  id: string;
  oracleId: string;
  variant: string | null;
  cleanName: string;
  type: string;
  supertype: string | null;
  domains: string[];
  energy: number | null;
  might: number | null;
  power: number | null;
  text: string | null;
  tags: string[];
  rarity: string;
  set: string;
  imgUrl: string;
}

const IMG_OK = /^https:\/\/(images\.rifthunt\.com|cmsassets\.rgpub\.io)\//;
const safeImg = (u: string) => (typeof u === "string" && IMG_OK.test(u) ? u : "");

const TIMING_ORDER: Timing[] = ["hidden", "reaction", "action"];

function timingOf(text: string): Timing[] {
  const body = text
    .split("\n")
    .filter((l) => !/\[Add\]/.test(l))
    .join("\n");
  const found = new Set<Timing>();
  if (/^\[Hidden\]/.test(text)) found.add("hidden");
  if (/\[Reaction\]/.test(body)) found.add("reaction");
  if (/\[Action\]/.test(body)) found.add("action");
  return TIMING_ORDER.filter((k) => found.has(k));
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const variantRank = (v: string | null) => (v === "base" ? 0 : v === null ? 1 : 2);

function toCards(raw: RawCard[]): Card[] {
  const best = new Map<string, RawCard>();
  const codes = new Map<string, Set<string>>();
  for (const c of raw) {
    const m = /^([a-z]+)-(\d+)/.exec(c.id);
    if (m) {
      const set = codes.get(c.oracleId) ?? new Set<string>();
      set.add(`${m[1]}-${m[2]}`);
      codes.set(c.oracleId, set);
    }
    const cur = best.get(c.oracleId);
    if (!cur || variantRank(c.variant) < variantRank(cur.variant)) best.set(c.oracleId, c);
  }
  return [...best.values()].map((c) => {
    const [set, num] = c.id.split("-");
    const canUsePattern = variantRank(c.variant) < 2 && !c.id.includes("*");
    const img = canUsePattern
      ? `https://images.rifthunt.com/cards/small/front/${set}/${num}/${slug(c.cleanName)}.webp`
      : c.imgUrl;
    const text = c.text ?? "";
    return {
      oracleId: c.oracleId,
      name: c.cleanName,
      type: c.type,
      supertype: c.supertype,
      domains: c.domains,
      energy: c.energy,
      might: c.might,
      power: c.power,
      text,
      tags: c.tags,
      rarity: c.rarity,
      set: c.set,
      img: safeImg(img),
      imgFallback: safeImg(c.imgUrl),
      isHiddenCard: /^\[Hidden\]/.test(text),
      timing: timingOf(text),
      copyLimit: /only 1 card with this name/i.test(text)
        ? 1
        : /any number of cards named/i.test(text)
          ? 99
          : 3,
      codes: [...(codes.get(c.oracleId) ?? [])],
    };
  });
}

function readCache(): { fetched: number; cards: Card[] } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { fetched: number; cards: Card[] };
    if (!Array.isArray(parsed.cards) || parsed.cards.some((c) => !Array.isArray(c.timing))) return null;
    parsed.cards = parsed.cards.map((c) => ({ ...c, img: safeImg(c.img), imgFallback: safeImg(c.imgFallback) }));
    return parsed;
  } catch {
    return null;
  }
}

export async function loadCatalog(): Promise<Card[]> {
  const cached = readCache();
  if (cached && Date.now() - cached.fetched < CACHE_TTL_MS) return cached.cards;
  try {
    const res = await fetch(BULK_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { cards: RawCard[] };
    const cards = toCards(json.cards);
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ fetched: Date.now(), cards }));
    } catch {
      /* quota exceeded: keep working without cache */
    }
    return cards;
  } catch (err) {
    if (cached) return cached.cards;
    throw err;
  }
}

export const previewUrl = (c: Card) => c.img.replace("/cards/small/", "/cards/normal/");

export const champOf = (legend: Card) => legend.name.split(",")[0].trim().toLowerCase();

export function isLegalFor(card: Card, legend: Card | null): boolean {
  if (card.supertype === "Token") return false;
  if (!legend) return true;
  const allowed = new Set([...legend.domains.map((d) => d.toLowerCase()), "colorless"]);
  if (!card.domains.every((d) => allowed.has(d.toLowerCase()))) return false;
  if (card.supertype === "Signature") return card.tags.some((t) => t.toLowerCase() === champOf(legend));
  return true;
}

export const isChosenChampionCandidate = (card: Card, legend: Card | null) =>
  !!legend &&
  card.type === "Unit" &&
  card.supertype === "Champion" &&
  card.tags.some((t) => t.toLowerCase() === champOf(legend)) &&
  isLegalFor(card, legend);
