"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { type Category, type Locale } from "@/lib/catalogue";
import { categoryContent, content } from "@/lib/content";
import { categoryImages } from "@/lib/images";
import { useBooking } from "./booking-state";
import { Dialog } from "./dialog";

const galleryItems: Category[] = ["nails", "brow", "eyelash_extension"];

export function Gallery({ locale }: { locale: Locale }) {
  const t = content[locale];
  const [active, setActive] = useState<Category | null>(null);
  const [failed, setFailed] = useState<Category[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const { setCategory } = useBooking();

  function move(offset: number) {
    setActive(current => current
      ? galleryItems[(galleryItems.indexOf(current) + offset + galleryItems.length) % galleryItems.length]
      : null);
  }

  function artwork(category: Category, sizes: string) {
    const alt = categoryContent[category].alt[locale];
    return failed.includes(category) ? (
      <span className="image-fallback" role="img" aria-label={alt}>
        {locale === "id" ? "Ilustrasi tidak tersedia" : "Illustration unavailable"}
      </span>
    ) : <Image src={categoryImages[category]} alt={alt} sizes={sizes}
      onError={() => setFailed(items => items.includes(category) ? items : [...items, category])} />;
  }

  return <section id="gallery" className="gallery-section section-space">
    <div className="container">
      <div className="section-heading" data-reveal>
        <p className="eyebrow">{t.galleryLabel}</p>
        <h2>{t.galleryTitle}</h2>
        <p>{t.galleryBody}</p>
      </div>
      <div className="gallery-grid" data-reveal>
        {galleryItems.map(category => <button key={category} type="button" className="gallery-tile"
          aria-label={`${t.openImage}: ${categoryContent[category].name}`} onClick={() => setActive(category)} data-reveal-item>
          {artwork(category, "(max-width: 650px) 90vw, 33vw")}
          <span className="gallery-zoom" aria-hidden="true"><ArrowUpRight size={18} /></span>
        </button>)}
      </div>
    </div>
    {active && <Dialog label={categoryContent[active].name} closeLabel={t.close} onClose={() => setActive(null)}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="lightbox-image" onTouchStart={event => {
        const point = event.touches[0];
        touch.current = { x: point.clientX, y: point.clientY };
      }} onTouchEnd={event => {
        const start = touch.current;
        touch.current = null;
        const point = event.changedTouches[0];
        if (!start || !point) return;
        const distance = point.clientX - start.x;
        if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(point.clientY - start.y)) {
          move(distance > 0 ? -1 : 1);
        }
      }}>{artwork(active, "(max-width: 650px) 85vw, 520px")}</div>
      <div className="lightbox-actions">
        <div>
          <button type="button" className="icon-button" aria-label={t.prevImage} onClick={() => move(-1)}><ArrowLeft size={17} /></button>
          <button type="button" className="icon-button" aria-label={t.nextImage} onClick={() => move(1)}><ArrowRight size={17} /></button>
        </div>
        <a href="#prices" className="text-link" onClick={() => { setCategory(active); setActive(null); }}>{t.nav.prices}<ArrowUpRight size={16} /></a>
      </div>
    </Dialog>}
  </section>;
}
