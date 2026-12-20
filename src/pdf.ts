import { jsPDF } from "jspdf";
import type { AppData, Card, Deck } from "./types";
import { previewUrl } from "./catalog";
import { matchupsWithInfo } from "./pdfInfo";
import { t } from "./i18n";

const PAGE_W = 210;
const PAGE_H = 297;
const M = 14;
const CONTENT_W = PAGE_W - M * 2;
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
  const myImg = myLegend ? await loadCardImage(myLegend) : null;
  const imgCache = new Map<string, string | null>();
  const getImg = async (card: Card) => {
    if (!imgCache.has(card.oracleId)) imgCache.set(card.oracleId, await loadCardImage(card));
    return imgCache.get(card.oracleId) ?? null;
  };

  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  doc.setProperties({ title: safe(`${deck.name} - ${t("nav.matchups")}`), creator: "Riftbound Matchup Tracker" });
  const today = new Date().toLocaleDateString(t("pdf.locale"));

  for (let i = 0; i < entries.length; i++) {
    const [oppId, mu] = entries[i];
    const opp = byId.get(oppId);
    if (i > 0) doc.addPage();
    let y = 0;
    let pageNo = 1;

    const drawHeader = (cont: boolean) => {
      doc.setFillColor(...HEADER);
      doc.rect(0, 0, PAGE_W, 22, "F");
      doc.setFillColor(...GOLD);
      doc.rect(0, 22, PAGE_W, 1.2, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(safe(deck.name), M, 10, { maxWidth: CONTENT_W - 40 });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(200, 205, 215);
      doc.text(safe(`${myLegend?.name ?? ""}${cont ? `  (${t("pdf.cont")})` : ""}`), M, 16.5, { maxWidth: CONTENT_W - 40 });
      doc.text(t("pdf.matchup", { i: i + 1, n: entries.length }), PAGE_W - M, 10, { align: "right" });
      doc.text(today, PAGE_W - M, 16.5, { align: "right" });
      y = 30;
    };
    const newPage = () => {
      doc.addPage();
      pageNo++;
      drawHeader(true);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...INK);
      doc.text(safe(t("pdf.vs", { name: opp?.name ?? oppId })), M, y);
      y += 8;
    };
    const ensure = (h: number) => {
      if (y + h > PAGE_H - 16) newPage();
    };
    const sectionTitle = (t: string) => {
      ensure(14);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(...GOLD);
      doc.text(t.toUpperCase(), M, y);
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.3);
      doc.line(M, y + 1.8, PAGE_W - M, y + 1.8);
      y += 7;
    };
    const paragraph = (text: string, size = 10) => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(size);
      doc.setTextColor(...INK);
      const lh = size * 0.42;
      const lines = doc.splitTextToSize(safe(text.trim()), CONTENT_W) as string[];
      for (const line of lines) {
        ensure(lh + 1);
        doc.text(line, M, y);
        y += lh;
      }
      y += 4;
    };

    drawHeader(false);

    // VS block
    const imgW = 36;
    const imgH = (imgW * 1039) / 744;
    const oppImg = opp ? await getImg(opp) : null;
    const total = mu.wins + mu.losses;
    const cx = PAGE_W / 2;
    const leftX = cx - 14 - imgW;
    const rightX = cx + 14;
    doc.setFillColor(...PANEL);
    doc.roundedRect(M, y - 2, CONTENT_W, imgH + 12, 3, 3, "F");
    if (myImg) doc.addImage(myImg, "JPEG", leftX, y + 2, imgW, imgH);
    if (oppImg) doc.addImage(oppImg, "JPEG", rightX, y + 2, imgW, imgH);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...GOLD);
    doc.text("VS", cx, y + 2 + imgH / 2 + 2, { align: "center" });
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(safe(myLegend?.name ?? ""), leftX + imgW / 2, y + imgH + 7, { align: "center", maxWidth: 50 });
    doc.text(safe(opp?.name ?? oppId), rightX + imgW / 2, y + imgH + 7, { align: "center", maxWidth: 50 });
    y += imgH + 18;

    // Score
    if (total > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...GOOD);
      const w = `${mu.wins}${t("mu.win")}`;
      doc.text(w, M, y);
      const wW = doc.getTextWidth(w + "  ");
      doc.setTextColor(...BAD);
      const l = `${mu.losses}${t("mu.loss")}`;
      doc.text(l, M + wW, y);
      doc.setTextColor(...MUTED);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(t("pdf.winrate", { p: Math.round((mu.wins / total) * 100), n: total }), M + wW + doc.getTextWidth(l + "  "), y);
      y += 4;
      doc.setFillColor(...BAD);
      doc.rect(M, y, CONTENT_W, 2.2, "F");
      doc.setFillColor(...GOOD);
      doc.rect(M, y, (CONTENT_W * mu.wins) / total, 2.2, "F");
      y += 9;
    }

    if (mu.plan.trim()) {
      sectionTitle(t("pdf.plan"));
      paragraph(mu.plan);
    }
    if (mu.notes.trim()) {
      sectionTitle(t("pdf.notes"));
      paragraph(mu.notes);
    }

    if (mu.hidden.length > 0) {
      sectionTitle(t("pdf.hidden", { n: mu.hidden.length }));
      const tw = 22;
      const th = (tw * 1039) / 744;
      for (const h of mu.hidden) {
        const card = byId.get(h.cardId);
        const rowH = Math.max(th, 14) + 3;
        ensure(rowH);
        const img = card ? await getImg(card) : null;
        if (img) doc.addImage(img, "JPEG", M, y, tw, th);
        else {
          doc.setFillColor(...PANEL);
          doc.rect(M, y, tw, th, "F");
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...INK);
        doc.text(safe(card?.name ?? h.cardId), M + tw + 4, y + 5);
        if (card && card.timing.length > 0) {
          const nameW = doc.getTextWidth(safe(card.name));
          doc.setFont("helvetica", "normal");
          doc.setFontSize(8);
          doc.setTextColor(...GOLD);
          doc.text(card.timing.map((k) => `[${k[0].toUpperCase()}${k.slice(1)}]`).join(" "), M + tw + 4 + nameW + 3, y + 5);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setTextColor(...INK);
        }
        if (card?.text) {
          doc.setFont("helvetica", "italic");
          doc.setFontSize(8);
          doc.setTextColor(...MUTED);
          const rules = (doc.splitTextToSize(safe(card.text.replace(/:rb_[a-z0-9_]+:/g, "").replace(/\s+/g, " ")), CONTENT_W - tw - 4) as string[]).slice(0, 3);
          doc.text(rules, M + tw + 4, y + 10);
        }
        if (h.note.trim()) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(...INK);
          const note = (doc.splitTextToSize(safe(t("pdf.note", { s: h.note })), CONTENT_W - tw - 4) as string[]).slice(0, 4);
          doc.text(note, M + tw + 4, y + th - 6);
        }
        y += rowH;
      }
    }

    // footer on each page of this matchup
    const last = doc.getNumberOfPages();
    for (let p = last - pageNo + 1; p <= last; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text("Riftbound Matchup Tracker", M, PAGE_H - 8);
      doc.text(t("pdf.page", { n: p }), PAGE_W - M, PAGE_H - 8, { align: "right" });
    }
    doc.setPage(last);
  }

  doc.save(fileName(deck.name));
  return entries.length;
}
