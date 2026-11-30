"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check, Plus, Search } from "lucide-react";
import { categories, idr, services, studioPhone, studioWhatsAppUrl, type Category, type Locale, type Service } from "@/lib/catalogue";
import { categoryContent, content, serviceDescriptions } from "@/lib/content";
import { categoryImages } from "@/lib/images";
import { useBooking } from "./booking-state";
import { Dialog } from "./dialog";

const priceSheets: readonly (readonly Category[])[] = [["nails"], ["eyelash_extension"], ["lash_lifting", "brow"]];
const priceGroups: Record<Category, readonly (readonly Service["section"][])[]> = {
  nails: [["main"], ["extra"], ["removal"], ["art"]],
  eyelash_extension: [["main", "removal"], ["extra"]],
  lash_lifting: [["main"]],
  brow: [["main"], ["extra"]],
};

const priceFormat = {
  id: new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }),
  en: new Intl.NumberFormat("en", { maximumFractionDigits: 3 }),
};

function SheetPrice({ service, locale }: { service: Service; locale: Locale }) {
  const t = content[locale];
  const prefix = service.price_type === "from" ? t.from : "";
  const unit = service.unit === "finger" || service.unit === "10_fingers" ? t.units[service.unit] : "";
  return <span className="sheet-price">
    <span aria-hidden="true" className="sheet-price-display">
      {prefix}{priceFormat[locale].format(service.price_idr / 1000)}{unit && <small>{unit}</small>}
    </span>
    <span className="sr-only">{prefix}{idr(service.price_idr)} {t.units[service.unit]}</span>
  </span>;
}

function Price({ service, locale }: { service: Service; locale: Locale }) {
  const t = content[locale];
  return <span className="price">
    {service.price_type === "from" && t.from}{idr(service.price_idr)}
    {t.units[service.unit] && <small> {t.units[service.unit]}</small>}
  </span>;
}

function TreatmentDetail({ service, locale, onClose }: { service: Service; locale: Locale; onClose: () => void }) {
  const t = content[locale];
  const { add, selection, changeQuantity } = useBooking();
  const related = service.section === "main" ? services.filter(item =>
    item.category === service.category && (item.section === "extra" || item.section === "art" || item.id === "lash-removal-new-set"),
  ) : [];
  const selected = selection.find(item => item.id === service.id);
  const [draftQuantity, setDraftQuantity] = useState(1);
  const quantity = selected?.quantity ?? draftQuantity;
  const notes = service.id === "lash-removal-new-set" ? t.removalNote
    : service.id === "brow-lamination" ? t.browIncludes
    : service.id === "brow-lamination-tint" ? t.browTintIncludes : null;

  return <Dialog label={service.name} closeLabel={t.close} onClose={onClose}>
    <p className="eyebrow">{categoryContent[service.category].name} · {t.sections[service.section]}</p>
    <div className="detail-intro">
      <figure>
        <Image src={categoryImages[service.category]} alt={categoryContent[service.category].alt[locale]} sizes="108px" />
      </figure>
      <div>
        <p className="detail-price"><Price service={service} locale={locale} /></p>
        <p>{serviceDescriptions[service.id]?.[locale] ?? categoryContent[service.category].description[locale]}</p>
        {notes && <p>{notes}</p>}
      </div>
    </div>
    {service.category === "nails" && service.section === "main" && <p className="subtle">{t.nailsIncludes}</p>}
    <p className="subtle">{t.source} {t.draftPrice} {service.unit === "unspecified" && t.unitPending} {!service.auto_quote_allowed && t.pricingPending}</p>
    {service.unit === "finger" && <label className="qty-field detail-quantity">
      <span>{t.quantity}</span>
      <select value={quantity} onChange={event => {
        const next = Number(event.target.value);
        if (selected) changeQuantity(service.id, next);
        else setDraftQuantity(next);
      }}>
        {Array.from({ length: 10 }, (_, index) => <option key={index + 1}>{index + 1}</option>)}
      </select>
    </label>}
    <button type="button" className="button button-dark" aria-disabled={Boolean(selected)} onClick={() => { if (!selected) add(service.id, quantity); }}>
      {selected ? t.added : t.addRequest}{selected ? <Check size={17} /> : <Plus size={17} />}
    </button>
    {related.length > 0 && <>
      <h3 className="related-heading">{t.related}</h3>
      <ul className="related-list">
        {related.map(item => {
          const picked = selection.some(selectionItem => selectionItem.id === item.id);
          return <li key={item.id}>
            <div><span>{item.name}</span><small><Price service={item} locale={locale} /> · {t.booking.pending}</small></div>
            <button type="button" className="icon-button" aria-label={`${picked ? t.added : t.add}: ${item.name}`}
              aria-disabled={picked} onClick={() => { if (!picked) add(item.id); }}>
              {picked ? <Check size={17} /> : <Plus size={18} />}
            </button>
          </li>;
        })}
      </ul>
    </>}
  </Dialog>;
}

export function Catalogue({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const t = content[locale];
  const { category, setCategory, selection, add } = useBooking();
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Service | null>(null);
  const filter = query.toLowerCase().trim();
  const matches = useMemo(() => services.filter(service =>
    (category === "all" || service.category === category) && (service.name.toLowerCase().includes(filter)
      || categoryContent[service.category].name.toLowerCase().includes(filter)),
  ), [category, filter]);
  const sheets = priceSheets.map(sheet => sheet.flatMap(category => {
    const entries = matches.filter(service => service.category === category);
    if (!entries.length) return [];
    return [{
      category,
      groups: priceGroups[category].flatMap(sections => {
        const groupEntries = entries.filter(service => sections.includes(service.section));
        return groupEntries.length ? [{ section: sections[0], entries: groupEntries }] : [];
      }),
    }];
  })).filter(sheet => sheet.length > 0);
  const options: (Category | "all")[] = ["all", ...categories];
  const Title = full ? "h1" : "h2";
  const CategoryTitle = full ? "h2" : "h3";

  return <section id="prices" className="catalogue-section section-space">
    <div className="container">
      <div className="section-heading catalogue-heading" data-reveal>
        <p className="eyebrow">{t.catalogue}</p>
        <Title>{t.catalogueTitle}</Title>
        <p>{t.catalogueBody}</p>
      </div>
      <div className="catalogue-controls">
        <div className="filters" role="group" aria-label={t.nav.treatments}>
          {options.map(option => <button key={option} type="button" aria-pressed={category === option}
            onClick={() => setCategory(option)}>{option === "all" ? t.all : categoryContent[option].name}</button>)}
        </div>
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">{t.search}</span>
          <input type="search" placeholder={t.searchHint} value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <div className="catalogue-meta">
        <p className="result-count" role="status">{matches.length} {t.results}</p>
        {sheets.length > 0 && <p>{t.catalogueUnit}</p>}
      </div>
      {sheets.length > 0 ? <div className="price-sheets">
        {sheets.map(sheet => <article className="price-sheet" key={sheet[0].category}>
          <p className="price-sheet-kicker">{t.nav.prices}</p>
          {sheet.map(({ category, groups }) => <section className="price-sheet-category" key={category}>
            <CategoryTitle className="price-sheet-title">{category === "nails" ? "Nails" : categoryContent[category].name}</CategoryTitle>
            {groups.map(({ section, entries }) => <div className="price-sheet-group" key={section}>
              {section !== "main" && <p className="price-sheet-subheading">
                {category === "eyelash_extension" && section === "extra" ? t.catalogueAddOns : t.sections[section]}
              </p>}
              <ul className="treatment-list">
                {entries.map(service => {
                  const picked = selection.some(item => item.id === service.id);
                  const inclusion = service.id === "brow-lamination" ? t.browIncludes
                    : service.id === "brow-lamination-tint" ? t.browTintIncludes : null;
                  return <li className="treatment-row" key={service.id}>
                    <div className="treatment-name">
                      <button type="button" className="treatment-detail-link" onClick={() => setDetail(service)}>{service.name}</button>
                      {inclusion && <small>{inclusion}</small>}
                    </div>
                    <SheetPrice service={service} locale={locale} />
                    <button type="button" className="icon-button add-button" aria-label={`${picked ? t.added : t.add}: ${service.name}`}
                      aria-disabled={picked} onClick={() => { if (!picked) add(service.id); }}>
                      {picked ? <Check size={17} /> : <Plus size={17} />}
                    </button>
                  </li>;
                })}
              </ul>
              {!filter && category === "nails" && section === "removal" && <p className="price-sheet-note">{t.nailsIncludes}</p>}
            </div>)}
          </section>)}
          {!filter && sheet.some(({ category }) => category === "eyelash_extension") && <div className="price-sheet-note price-sheet-contact">
            <a href={studioWhatsAppUrl} target="_blank" rel="noopener noreferrer">
              <Image className="contact-icon" src="/icons/whatsapp.svg" width={15} height={15} alt="" />
              {t.wa} +{studioPhone}
            </a>
          </div>}
          {!filter && sheet.some(({ category }) => category === "lash_lifting" || category === "brow")
            && <p className="price-sheet-note">{t.catalogueGuarantee}</p>}
        </article>)}
      </div> : <div className="empty-results">
        <p>{t.empty}</p>
        <button type="button" className="button button-outline" onClick={() => { setQuery(""); setCategory("all"); }}>{t.reset}</button>
      </div>}
    </div>
    {detail && <TreatmentDetail service={detail} locale={locale} onClose={() => setDetail(null)} />}
  </section>;
}
