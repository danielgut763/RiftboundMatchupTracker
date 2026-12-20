import type { Card, Deck, Section } from "./types";
import { isChosenChampionCandidate } from "./catalog";
import { newDeck } from "./store";
import { LIMITS, cleanText } from "./validate";
import type { Msg } from "./i18n";

export interface ImportResult {
  deck: Deck;
  unresolved: string[];
  notes: Msg[];
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`´]/g, "'")
    .replace(/\s*\((alternate art|overnumbered|signature|showcase|foil)\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();

type Target = "legend" | "champion" | "main" | "battlefields" | "runes" | "side";

const HEADERS: [RegExp, Target][] = [
  [/^legends?$/, "legend"],
  [/^(chosen champions?|champions?)$/, "champion"],
  [/^(main ?deck|main|deck)$/, "main"],
  [/^battlefields?$/, "battlefields"],
  [/^runes?( deck)?$/, "runes"],
  [/^(sideboard|side ?deck|side)$/, "side"],
];

const CARD_LINE = /^(\d+)\s*x?\s+(.+?)\s*$/i;
const CODE_SUFFIX = /\s*\(\s*([a-z]{2,4})-(\d{1,3})[a-z*]?(?:\s*\/\s*\d+)?\s*\)\s*$/i;
const CODE_ONLY = /^([a-z]{2,4})-(\d{1,3})(?:-\d+)?$/i;

export function parseDeckText(text: string, cards: Card[], fallbackName: string): ImportResult {
  const byName = new Map<string, Card>();
  const bySubtitle = new Map<string, Card[]>();
  const byCode = new Map<string, Card>();
  for (const c of cards) {
    byName.set(norm(c.name), c);
    for (const code of c.codes) byCode.set(code, c);
    if (c.type === "Legend" && c.name.includes(",")) {
      const sub = norm(c.name.slice(c.name.indexOf(",") + 1));
      bySubtitle.set(sub, [...(bySubtitle.get(sub) ?? []), c]);
    }
  }

  const resolve = (rawName: string): Card | null => {
    let name = rawName.trim();
    let code: string | null = null;
    const m = CODE_SUFFIX.exec(name);
    if (m) {
      code = `${m[1].toLowerCase()}-${m[2].padStart(3, "0")}`;
      name = name.replace(CODE_SUFFIX, "");
    }
    const direct = byName.get(norm(name));
    if (direct) return direct;
    if (code && byCode.has(code)) return byCode.get(code)!;
    const sub = bySubtitle.get(norm(name));
    if (sub?.length === 1) return sub[0];
    return null;
  };

  const deck = newDeck(fallbackName);
  const unresolved: string[] = [];
  const notes: Msg[] = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  let current: Target | null = null;
  let nameFromText: string | null = null;
  let sawHeader = false;
  let championSection: Card | null = null;

  const put = (section: Section, card: Card, n: number) => {
    deck[section][card.oracleId] = (deck[section][card.oracleId] ?? 0) + n;
  };

  for (const raw of lines) {
    if (!raw) continue;
    const header = raw.replace(/[:：]\s*$/, "").replace(/\s*\(\d+\)\s*$/, "").toLowerCase();
    const h = HEADERS.find(([re]) => re.test(header));
    if (h && !CARD_LINE.test(raw)) {
      current = h[1];
      sawHeader = true;
      continue;
    }

    const tokens = raw.split(/\s+/);
    if (tokens.length > 8 && tokens.every((t) => CODE_ONLY.test(t))) {
      for (const t of tokens) {
        const m = CODE_ONLY.exec(t)!;
        const card = byCode.get(`${m[1].toLowerCase()}-${m[2].padStart(3, "0")}`);
        if (!card) unresolved.push(t);
        else assign(card, 1);
      }
      continue;
    }

    const m = CARD_LINE.exec(raw);
    if (!m) {
      if (!sawHeader && !nameFromText) nameFromText = raw;
      continue;
    }
    const card = resolve(m[2]);
    if (!card) {
      unresolved.push(raw);
      continue;
    }
    assign(card, Number(m[1]));
  }

  function assign(card: Card, n: number) {
    if (card.type === "Legend") {
      deck.legendId = card.oracleId;
    } else if (card.type === "Battlefield") {
      put("battlefields", card, 1);
    } else if (card.type === "Rune") {
      put("runes", card, n);
    } else if (current === "champion") {
      if (!championSection) championSection = card;
      deck.champion = championSection.oracleId;
      if (n > 1) put("main", card, n - 1);
    } else if (current === "side") {
      put("side", card, n);
    } else {
      put("main", card, n);
    }
  }

  const legend = deck.legendId ? cards.find((c) => c.oracleId === deck.legendId) ?? null : null;
  if (!legend) notes.push({ key: "import.noLegend" });
  if (!deck.champion && legend) {
    const candidate = Object.keys(deck.main)
      .map((id) => cards.find((c) => c.oracleId === id)!)
      .find((c) => isChosenChampionCandidate(c, legend));
    if (candidate) {
      deck.main[candidate.oracleId] -= 1;
      if (deck.main[candidate.oracleId] <= 0) delete deck.main[candidate.oracleId];
      deck.champion = candidate.oracleId;
      notes.push({ key: "import.inferred", params: { name: candidate.name } });
    }
  }
  if (nameFromText) deck.name = cleanText(nameFromText, LIMITS.name).trim() || deck.name;
  return { deck, unresolved, notes };
}

export function exportDeckText(deck: Deck, byId: Map<string, Card>): string {
  const name = (id: string) => byId.get(id)?.name ?? id;
  const block = (title: string, entries: [string, number][]) =>
    entries.length ? `${title}\n\n${entries.map(([id, n]) => `${n} ${name(id)}`).join("\n")}\n` : "";
  const sorted = (rec: Record<string, number>) =>
    Object.entries(rec).sort(([a], [b]) => (byId.get(a)?.energy ?? 99) - (byId.get(b)?.energy ?? 99) || name(a).localeCompare(name(b)));
  const mainCount = Object.values(deck.main).reduce((a, b) => a + b, 0);
  return [
    `${deck.name}
`,
    deck.legendId ? block("Legend", [[deck.legendId, 1]]) : "",
    deck.champion ? block("Chosen champion", [[deck.champion, 1]]) : "",
    block(`Main deck (${mainCount})`, sorted(deck.main)),
    block("Battlefields", sorted(deck.battlefields)),
    block("Runes", sorted(deck.runes)),
    block("Sideboard", sorted(deck.side)),
  ]
    .filter(Boolean)
    .join("\n")
    .trim();
}
