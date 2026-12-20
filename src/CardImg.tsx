import { useEffect, useState } from "react";
import type { Card } from "./types";
import { previewUrl } from "./catalog";

export function CardImg({ card, className }: { card: Card; className?: string }) {
  const [src, setSrc] = useState(card.img);
  useEffect(() => setSrc(card.img), [card.img]);
  return (
    <img
      className={className}
      src={src}
      alt={card.name}
      loading="lazy"
      data-preview={previewUrl(card)}
      data-preview-fallback={card.imgFallback}
      onError={() => src !== card.imgFallback && setSrc(card.imgFallback)}
    />
  );
}

const PREVIEW_W = 280;
const PREVIEW_H = 391;

export function HoverPreview() {
  const [state, setState] = useState<{ url: string; x: number; y: number } | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const move = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest?.("[data-preview]") as HTMLElement | null;
      window.clearTimeout(timer);
      if (!el || !el.dataset.preview) return setState(null);
      const url = el.dataset.preview;
      const place = () => {
        const gap = 24;
        const x = e.clientX + gap + PREVIEW_W > window.innerWidth ? e.clientX - gap - PREVIEW_W : e.clientX + gap;
        const y = Math.max(8, Math.min(e.clientY - PREVIEW_H / 2, window.innerHeight - PREVIEW_H - 8));
        setState({ url, x: Math.max(8, x), y });
      };
      if (state?.url === url) place();
      else timer = window.setTimeout(place, 180);
    };
    const hide = () => {
      window.clearTimeout(timer);
      setState(null);
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mousedown", hide);
    document.addEventListener("scroll", hide, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mousedown", hide);
      document.removeEventListener("scroll", hide, true);
    };
  }, [state?.url]);
  if (!state) return null;
  return (
    <div className="hover-preview" style={{ left: state.x, top: state.y }}>
      <img src={state.url} alt="" />
    </div>
  );
}

export function DomainDots({ domains }: { domains: string[] }) {
  return (
    <span className="dots">
      {domains.map((d) => (
        <i key={d} className={`dot d-${d.toLowerCase()}`} title={d} />
      ))}
    </span>
  );
}
