import { useMemo, useState } from "react";
import type { Card, Deck } from "./types";
import { parseDeckText } from "./importDeck";
import { total } from "./store";
import { t, tm, useLang } from "./i18n";

interface Props {
  cards: Card[];
  onImport: (deck: Deck) => void;
  onClose: () => void;
}

const PLACEHOLDER = `Meu deck

Legend
1 Jinx, Loose Cannon

Chosen champion
1 Jinx, Demolitionist

Main deck (39)
3 Super Mega Death Rocket!
3 Get Excited!
...

Battlefields
1 Rockfall Path
...

Runes
6 Fury Rune
6 Chaos Rune

Sideboard
2 Card Name`;

export function ImportDialog({ cards, onImport, onClose }: Props) {
  useLang();
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const result = useMemo(() => (text.trim() ? parseDeckText(text, cards, name || t("import.defaultName")) : null), [text, name, cards]);
  const d = result?.deck;

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{t("import.title")}</h2>
        <p className="muted">{t("import.help")}</p>
        <input maxLength={80} placeholder={t("import.name")} value={name} onChange={(e) => setName(e.target.value)} />
        <textarea maxLength={20000} rows={14} placeholder={PLACEHOLDER} value={text} onChange={(e) => setText(e.target.value)} />
        {d && (
          <div className="import-summary">
            <span>
              {t("import.legend")}: <b>{cards.find((c) => c.oracleId === d.legendId)?.name ?? "—"}</b>
            </span>
            <span>
              {t("import.champion")}: <b>{cards.find((c) => c.oracleId === d.champion)?.name ?? "—"}</b>
            </span>
            <span>{t("import.main")}: {total(d.main)}</span>
            <span>{t("import.side")}: {total(d.side)}</span>
            <span>{t("import.bf")}: {total(d.battlefields)}</span>
            <span>{t("import.runes")}: {total(d.runes)}</span>
          </div>
        )}
        {result?.notes.map((n) => (
          <p key={n.key + JSON.stringify(n.params ?? {})} className="muted">
            {tm(n)}
          </p>
        ))}
        {result && result.unresolved.length > 0 && (
          <div className="bad">
            {t("import.unresolved", { n: result.unresolved.length })}
            <ul>
              {result.unresolved.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="toolbar">
          <button disabled={!d} onClick={() => d && onImport(d)}>
            {t("import.btn")}
          </button>
          <button onClick={onClose}>{t("common.cancel")}</button>
        </div>
      </div>
    </div>
  );
}
