import type { Card, Deck } from "./types";
import { SECTION_LIMITS } from "./types";
import { champOf, isLegalFor } from "./catalog";
import { total } from "./store";
import type { Msg } from "./i18n";

export const MIN_DECK_SIZE = 40;
export const MAX_SIGNATURES = 3;
export const RUNE_COUNT = SECTION_LIMITS.runes;
export const BATTLEFIELD_COUNT = SECTION_LIMITS.battlefields;

export const deckSize = (d: Deck) => total(d.main) + (d.champion ? 1 : 0);

export type Issue = Msg;

export function validateDeck(deck: Deck, byId: Map<string, Card>): Issue[] {
  const issues: Issue[] = [];
  const err = (key: Msg["key"], params?: Msg["params"]) => issues.push({ key, params });
  const legend = deck.legendId ? byId.get(deck.legendId) ?? null : null;
  if (!legend) {
    err("rule.noLegend");
    return issues;
  }

  const champ = deck.champion ? byId.get(deck.champion) : null;
  if (!champ) err("rule.noChampion");
  else if (!champ.tags.some((t) => t.toLowerCase() === champOf(legend)))
    err("rule.champTag", { name: champ.name, tag: champOf(legend) });

  if (deckSize(deck) < MIN_DECK_SIZE) err("rule.size", { n: deckSize(deck), min: MIN_DECK_SIZE });
  if (total(deck.side) > SECTION_LIMITS.side) err("rule.side", { n: total(deck.side), max: SECTION_LIMITS.side });
  if (total(deck.runes) !== RUNE_COUNT) err("rule.runes", { n: total(deck.runes), max: RUNE_COUNT });
  if (total(deck.battlefields) !== BATTLEFIELD_COUNT || Object.keys(deck.battlefields).length !== total(deck.battlefields))
    err("rule.bf", { max: BATTLEFIELD_COUNT, n: total(deck.battlefields) });

  const counts = new Map<string, number>();
  const add = (id: string, n: number) => counts.set(id, (counts.get(id) ?? 0) + n);
  Object.entries(deck.main).forEach(([id, n]) => add(id, n));
  Object.entries(deck.side).forEach(([id, n]) => add(id, n));
  if (deck.champion) add(deck.champion, 1);

  let signatures = 0;
  for (const [id, n] of counts) {
    const c = byId.get(id);
    if (!c) {
      err("rule.unknown", { id });
      continue;
    }
    if (c.supertype === "Signature") signatures += n;
    if (n > c.copyLimit) err("rule.copies", { name: c.name, n, max: c.copyLimit });
    if (!isLegalFor(c, legend)) err("rule.illegal", { name: c.name });
  }
  if (signatures > MAX_SIGNATURES) err("rule.sigs", { n: signatures, max: MAX_SIGNATURES });

  for (const id of [...Object.keys(deck.runes), ...Object.keys(deck.battlefields)]) {
    const c = byId.get(id);
    if (c && !isLegalFor(c, legend)) err("rule.domain", { name: c.name });
  }
  return issues;
}
