import { useMemo } from "react";
import type { Card, CardCounts, Deck, SideEntry } from "./types";
import { CardImg } from "./CardImg";
import { total } from "./store";
import { LIMITS } from "./validate";
import { t, useLang } from "./i18n";

type SideKind = "out" | "in";

interface Props {
  deck: Deck;
  sideIn: SideEntry[];
  sideOut: SideEntry[];
  byId: Map<string, Card>;
  onChange: (next: { sideIn: SideEntry[]; sideOut: SideEntry[] }) => void;
}

interface PoolItem {
  id: string;
  card: Card;
  max: number;
}

function sortedPool(counts: CardCounts, byId: Map<string, Card>): PoolItem[] {
  const out: PoolItem[] = [];
  for (const [id, max] of Object.entries(counts)) {
    if (max <= 0) continue;
    const card = byId.get(id);
    if (card) out.push({ id, card, max });
  }
  return out.sort((a, b) => (a.card.energy ?? 99) - (b.card.energy ?? 99) || a.card.name.localeCompare(b.card.name));
}

export function SideboardSection({ deck, sideIn, sideOut, byId, onChange }: Props) {
  useLang();

  const mainPool = useMemo(() => sortedPool(deck.main, byId), [deck.main, byId]);
  const sidePool = useMemo(() => sortedPool(deck.side, byId), [deck.side, byId]);

  const totalOut = sideOut.reduce((a, e) => a + e.qty, 0);
  const totalIn = sideIn.reduce((a, e) => a + e.qty, 0);
  const hasAny = totalOut > 0 || totalIn > 0;
  const balanced = totalOut === totalIn;

  const updateList = (kind: SideKind, fn: (list: SideEntry[]) => SideEntry[]) => {
    if (kind === "out") onChange({ sideIn, sideOut: fn(sideOut) });
    else onChange({ sideIn: fn(sideIn), sideOut });
  };

  const adjust = (kind: SideKind, cardId: string, delta: number, max: number) => {
    updateList(kind, (list) => {
      const idx = list.findIndex((e) => e.cardId === cardId);
      if (idx === -1) {
        if (delta <= 0 || max <= 0) return list;
        return [...list, { cardId, qty: Math.min(delta, max), note: "" }];
      }
      const cur = list[idx];
      const nextQty = delta > 0 ? Math.min(max, cur.qty + delta) : cur.qty + delta;
      if (nextQty <= 0) return list.filter((e) => e.cardId !== cardId);
      if (nextQty === cur.qty) return list;
      return list.map((e, i) => (i === idx ? { ...e, qty: nextQty } : e));
    });
  };

  const cycle = (kind: SideKind, cardId: string, max: number) => {
    const list = kind === "out" ? sideOut : sideIn;
    const cur = list.find((e) => e.cardId === cardId)?.qty ?? 0;
    if (cur < max) adjust(kind, cardId, 1, max);
    else updateList(kind, (l) => l.filter((e) => e.cardId !== cardId));
  };

  const remove = (kind: SideKind, cardId: string) =>
    updateList(kind, (list) => list.filter((e) => e.cardId !== cardId));

  const setNote = (kind: SideKind, cardId: string, note: string) =>
    updateList(kind, (list) => list.map((e) => (e.cardId === cardId ? { ...e, note } : e)));

  const renderColumn = (kind: SideKind) => {
    const isOut = kind === "out";
    const entries = isOut ? sideOut : sideIn;
    const counts = isOut ? deck.main : deck.side;
    const pool = isOut ? mainPool : sidePool;
    const sum = isOut ? totalOut : totalIn;
    const selectedMap = new Map(entries.map((e) => [e.cardId, e.qty]));
    const sign = isOut ? "-" : "+";

    return (
      <div className={"side-col " + (isOut ? "side-col-out" : "side-col-in")}>
        <h4>{t(isOut ? "mu.sideOut" : "mu.sideIn", { n: sum })}</h4>

        <div className="hidden-list">
          {entries.length === 0 && <p className="muted small">{t(isOut ? "mu.sideOutEmpty" : "mu.sideInEmpty")}</p>}
          {entries.map((entry) => {
            const card = byId.get(entry.cardId);
            const avail = counts[entry.cardId] ?? 0;
            const mismatch = avail === 0 || entry.qty > avail;
            return (
              <div key={entry.cardId} className="hidden-item">
                {card && <CardImg card={card} className="thumb" />}
                <div className="grow">
                  <div className="side-item-head">
                    <b>{card?.name ?? entry.cardId}</b>
                    {avail === 0 ? (
                      <span className="tag side-warn">{t(isOut ? "mu.sideNotInMain" : "mu.sideNotInSide")}</span>
                    ) : entry.qty > avail ? (
                      <span className="tag side-warn">{t("mu.sideExceeds", { n: avail })}</span>
                    ) : (
                      <span className="muted small">
                        ({entry.qty}/{avail})
                      </span>
                    )}
                    <div className="side-qty">
                      <button type="button" onClick={() => adjust(kind, entry.cardId, -1, avail)}>
                        -
                      </button>
                      <span className={"side-qty-val " + (isOut ? "bad" : "good")}>
                        {sign}
                        {entry.qty}
                      </span>
                      <button
                        type="button"
                        disabled={entry.qty >= avail || mismatch}
                        onClick={() => adjust(kind, entry.cardId, 1, avail)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    maxLength={LIMITS.sideNote}
                    placeholder={t("mu.sideNotePh")}
                    value={entry.note}
                    onChange={(e) => setNote(kind, entry.cardId, e.target.value)}
                  />
                </div>
                <button type="button" className="danger" onClick={() => remove(kind, entry.cardId)}>
                  x
                </button>
              </div>
            );
          })}
        </div>

        <div className="side-pool-wrap">
          <p className="side-pool-title">
            {t(isOut ? "mu.sideMainPool" : "mu.sideSidePool", { n: total(counts) })}
          </p>
          {pool.length === 0 ? (
            <p className="muted small">{t(isOut ? "mu.sideNoMain" : "mu.sideNoSide")}</p>
          ) : (
            <div className="grid side-pool">
              {pool.map(({ id, card, max }) => {
                const picked = selectedMap.get(id) ?? 0;
                const active = picked > 0;
                return (
                  <div
                    key={id}
                    className={"tile" + (active ? (isOut ? " tile-out" : " tile-in") : "")}
                    onClick={() => cycle(kind, id, max)}
                    title={card.name}
                  >
                    <CardImg card={card} />
                    <span className={"badge " + (active ? (isOut ? "badge-out" : "badge-in") : "badge-muted")}>
                      {active ? `${sign}${picked}/${max}` : `x${max}`}
                    </span>
                    <div className="tile-actions">
                      {picked < max && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            adjust(kind, id, 1, max);
                          }}
                        >
                          {t(isOut ? "mu.sideTakeOut" : "mu.sideBringIn")}
                        </button>
                      )}
                      {picked > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            adjust(kind, id, -1, max);
                          }}
                        >
                          {t("mu.sideUndo")}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="sideboard-section">
      <div className="sideboard-head">
        <h3>{t("mu.sideTitle")}</h3>
        {hasAny && (
          <span className={"side-pill " + (balanced ? "ok" : "warn")}>
            {balanced
              ? t("mu.sideBalanced", { n: totalIn })
              : t("mu.sideUnbalanced", { out: totalOut, in: totalIn })}
          </span>
        )}
        <div className="spacer" />
        {hasAny && (
          <button type="button" className="danger" onClick={() => onChange({ sideIn: [], sideOut: [] })}>
            {t("mu.sideClear")}
          </button>
        )}
      </div>
      <div className="sideboard-grid">
        {renderColumn("out")}
        {renderColumn("in")}
      </div>
    </section>
  );
}
