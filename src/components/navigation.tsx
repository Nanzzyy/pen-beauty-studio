"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { route, type Locale, type RoutePage } from "@/lib/catalogue";
import { content } from "@/lib/content";
import { useBooking } from "./booking-state";
import { useEnterMotion } from "./motion";
import { StudioLogo } from "./studio-logo";

const anchors = { home: "", about: "#about", treatments: "#treatments", prices: "#prices", gallery: "#gallery", contact: "#contact" };

export function Navigation({ locale, page }: { locale: Locale; page: RoutePage }) {
  const t = content[locale];
  const { selection } = useBooking();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<keyof typeof anchors | null>(page === "services" ? "prices" : page === "home" ? "home" : null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const home = route(locale);
  const bookHref = (page === "services" ? route(locale, "services") : home) + "#booking";
  useEnterMotion(menuRef, open);

  useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.find(entry => entry.isIntersecting);
      if (visible) setActive(visible.target.id as keyof typeof anchors || "home");
    }, { rootMargin: "-20% 0px -64% 0px" });
    for (const id of Object.values(anchors)) {
      const section = id ? document.getElementById(id.slice(1)) : document.querySelector(".hero");
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [page, locale]);

  const links = Object.entries(anchors).map(([key, anchor]) => (
    <Link href={key === "contact" ? "#contact" : (page === "services" && key === "prices" ? route(locale, "services") : home) + anchor}
      aria-current={active === key ? (key === "home" ? "page" : "location") : undefined}
      key={key} onClick={() => setOpen(false)}>{t.nav[key as keyof typeof t.nav]}</Link>
  ));
  const language = <div className="language" role="group" aria-label={t.language}>
    <Link href={route("id", page)} scroll={false} hrefLang="id" lang="id" aria-current={locale === "id" ? "page" : undefined}>ID<span className="sr-only"> Bahasa Indonesia</span></Link>
    <span aria-hidden="true">/</span>
    <Link href={route("en", page)} scroll={false} hrefLang="en" lang="en" aria-current={locale === "en" ? "page" : undefined}>EN<span className="sr-only"> English</span></Link>
  </div>;
  const book = <Link className="button button-dark nav-book" href={bookHref} onClick={() => setOpen(false)}>
    {t.book}{selection.length > 0 && <span className="count-bubble">{selection.length}</span>}<ArrowUpRight size={15} />
  </Link>;

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">{t.skip}</a>
      <div className="nav-inner container">
        <Link href={home} aria-label="Pen Beauty Studio" onClick={() => setOpen(false)}><StudioLogo /></Link>
        <nav className="desktop-nav" aria-label={t.menu}>{links}</nav>
        <div className="nav-actions">
          {language}{book}
          <button ref={toggle} type="button" className="icon-button mobile-toggle" aria-label={open ? t.close : t.menu}
            aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(value => !value)}>
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      <div id="mobile-navigation" ref={menuRef} hidden={!open} className="mobile-navigation">
        <nav className="container" aria-label={t.menu}>{links}{book}</nav>
      </div>
    </header>
  );
}
