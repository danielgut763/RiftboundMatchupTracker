import { jsPDF } from "jspdf";
import type { AppData, Card, Deck, HiddenEntry, SideEntry } from "./types";
import { previewUrl } from "./catalog";
import { matchupsWithInfo } from "./pdfInfo";
import { t } from "./i18n";

const PAGE_W = 210;
const PAGE_H = 297;
const M = 8;
const CONTENT_W = PAGE_W - M * 2;
const COL_GAP = 5;
const COL_W = (CONTENT_W - COL_GAP) / 2;
const HEADER_H = 20;
const BODY_TOP = 24;
const MAX_Y = PAGE_H - 9;

const INK: [number, number, number] = [30, 36, 50];
const GOLD: [number, number, number] = [160, 125, 50];
const MUTED: [number, number, number] = [110, 118, 135];
const GOOD: [number, number, number] = [30, 140, 90];
const BAD: [number, number, number] = [200, 60, 70];
const PANEL: [number, number, number] = [243, 245, 249];
const HEADER: [number, number, number] = [18, 22, 32];

const IMG_HOST = /^https:\/\/(images\.rifthunt\.com|cmsassets\.rgpub\.io)\//;

const safe = (s: string) =>
  s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\n\t\x20-\x7E\u00A0-\u00FF]/g, "?");

async function loadImage(url: string): Promise<string | null> {
  if (!IMG_HOST.test(url)) return null;
  try {
    const res = await fetch(url, { credentials: "omit" });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/")) return null;
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      return canvas.toDataURL("image/jpeg", 0.85);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return null;
  }
}

async function loadCardImage(card: Card): Promise<string | null> {
  return (await loadImage(previewUrl(card))) ?? (await loadImage(card.imgFallback));
}

function fileName(name: string) {
  const base = name.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "deck";
  return `${base}-${t("pdf.file")}.pdf`;
}

export async function exportDeckPdf(deck: Deck, data: AppData, byId: Map<string, Card>): Promise<number> {
  const entries = matchupsWithInfo(data, deck.id).sort(([a], [b]) =>
    (byId.get(a)?.name ?? a).localeCompare(byId.get(b)?.name ?? b),
  );
  if (entries.length === 0) return 0;

  const myLegend = deck.legendId ? byId.get(deck.legendId) ?? null : null;
  const imgCache = new Map<string, string | null>();
  const ensureImg = async (card: Card | undefined | null) => {
    if (!card) return null;
    if (!imgCache.has(card.oracleId)) imgCache.set(card.oracleId, await loadCardImage(card));
    return imgCache.get(card.oracleId) ?? null;
  };
  const myImg = await ensureImg(myLegend);

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title: safe(`${deck.name} - ${t("nav.matchups")}`), creator: "Riftbound Matchup Tracker" });
  const today = new Date().toLocaleDateString(t("pdf.locale"));

  for (let i = 0; i < entries.length; i++) {
    const [oppId, mu] = entries[i];
    const opp = byId.get(oppId);
    if (i > 0) doc.addPage();

    // Preload all card images for this matchup so layout/auto-scaling can run synchronously
    const oppImg = await ensureImg(opp);
    const idsToLoad = new Set<string>();
    mu.sideOut.forEach((e) => idsToLoad.add(e.cardId));
    mu.sideIn.forEach((e) => idsToLoad.add(e.cardId));
    mu.hidden.forEach((e) => idsToLoad.add(e.cardId));
    mu.combatTricks.forEach((e) => idsToLoad.add(e.cardId));
    await Promise.all([...idsToLoad].map((id) => ensureImg(byId.get(id))));

    // Compact header combining Deck, VS, Opponent, and Score in 20.8mm
    doc.setFillColor(...HEADER);
    doc.rect(0, 0, PAGE_W, HEADER_H, "F");
    doc.setFillColor(...GOLD);
    doc.rect(0, HEADER_H, PAGE_W, 0.8, "F");

    const hCardW = 11.5;
    const hCardH = (hCardW * 1039) / 744;
    if (myImg) doc.addImage(myImg, "JPEG", M, 2, hCardW, hCardH);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text(safe(deck.name), M + hCardW + 2.5, 8.2, { maxWidth: 60 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(200, 205, 215);
    doc.text(safe(myLegend?.name ?? ""), M + hCardW + 2.5, 13.6, { maxWidth: 60 });

    const vsX = 87;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...GOLD);
    doc.text("VS", vsX, 11.4, { align: "center" });

    const oppCardX = 94;
    if (oppImg) doc.addImage(oppImg, "JPEG", oppCardX, 2, hCardW, hCardH);
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text(safe(opp?.name ?? oppId), oppCardX + hCardW + 2.5, 8.2, { maxWidth: 54 });
    if (opp?.domains.length) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(200, 205, 215);
      doc.text(safe(opp.domains.join(" / ")), oppCardX + hCardW + 2.5, 13.6, { maxWidth: 54 });
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(200, 205, 215);
    doc.text(safe(`${t("pdf.matchup", { i: i + 1, n: entries.length })}  |  ${today}`), PAGE_W - M, 6.8, { align: "right" });

    const games = mu.wins + mu.losses;
    if (games > 0) {
      const pct = Math.round((mu.wins / games) * 100);
      const wStr = `${mu.wins}${t("mu.win")}`;
      const lStr = `${mu.losses}${t("mu.loss")}`;
      const pctStr = ` (${pct}%)`;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      const pctW = doc.getTextWidth(pctStr);
      const lW = doc.getTextWidth(lStr);
      const sepW = doc.getTextWidth(" / ");
      const rightEdge = PAGE_W - M;
      doc.setTextColor(200, 205, 215);
      doc.text(pctStr, rightEdge, 13.2, { align: "right" });
      doc.setTextColor(...BAD);
      doc.text(lStr, rightEdge - pctW, 13.2, { align: "right" });
      doc.setTextColor(150, 158, 172);
      doc.text(" / ", rightEdge - pctW - lW, 13.2, { align: "right" });
      doc.setTextColor(...GOOD);
      doc.text(wStr, rightEdge - pctW - lW - sepW, 13.2, { align: "right" });

      const barW = 32;
      const barX = rightEdge - barW;
      doc.setFillColor(...BAD);
      doc.rect(barX, 15.2, barW, 1.6, "F");
      doc.setFillColor(...GOOD);
      doc.rect(barX, 15.2, (barW * mu.wins) / games, 1.6, "F");
    }

    // Measure & draw body with dynamic scaling so every matchup fits on 1 A4 page
    const renderBody = (s: number, dryRun: boolean): number => {
      let y = BODY_TOP;
      const titleFs = 8 * s;
      const bodyFs = 7.5 * s;
      const bodyLh = 3.15 * s;
      const noteFs = 6.7 * s;
      const noteLh = 2.75 * s;
      const rulesFs = 6.1 * s;
      const rulesLh = 2.5 * s;

      const drawSectionTitle = (title: string, x: number, w: number, atY: number): number => {
        if (!dryRun && atY + 4 * s <= MAX_Y) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(titleFs);
          doc.setTextColor(...GOLD);
          doc.text(safe(title.toUpperCase()), x, atY);
          doc.setDrawColor(...GOLD);
          doc.setLineWidth(0.25);
          doc.line(x, atY + 1.1 * s, x + w, atY + 1.1 * s);
        }
        return atY + 4.3 * s;
      };

      const drawTextBlock = (title: string, text: string, x: number, w: number, startY: number): number => {
        let cy = drawSectionTitle(title, x, w, startY);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(bodyFs);
        const lines = doc.splitTextToSize(safe(text.trim()), w) as string[];
        if (!dryRun) doc.setTextColor(...INK);
        for (const line of lines) {
          if (!dryRun && cy <= MAX_Y) doc.text(line, x, cy);
          cy += bodyLh;
        }
        return cy;
      };

      // 1. Plan & Notes (side-by-side when both exist)
      const hasPlan = mu.plan.trim().length > 0;
      const hasNotes = mu.notes.trim().length > 0;
      if (hasPlan && hasNotes) {
        const y1 = drawTextBlock(t("pdf.plan"), mu.plan, M, COL_W, y);
        const y2 = drawTextBlock(t("pdf.notes"), mu.notes, M + COL_W + COL_GAP, COL_W, y);
        y = Math.max(y1, y2) + 2.5 * s;
      } else if (hasPlan) {
        y = drawTextBlock(t("pdf.plan"), mu.plan, M, CONTENT_W, y) + 2.5 * s;
      } else if (hasNotes) {
        y = drawTextBlock(t("pdf.notes"), mu.notes, M, CONTENT_W, y) + 2.5 * s;
      }

      // 2. Sideboard (Out | In)
      if (mu.sideOut.length > 0 || mu.sideIn.length > 0) {
        const totalOut = mu.sideOut.reduce((a, e) => a + e.qty, 0);
        const totalIn = mu.sideIn.reduce((a, e) => a + e.qty, 0);
        y = drawSectionTitle(t("pdf.sideboard", { out: totalOut, in: totalIn }), M, CONTENT_W, y);

        if (!dryRun && y <= MAX_Y) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(7.5 * s);
          doc.setTextColor(...BAD);
          doc.text(safe(`${t("pdf.sideOut")} (-${totalOut})`), M, y);
          doc.setTextColor(...GOOD);
          doc.text(safe(`${t("pdf.sideIn")} (+${totalIn})`), M + COL_W + COL_GAP, y);
        }
        y += 3.2 * s;

        const tw = 8.2 * s;
        const th = (tw * 1039) / 744;

        const measureSideCell = (entry: SideEntry | undefined, x: number, atY: number, isOut: boolean): number => {
          if (!entry) return 0;
          const card = byId.get(entry.cardId);
          const tx = x + tw + 2 * s;
          const textW = COL_W - tw - 2 * s;
          const prefix = `${isOut ? "-" : "+"}${entry.qty}x `;

          doc.setFont("helvetica", "bold");
          doc.setFontSize(bodyFs);
          const pw = doc.getTextWidth(prefix);
          const nameLines = (
            doc.splitTextToSize(safe(card?.name ?? entry.cardId), Math.max(16, textW - pw)) as string[]
          ).slice(0, 2);

          let noteLines: string[] = [];
          if (entry.note.trim()) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(noteFs);
            noteLines = (doc.splitTextToSize(safe(entry.note.trim()), textW) as string[]).slice(0, 2);
          }

          const nameStep = bodyLh;
          const textH = nameLines.length * nameStep + noteLines.length * noteLh + 1.5 * s;
          const cellH = Math.max(th, textH);

          if (!dryRun && atY + cellH <= MAX_Y + 0.5) {
            const img = card ? imgCache.get(card.oracleId) ?? null : null;
            if (img) doc.addImage(img, "JPEG", x, atY, tw, th);
            else {
              doc.setFillColor(...PANEL);
              doc.rect(x, atY, tw, th, "F");
            }
            doc.setFont("helvetica", "bold");
            doc.setFontSize(bodyFs);
            doc.setTextColor(...(isOut ? BAD : GOOD));
            doc.text(prefix, tx, atY + 3 * s);
            doc.setTextColor(...INK);
            nameLines.forEach((line, idx) => doc.text(line, tx + pw, atY + 3 * s + idx * nameStep));
            if (noteLines.length > 0) {
              doc.setFont("helvetica", "normal");
              doc.setFontSize(noteFs);
              doc.setTextColor(...MUTED);
              const ny = atY + 3 * s + nameLines.length * nameStep;
              noteLines.forEach((line, idx) => doc.text(line, tx, ny + idx * noteLh));
            }
          }
          return cellH;
        };

        const rows = Math.max(mu.sideOut.length, mu.sideIn.length);
        for (let r = 0; r < rows; r++) {
          const h1 = measureSideCell(mu.sideOut[r], M, y, true);
          const h2 = measureSideCell(mu.sideIn[r], M + COL_W + COL_GAP, y, false);
          y += Math.max(h1, h2) + 1.6 * s;
        }
        y += 1.8 * s;
      }

      // 3. Hidden & Combat Tricks
      const tw = 8.8 * s;
      const th = (tw * 1039) / 744;

      const renderNoteCard = (entry: HiddenEntry, x: number, atY: number): number => {
        const card = byId.get(entry.cardId);
        const tx = x + tw + 2 * s;
        const textW = COL_W - tw - 2 * s;
        const timingTag =
          card && card.timing.length > 0 ? " " + card.timing.map((k) => `[${k[0].toUpperCase()}]`).join("") : "";

        doc.setFont("helvetica", "bold");
        doc.setFontSize(bodyFs);
        const titleStr = safe((card?.name ?? entry.cardId) + timingTag);
        const nameLines = (doc.splitTextToSize(titleStr, textW) as string[]).slice(0, 2);

        let subLines: string[] = [];
        let isUserNote = false;
        if (entry.note.trim()) {
          isUserNote = true;
          doc.setFont("helvetica", "normal");
          doc.setFontSize(noteFs);
          subLines = (doc.splitTextToSize(safe(entry.note.trim()), textW) as string[]).slice(0, 3);
        } else if (card?.text) {
          doc.setFont("helvetica", "italic");
          doc.setFontSize(rulesFs);
          const cleanRules = card.text.replace(/:rb_[a-z0-9_]+:/g, "").replace(/\s+/g, " ");
          subLines = (doc.splitTextToSize(safe(cleanRules), textW) as string[]).slice(0, 2);
        }

        const nameStep = bodyLh;
        const subLh = isUserNote ? noteLh : rulesLh;
        const textH = nameLines.length * nameStep + subLines.length * subLh + 1.5 * s;
        const cellH = Math.max(th, textH);

        if (!dryRun && atY + cellH <= MAX_Y + 0.5) {
          const img = card ? imgCache.get(card.oracleId) ?? null : null;
          if (img) doc.addImage(img, "JPEG", x, atY, tw, th);
          else {
            doc.setFillColor(...PANEL);
            doc.rect(x, atY, tw, th, "F");
          }
          doc.setFont("helvetica", "bold");
          doc.setFontSize(bodyFs);
          doc.setTextColor(...INK);
          nameLines.forEach((line, idx) => doc.text(line, tx, atY + 3 * s + idx * nameStep));
          if (subLines.length > 0) {
            doc.setFont("helvetica", isUserNote ? "normal" : "italic");
            doc.setFontSize(isUserNote ? noteFs : rulesFs);
            doc.setTextColor(...(isUserNote ? INK : MUTED));
            const sy = atY + 3 * s + nameLines.length * nameStep;
            subLines.forEach((line, idx) => doc.text(line, tx, sy + idx * subLh));
          }
        }
        return cellH;
      };

      const renderNoteListInCol = (title: string, list: HiddenEntry[], x: number, startY: number): number => {
        let cy = drawSectionTitle(title, x, COL_W, startY);
        for (const entry of list) {
          const h = renderNoteCard(entry, x, cy);
          cy += h + 1.6 * s;
        }
        return cy;
      };

      const renderNoteListGrid = (title: string, list: HiddenEntry[], startY: number): number => {
        let cy = drawSectionTitle(title, M, CONTENT_W, startY);
        for (let idx = 0; idx < list.length; idx += 2) {
          const h1 = renderNoteCard(list[idx], M, cy);
          const h2 = list[idx + 1] ? renderNoteCard(list[idx + 1], M + COL_W + COL_GAP, cy) : 0;
          cy += Math.max(h1, h2) + 1.6 * s;
        }
        return cy;
      };

      const hasHidden = mu.hidden.length > 0;
      const hasTricks = mu.combatTricks.length > 0;
      if (hasHidden && hasTricks) {
        const y1 = renderNoteListInCol(t("pdf.hidden", { n: mu.hidden.length }), mu.hidden, M, y);
        const y2 = renderNoteListInCol(
          t("pdf.tricks", { n: mu.combatTricks.length }),
          mu.combatTricks,
          M + COL_W + COL_GAP,
          y,
        );
        y = Math.max(y1, y2);
      } else if (hasHidden) {
        y = renderNoteListGrid(t("pdf.hidden", { n: mu.hidden.length }), mu.hidden, y);
      } else if (hasTricks) {
        y = renderNoteListGrid(t("pdf.tricks", { n: mu.combatTricks.length }), mu.combatTricks, y);
      }

      return y;
    };

    // Choose largest scale <= 1.0 that fits everything onto 1 A4 page
    let scale = 1;
    if (renderBody(1, true) > MAX_Y) {
      let lo = 0.5;
      let hi = 1;
      for (let step = 0; step < 8; step++) {
        const mid = (lo + hi) / 2;
        if (renderBody(mid, true) <= MAX_Y) lo = mid;
        else hi = mid;
      }
      scale = lo;
    }
    renderBody(scale, false);

    // Compact footer (1 page per matchup)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...MUTED);
    doc.text("Riftbound Matchup Tracker", M, PAGE_H - 4.5);
    doc.text(t("pdf.page", { n: i + 1 }), PAGE_W - M, PAGE_H - 4.5, { align: "right" });
  }

  doc.save(fileName(deck.name));
  return entries.length;
}
