import { useEffect, useMemo, useRef, useState } from "react";
import type { Card } from "./types";
import { loadCatalog } from "./catalog";
import { DeckBuilder } from "./DeckBuilder";
import { MatchupView } from "./MatchupView";
import { HoverPreview } from "./CardImg";
import { AccountBar } from "./AccountBar";
import { useCloud } from "./useCloud";
import { LIMITS, cloneWithNewIds, sanitizeData } from "./validate";
import { LANGS, setLang, t, useLang } from "./i18n";

type Tab = "decks" | "matchups";

export default function App() {
  const lang = useLang();
  const cloud = useCloud();
  const { data, update, setData } = cloud;
  const [cards, setCards] = useState<Card[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("decks");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCatalog().then(setCards).catch(() => setError("load"));
  }, []);

  const byId = useMemo(() => new Map(cards.map((c) => [c.oracleId, c])), [cards]);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `riftbound-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (file: File) => {
    if (file.size > LIMITS.importBytes) return alert(t("app.fileTooBig"));
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.version !== 1 || !Array.isArray(parsed.decks)) throw new Error();
      const clean = cloneWithNewIds(sanitizeData(parsed));
      if (confirm(t("app.confirmReplace", { n: clean.decks.length }))) setData(clean);
    } catch {
      alert(t("app.invalidBackup"));
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Riftbound Matchup Tracker</h1>
        <nav>
          <button className={tab === "decks" ? "active" : ""} onClick={() => setTab("decks")}>
            {t("nav.decks")}
          </button>
          <button className={tab === "matchups" ? "active" : ""} onClick={() => setTab("matchups")}>
            {t("nav.matchups")}
          </button>
        </nav>
        <div className="spacer" />
        <select aria-label={t("lang.label")} value={lang} onChange={(e) => setLang(e.target.value as (typeof LANGS)[number])}>
          <option value="pt">Português</option>
          <option value="en">English</option>
        </select>
        <button onClick={exportData}>{t("common.export")}</button>
        <button onClick={() => fileRef.current?.click()}>{t("common.import")}</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importData(f);
            e.target.value = "";
          }}
        />
        {cloud.authReady && (
          <AccountBar
            enabled={cloud.cloudEnabled}
            email={cloud.session?.user.email ?? (cloud.session ? t("account.fallback") : null)}
            status={cloud.status}
            error={cloud.syncError}
            onSignIn={cloud.signIn}
            onSignOut={cloud.signOut}
            onDelete={() => cloud.removeAccount().catch(() => alert(t("app.deleteFail")))}
            onRetry={cloud.retry}
          />
        )}
      </header>

      {cloud.guestData && (
        <div className="banner">
          {t("app.banner", { n: cloud.guestData.decks.length })}
          <button onClick={cloud.importLocal}>{t("app.bannerSend")}</button>
          <button onClick={cloud.dismissLocal}>{t("app.bannerIgnore")}</button>
        </div>
      )}

      <main>
        {error && <p className="bad">{t("app.loadError")}</p>}
        {!error && cards.length === 0 && <p className="muted">{t("app.loadingCards")}</p>}
        {cloud.status === "loading" && <p className="muted">{t("app.loadingData")}</p>}
        {cards.length > 0 && cloud.status !== "loading" && tab === "decks" && (
          <DeckBuilder data={data} cards={cards} byId={byId} update={update} />
        )}
        {cards.length > 0 && cloud.status !== "loading" && tab === "matchups" && (
          <MatchupView data={data} cards={cards} byId={byId} update={update} />
        )}
      </main>
      {cloud.cloudEnabled && (
        <footer className="privacy">{t("app.privacy")}</footer>
      )}
      <HoverPreview />
    </div>
  );
}
