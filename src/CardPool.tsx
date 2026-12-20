import { useMemo, useState } from "react";
import type { Card, Timing } from "./types";
import { CardImg } from "./CardImg";
import { t, useLang } from "./i18n";

const TYPES = ["All", "Unit", "Spell", "Gear", "Battlefield", "Rune", "Legend"];
const DOMAINS = ["All", "Fury", "Calm", "Mind", "Body", "Chaos", "Order", "Colorless"];
const LIMIT = 90;
const KINDS: Timing[] = ["hidden", "reaction", "action"];
const KIND_KEY = { hidden: "kind.hidden", reaction: "kind.reaction", action: "kind.action" } as const;

interface Props {
  cards: Card[];
  onPick: (card: Card) => void;
  primaryLabel?: (card: Card) => string;
  secondary?: (card: Card) => { label: string; run: (card: Card) => void } | null;
  lockedType?: string;
  kindFilter?: boolean;
  defaultKinds?: Timing[];
  badge?: (card: Card) => string | null;
  empty?: string;
}

export function CardPool({ cards, onPick, primaryLabel, secondary, lockedType, kindFilter, defaultKinds, badge, empty }: Props) {
  useLang();
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [domain, setDomain] = useState("All");
  const [kinds, setKinds] = useState<Timing[]>(defaultKinds ?? []);
  const toggleKind = (k: Timing) => setKinds((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cards
      .filter((c) => !lockedType || c.type === lockedType)
      .filter((c) => type === "All" || c.type === type)
      .filter((c) => domain === "All" || c.domains.some((d) => d === domain))
      .filter((c) => kinds.length === 0 || c.timing.some((k) => kinds.includes(k)))
      .filter(
        (c) =>
          !needle ||
          c.name.toLowerCase().includes(needle) ||
          c.text.toLowerCase().includes(needle) ||
          c.tags.some((t) => t.toLowerCase().includes(needle)),
      )
      .sort((a, b) => (a.energy ?? 99) - (b.energy ?? 99) || a.name.localeCompare(b.name));
  }, [cards, q, type, domain, kinds, lockedType]);

  return (
    <div className="pool">
      <div className="filters">
        <input placeholder={t("pool.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        {!lockedType && (
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {ty === "All" ? t("common.all") : ty}
              </option>
            ))}
          </select>
        )}
        <select value={domain} onChange={(e) => setDomain(e.target.value)}>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d === "All" ? t("common.all") : d}
            </option>
          ))}
        </select>
        {kindFilter && (
          <div className="chips" role="group" aria-label={t("pool.kinds")}>
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kinds.includes(k)}
                className={"chip kind-" + k + (kinds.includes(k) ? " on" : "")}
                onClick={() => toggleKind(k)}
              >
                {t(KIND_KEY[k])}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid">
        {filtered.slice(0, LIMIT).map((c) => {
          const b = badge?.(c);
          const sec = secondary?.(c);
          return (
            <div key={c.oracleId} className="tile" onClick={() => onPick(c)} title={c.name}>
              <CardImg card={c} />
              {b && <span className="badge">{b}</span>}
              <div className="tile-actions">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPick(c);
                  }}
                >
                  {primaryLabel?.(c) ?? "+"}
                </button>
                {sec && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      sec.run(c);
                    }}
                  >
                    {sec.label}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="muted">{empty ?? t("pool.none")}</p>}
      </div>
      {filtered.length > LIMIT && <p className="muted">{t("pool.showing", { n: LIMIT, total: filtered.length })}</p>}
    </div>
  );
}
