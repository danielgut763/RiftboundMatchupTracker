import { useMemo, useState } from "react";
import type { AppData, Card, Deck, Section } from "./types";
import { SECTION_KEYS, SECTION_LIMITS } from "./types";
import { t, tm, useLang } from "./i18n";
import { isChosenChampionCandidate, isLegalFor } from "./catalog";
import { copiesByName, newDeck, total, withCount } from "./store";
import { MAX_SIGNATURES, MIN_DECK_SIZE, deckSize, validateDeck } from "./rules";
import { exportDeckText } from "./importDeck";
import { CardImg, DomainDots } from "./CardImg";
import { CardPool } from "./CardPool";
import { ImportDialog } from "./ImportDialog";
import { LIMITS, cleanText } from "./validate";

interface Props {
  data: AppData;
  cards: Card[];
  byId: Map<string, Card>;
  update: (fn: (d: AppData) => AppData) => void;
}

const SECTIONS: Section[] = ["main", "side", "battlefields", "runes"];

export function DeckBuilder({ data, cards, byId, update }: Props) {
  useLang();
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  };
  const deck = data.decks.find((d) => d.id === data.selectedDeckId) ?? null;
  const legend = deck?.legendId ? byId.get(deck.legendId) ?? null : null;
  const champion = deck?.champion ? byId.get(deck.champion) ?? null : null;
  const legends = useMemo(() => cards.filter((c) => c.type === "Legend"), [cards]);
  const pool = useMemo(() => cards.filter((c) => c.type !== "Legend" && isLegalFor(c, legend)), [cards, legend]);
  const issues = useMemo(() => (deck ? validateDeck(deck, byId) : []), [deck, byId]);
  const signatures = deck
    ? [...Object.entries(deck.main), ...Object.entries(deck.side)].reduce(
        (a, [id, n]) => a + (byId.get(id)?.supertype === "Signature" ? n : 0),
        0,
      )
    : 0;

  const setDeck = (fn: (d: Deck) => Deck) =>
    update((s) => ({ ...s, decks: s.decks.map((d) => (d.id === s.selectedDeckId ? fn(d) : d)) }));

  const createDeck = () => {
    const name = cleanText(prompt(t("deck.namePrompt")) ?? "", LIMITS.name).trim();
    if (!name) return;
    if (data.decks.length >= LIMITS.decks) return flash(t("deck.limit", { n: LIMITS.decks }));
    const d = newDeck(name);
    update((s) => ({ ...s, decks: [...s.decks, d], selectedDeckId: d.id }));
  };

  const removeDeck = () => {
    if (!deck || !confirm(t("deck.deleteConfirm", { name: deck.name }))) return;
    update((s) => {
      const matchups = Object.fromEntries(Object.entries(s.matchups).filter(([k]) => !k.startsWith(deck.id + "|")));
      const decks = s.decks.filter((d) => d.id !== deck.id);
      return { ...s, decks, matchups, selectedDeckId: decks[0]?.id ?? null };
    });
  };

  const rename = () => {
    if (!deck) return;
    const name = cleanText(prompt(t("deck.newNamePrompt"), deck.name) ?? "", LIMITS.name).trim();
    if (name) setDeck((d) => ({ ...d, name }));
  };

  const blockReason = (d: Deck, card: Card, toSide: boolean): string | null => {
    if (card.type === "Battlefield") {
      if ((d.battlefields[card.oracleId] ?? 0) >= 1) return t("block.dupBf");
      if (total(d.battlefields) >= SECTION_LIMITS.battlefields) return t("block.bf", { n: SECTION_LIMITS.battlefields });
      return null;
    }
    if (card.type === "Rune") return total(d.runes) >= SECTION_LIMITS.runes ? t("block.runes", { n: SECTION_LIMITS.runes }) : null;
    if (copiesByName(d, card.oracleId) >= card.copyLimit) return t("block.copies", { n: card.copyLimit });
    if (card.supertype === "Signature") {
      const sigs = [...Object.entries(d.main), ...Object.entries(d.side)].reduce(
        (a, [id, n]) => a + (byId.get(id)?.supertype === "Signature" ? n : 0),
        0,
      );
      if (sigs >= MAX_SIGNATURES) return t("block.sigs", { n: MAX_SIGNATURES });
    }
    if (toSide && total(d.side) >= SECTION_LIMITS.side) return t("block.side", { n: SECTION_LIMITS.side });
    return null;
  };

  const addCard = (d: Deck, card: Card, toSide: boolean): Deck => {
    if (card.type === "Battlefield") return withCount(d, "battlefields", card.oracleId, 1);
    if (card.type === "Rune") return withCount(d, "runes", card.oracleId, (d.runes[card.oracleId] ?? 0) + 1);
    const lg = d.legendId ? byId.get(d.legendId) ?? null : null;
    if (!toSide && !d.champion && isChosenChampionCandidate(card, lg)) return { ...d, champion: card.oracleId, updatedAt: Date.now() };
    const section: Section = toSide ? "side" : "main";
    return withCount(d, section, card.oracleId, (d[section][card.oracleId] ?? 0) + 1);
  };

  const tryAdd = (card: Card, toSide: boolean) => {
    if (!deck) return;
    const isChamp = !toSide && !deck.champion && isChosenChampionCandidate(card, legend);
    const reason = isChamp ? null : blockReason(deck, card, toSide);
    if (reason) return flash(reason);
    setDeck((d) => addCard(d, card, toSide));
  };

  const pick = (card: Card) => tryAdd(card, false);
  const dec = (section: Section, id: string) => setDeck((d) => withCount(d, section, id, (d[section][id] ?? 0) - 1));
  const inc = (section: Section, id: string) => {
    const card = byId.get(id);
    if (card) tryAdd(card, section === "side");
  };
  const moveTo = (from: Section, id: string) => {
    if (!deck) return;
    const card = byId.get(id);
    if (!card) return;
    const to: Section = from === "main" ? "side" : "main";
    const without = withCount(deck, from, id, (deck[from][id] ?? 0) - 1);
    if (to === "side" && total(without.side) >= SECTION_LIMITS.side) return flash(t("block.side", { n: SECTION_LIMITS.side }));
    setDeck(() => withCount(without, to, id, (without[to][id] ?? 0) + 1));
  };

  const fillRunes = () =>
    setDeck((d) => {
      const lg = d.legendId ? byId.get(d.legendId) : null;
      if (!lg) return d;
      const runes: Record<string, number> = {};
      const each = SECTION_LIMITS.runes / lg.domains.length;
      for (const dom of lg.domains) {
        const r = cards.find((c) => c.type === "Rune" && c.name === `${dom} Rune`);
        if (r) runes[r.oracleId] = each;
      }
      return { ...d, runes, updatedAt: Date.now() };
    });

  const exportText = async () => {
    if (!deck) return;
    await navigator.clipboard.writeText(exportDeckText(deck, byId));
    alert(t("deck.copied"));
  };

  const importDeck = (imported: Deck) => {
    if (data.decks.length >= LIMITS.decks) return flash(t("deck.limit", { n: LIMITS.decks }));
    update((s) => ({ ...s, decks: [...s.decks, imported], selectedDeckId: imported.id }));
    setImporting(false);
  };

  return (
    <div className="layout">
      <div className="toolbar">
        <select value={deck?.id ?? ""} onChange={(e) => update((s) => ({ ...s, selectedDeckId: e.target.value || null }))}>
          <option value="">{t("deck.select")}</option>
          {data.decks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <button onClick={createDeck}>{t("deck.new")}</button>
        <button onClick={() => setImporting(true)}>{t("deck.import")}</button>
        {deck && (
          <>
            <button onClick={rename}>{t("deck.rename")}</button>
            <button onClick={exportText}>{t("deck.copy")}</button>
            <button className="danger" onClick={removeDeck}>
              {t("deck.delete")}
            </button>
          </>
        )}
      </div>

      {toast && <div className="toast">{toast}</div>}
      {importing && <ImportDialog cards={cards} onImport={importDeck} onClose={() => setImporting(false)} />}

      {!deck && <p className="muted">{t("deck.empty")}</p>}

      {deck && !legend && (
        <section>
          <h2>{t("deck.pickLegend")}</h2>
          <CardPool
            cards={legends}
            lockedType="Legend"
            primaryLabel={() => t("deck.pick")}
            onPick={(c) => setDeck((d) => ({ ...d, legendId: c.oracleId }))}
          />
        </section>
      )}

      {deck && legend && (
        <div className="builder">
          <section className="pool-col">
            <h2>{t("deck.cards")}</h2>
            <CardPool
              cards={pool}
              onPick={pick}
              primaryLabel={(c) => (c.type === "Battlefield" || c.type === "Rune" ? t("deck.add") : t("deck.addMain"))}
              secondary={(c) =>
                c.type === "Battlefield" || c.type === "Rune" ? null : { label: t("deck.addSide"), run: (card) => tryAdd(card, true) }
              }
              badge={(c) => {
                const n =
                  c.type === "Rune"
                    ? deck.runes[c.oracleId]
                    : c.type === "Battlefield"
                      ? deck.battlefields[c.oracleId]
                      : copiesByName(deck, c.oracleId);
                return n ? `x${n}` : null;
              }}
            />
            <p className="muted">{t("deck.help")}</p>
          </section>

          <aside className="deck-col">
            <div className="legend-row">
              <CardImg card={legend} className="legend-img" />
              <div>
                <h3>{legend.name}</h3>
                <DomainDots domains={legend.domains} />
                <div>
                  <button onClick={() => setDeck((d) => ({ ...d, legendId: null, champion: null, main: {}, side: {}, battlefields: {}, runes: {} }))}>
                    {t("deck.changeLegend")}
                  </button>
                </div>
              </div>
            </div>

            <div className="issues">
              <b className={deckSize(deck) >= MIN_DECK_SIZE ? "good" : "bad"}>
                {t("deck.count", { n: deckSize(deck), min: MIN_DECK_SIZE })}
              </b>{" "}
              <span className="muted">| {t("deck.signatures", { n: signatures, max: MAX_SIGNATURES })}</span>
              {issues.length === 0 ? (
                <p className="good">{t("deck.legal")}</p>
              ) : (
                <ul>
                  {issues.map((i, n) => (
                    <li key={n} className="bad">
                      {tm(i)}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="deck-section">
              <h4>{t("deck.chosen")}</h4>
              {champion ? (
                <div className="row" data-preview={champion.img.replace("/cards/small/", "/cards/normal/")}>
                  <span className="qty">1</span>
                  <span className="cost">{champion.energy ?? "-"}</span>
                  <span className="name">{champion.name}</span>
                  <button onClick={() => setDeck((d) => ({ ...d, champion: null }))}>x</button>
                </div>
              ) : (
                <p className="muted">{t("deck.chosenHint")}</p>
              )}
            </div>

            {SECTIONS.map((s) => (
              <div key={s} className="deck-section">
                <h4>
                  {t(SECTION_KEYS[s])}{" "}
                  <span className={s === "main" || total(deck[s]) <= SECTION_LIMITS[s] ? "muted" : "bad"}>
                    {total(deck[s])}
                    {s === "main" ? "" : `/${SECTION_LIMITS[s]}`}
                  </span>{" "}
                  {s === "runes" && <button onClick={fillRunes}>{t("deck.autoRunes")}</button>}
                </h4>
                {Object.keys(deck[s]).length === 0 && (
                  <p className="muted small">{s === "side" ? t("deck.sideHint") : t("deck.emptySection")}</p>
                )}
                {Object.entries(deck[s])
                  .map(([id, n]) => ({ card: byId.get(id), id, n }))
                  .sort((a, b) => (a.card?.energy ?? 99) - (b.card?.energy ?? 99) || (a.card?.name ?? "").localeCompare(b.card?.name ?? ""))
                  .map(({ card, id, n }) => (
                    <div key={id} className="row" data-preview={card ? card.img.replace("/cards/small/", "/cards/normal/") : undefined}>
                      <span className="qty">{n}</span>
                      <span className="cost">{card?.energy ?? "-"}</span>
                      <span className="name">{card?.name ?? id}</span>
                      <button onClick={() => dec(s, id)}>-</button>
                      <button onClick={() => inc(s, id)}>+</button>
                      {(s === "main" || s === "side") && (
                        <button className="move" title={s === "main" ? t("deck.moveToSide") : t("deck.moveToMain")} onClick={() => moveTo(s, id)}>
                          {s === "main" ? t("deck.toSide") : t("deck.toMain")}
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}
