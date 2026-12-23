import { useMemo, useState } from "react";
import type { AppData, Card, Matchup } from "./types";
import { isLegalFor } from "./catalog";
import { emptyMatchup, matchupKey } from "./store";
import { CardImg, DomainDots } from "./CardImg";
import { CardPool } from "./CardPool";
import { SideboardSection } from "./SideboardSection";
import { LIMITS } from "./validate";
import { matchupsWithInfo } from "./pdfInfo";
import { getLegendPreset } from "./metaPresets";
import { t, useLang } from "./i18n";

const KIND_KEY = { hidden: "kind.hidden", reaction: "kind.reaction", action: "kind.action" } as const;

interface Props {
  data: AppData;
  cards: Card[];
  byId: Map<string, Card>;
  update: (fn: (d: AppData) => AppData) => void;
}

export function MatchupView({ data, cards, byId, update }: Props) {
  useLang();
  const deck = data.decks.find((d) => d.id === data.selectedDeckId) ?? null;
  const myLegend = deck?.legendId ? byId.get(deck.legendId) ?? null : null;
  const opp = data.selectedOppId ? byId.get(data.selectedOppId) ?? null : null;
  const [oppFilter, setOppFilter] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [markTarget, setMarkTarget] = useState<"hidden" | "combatTricks">("hidden");

  const legends = useMemo(
    () =>
      cards
        .filter((c) => c.type === "Legend")
        .filter((c) => !oppFilter || c.name.toLowerCase().includes(oppFilter.toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [cards, oppFilter],
  );
  const oppPool = useMemo(
    () => cards.filter((c) => c.type !== "Legend" && c.type !== "Rune" && isLegalFor(c, opp)),
    [cards, opp],
  );
  const preset = useMemo(() => getLegendPreset(opp, cards), [opp, cards]);

  const key = deck && opp ? matchupKey(deck.id, opp.oracleId) : null;
  const mu: Matchup = (key && data.matchups[key]) || emptyMatchup();

  const setMu = (fn: (m: Matchup) => Matchup) => {
    if (!key) return;
    update((s) => ({ ...s, matchups: { ...s.matchups, [key]: fn(s.matchups[key] ?? emptyMatchup()) } }));
  };

  const toggleList = (listKey: "hidden" | "combatTricks", card: Card) =>
    setMu((m) => ({
      ...m,
      [listKey]: m[listKey].some((h) => h.cardId === card.oracleId)
        ? m[listKey].filter((h) => h.cardId !== card.oracleId)
        : [...m[listKey], { cardId: card.oracleId, note: "" }],
    }));

  const autofillList = (listKey: "hidden" | "combatTricks") => {
    if (!preset) return;
    const items = preset[listKey];
    if (items.length === 0) return;
    setMu((m) => {
      const existing = new Set(m[listKey].map((h) => h.cardId));
      const added = items
        .filter((p) => !existing.has(p.card.oracleId))
        .map((p) => ({ cardId: p.card.oracleId, note: "" }));
      if (added.length === 0) return m;
      return { ...m, [listKey]: [...m[listKey], ...added].slice(0, LIMITS.hidden) };
    });
  };

  const setListNote = (listKey: "hidden" | "combatTricks", cardId: string, note: string) =>
    setMu((m) => ({
      ...m,
      [listKey]: m[listKey].map((x) => (x.cardId === cardId ? { ...x, note } : x)),
    }));

  const renderCardNotes = (
    listKey: "hidden" | "combatTricks",
    title: string,
    emptyText: string,
    notePh: string,
  ) => {
    const entries = mu[listKey];
    const presetItems = preset?.[listKey] ?? null;
    const pctById = new Map<string, number>();
    if (presetItems) {
      for (const p of presetItems) {
        if (p.pct !== null) pctById.set(p.card.oracleId, p.pct);
      }
    }
    const existingIds = new Set(entries.map((e) => e.cardId));
    const missingCount = presetItems ? presetItems.filter((p) => !existingIds.has(p.card.oracleId)).length : 0;
    const presetTitle =
      preset?.sample != null ? t("mu.autofillTitle", { n: preset.sample }) : t("mu.autofillTitleNoSample");

    return (
      <section className="hidden-col">
        <div className="hidden-col-head">
          <h3>{title}</h3>
          {presetItems &&
            (presetItems.length === 0 ? (
              <span className="muted small" title={presetTitle}>
                {t("mu.autofillNone")}
              </span>
            ) : (
              <button
                type="button"
                className="autofill-btn"
                disabled={missingCount === 0}
                onClick={() => autofillList(listKey)}
                title={presetTitle}
              >
                {missingCount > 0 ? t("mu.autofill", { n: missingCount }) : t("mu.autofillDone")}
              </button>
            ))}
        </div>
        <div className="hidden-list">
          {entries.length === 0 && <p className="muted">{emptyText}</p>}
          {entries.map((h) => {
            const card = byId.get(h.cardId);
            if (!card) return null;
            const pct = pctById.get(h.cardId);
            return (
              <div key={h.cardId} className="hidden-item">
                <CardImg card={card} className="thumb" />
                <div className="grow">
                  <b>{card.name}</b>
                  {card.timing.map((k) => (
                    <span key={k} className={"tag kind-" + k}>
                      {t(KIND_KEY[k])}
                    </span>
                  ))}
                  {pct !== undefined && (
                    <span className="meta-pct" title={t("mu.metaPctTitle", { p: pct })}>
                      {pct}%
                    </span>
                  )}
                  <input
                    maxLength={LIMITS.hiddenNote}
                    placeholder={notePh}
                    value={h.note}
                    onChange={(e) => setListNote(listKey, h.cardId, e.target.value)}
                  />
                </div>
                <button className="danger" onClick={() => toggleList(listKey, card)}>
                  x
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const played = useMemo(() => {
    if (!deck) return new Map<string, number>();
    const m = new Map<string, number>();
    for (const [k, v] of Object.entries(data.matchups)) {
      if (!k.startsWith(deck.id + "|")) continue;
      m.set(k.split("|")[1], v.wins + v.losses);
    }
    return m;
  }, [data.matchups, deck]);

  const pdfCount = deck ? matchupsWithInfo(data, deck.id).length : 0;
  const exportPdf = async () => {
    if (!deck || exporting) return;
    setExporting(true);
    try {
      const { exportDeckPdf } = await import("./pdf");
      const n = await exportDeckPdf(deck, data, byId);
      if (n === 0) alert(t("mu.pdfNone"));
    } catch {
      alert(t("mu.pdfFail"));
    } finally {
      setExporting(false);
    }
  };

  if (!deck || !myLegend) {
    return <p className="muted">{t("mu.empty")}</p>;
  }

  return (
    <div className="layout">
      <div className="toolbar">
        <label>
          {t("mu.myDeck")}&nbsp;
          <select value={deck.id} onChange={(e) => update((s) => ({ ...s, selectedDeckId: e.target.value, selectedOppId: null }))}>
            {data.decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <span className="muted">
          {myLegend.name} <DomainDots domains={myLegend.domains} />
        </span>
        <div className="spacer" />
        <button disabled={pdfCount === 0 || exporting} onClick={exportPdf} title={t("mu.pdfTitle")}>
          {exporting ? t("mu.pdfBusy") : t("mu.pdf", { n: pdfCount })}
        </button>
      </div>

      <section>
        <h2>
          {t("mu.opponent")}{" "}
          {opp && (
            <button onClick={() => setShowPicker((v) => !v)}>{showPicker ? t("mu.close") : t("mu.change")}</button>
          )}
        </h2>
        {(!opp || showPicker) && (
          <>
            <input placeholder={t("mu.filter")} value={oppFilter} onChange={(e) => setOppFilter(e.target.value)} />
            <div className="grid legends">
              {legends.map((c) => (
                <button
                  key={c.oracleId}
                  className={"tile" + (opp?.oracleId === c.oracleId ? " active" : "")}
                  onClick={() => {
                    update((s) => ({ ...s, selectedOppId: c.oracleId }));
                    setShowPicker(false);
                  }}
                  title={c.name}
                >
                  <CardImg card={c} />
                  {played.has(c.oracleId) && <span className="badge">{t("mu.games", { n: played.get(c.oracleId) ?? 0 })}</span>}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {opp && (
        <div className="matchup">
          <section className="vs">
            <CardImg card={myLegend} className="legend-img" />
            <span className="vs-label">VS</span>
            <CardImg card={opp} className="legend-img" />
          </section>

          <section className="notes">
            <div className="score">
              <b>{t("mu.score")}</b>
              <button onClick={() => setMu((m) => ({ ...m, wins: Math.max(0, m.wins - 1) }))}>-</button>
              <span className="good">{mu.wins}{t("mu.win")}</span>
              <button onClick={() => setMu((m) => ({ ...m, wins: m.wins + 1 }))}>+</button>
              <span className="sep">/</span>
              <button onClick={() => setMu((m) => ({ ...m, losses: Math.max(0, m.losses - 1) }))}>-</button>
              <span className="bad">{mu.losses}{t("mu.loss")}</span>
              <button onClick={() => setMu((m) => ({ ...m, losses: m.losses + 1 }))}>+</button>
              {mu.wins + mu.losses > 0 && (
                <span className="muted"> ({Math.round((mu.wins / (mu.wins + mu.losses)) * 100)}%)</span>
              )}
            </div>
            <div className="notes-fields">
              <label>
                {t("mu.plan")}
                <textarea
                  maxLength={LIMITS.plan}
                  rows={5}
                  value={mu.plan}
                  placeholder={t("mu.planPh")}
                  onChange={(e) => setMu((m) => ({ ...m, plan: e.target.value }))}
                />
              </label>
              <label>
                {t("mu.notes")}
                <textarea
                  maxLength={LIMITS.notes}
                  rows={5}
                  value={mu.notes}
                  placeholder={t("mu.notesPh")}
                  onChange={(e) => setMu((m) => ({ ...m, notes: e.target.value }))}
                />
              </label>
            </div>
          </section>

          {renderCardNotes("hidden", t("mu.hidden", { n: mu.hidden.length }), t("mu.hiddenEmpty"), t("mu.notePh"))}
          {renderCardNotes(
            "combatTricks",
            t("mu.tricks", { n: mu.combatTricks.length }),
            t("mu.tricksEmpty"),
            t("mu.tricksNotePh"),
          )}

          <SideboardSection
            deck={deck}
            sideIn={mu.sideIn}
            sideOut={mu.sideOut}
            byId={byId}
            onChange={({ sideIn, sideOut }) => setMu((m) => ({ ...m, sideIn, sideOut }))}
          />

          <section className="candidates">
            <div className="candidates-head">
              <h3>{t("mu.candidates", { d: opp.domains.join("/") })}</h3>
              <div className="target-toggle">
                <span className="muted small">{t("mu.markTarget")}</span>
                <button
                  type="button"
                  className={markTarget === "hidden" ? "active" : ""}
                  onClick={() => setMarkTarget("hidden")}
                >
                  {t("mu.targetHidden")}
                </button>
                <button
                  type="button"
                  className={markTarget === "combatTricks" ? "active" : ""}
                  onClick={() => setMarkTarget("combatTricks")}
                >
                  {t("mu.targetTricks")}
                </button>
              </div>
            </div>
            <CardPool
              cards={oppPool}
              kindFilter
              defaultKinds={["hidden", "reaction", "action"]}
              onPick={(c) => toggleList(markTarget, c)}
              primaryLabel={(c) =>
                markTarget === "hidden"
                  ? mu.hidden.some((h) => h.cardId === c.oracleId)
                    ? t("mu.unmarkHidden")
                    : t("mu.markHidden")
                  : mu.combatTricks.some((h) => h.cardId === c.oracleId)
                    ? t("mu.unmarkTrick")
                    : t("mu.markTrick")
              }
              secondary={(c) => {
                const other = markTarget === "hidden" ? "combatTricks" : "hidden";
                const has = mu[other].some((h) => h.cardId === c.oracleId);
                return {
                  label:
                    other === "hidden"
                      ? has
                        ? t("mu.unmarkHidden")
                        : t("mu.markHidden")
                      : has
                        ? t("mu.unmarkTrick")
                        : t("mu.markTrick"),
                  run: (card) => toggleList(other, card),
                };
              }}
              badge={(c) => {
                const inH = mu.hidden.some((h) => h.cardId === c.oracleId);
                const inT = mu.combatTricks.some((h) => h.cardId === c.oracleId);
                if (inH && inT) return "H · T";
                if (inH) return "H";
                if (inT) return "T";
                return null;
              }}
            />
          </section>
        </div>
      )}
    </div>
  );
}
