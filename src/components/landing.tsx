import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Plus, Sparkle } from "lucide-react";
import { categories, idr, route, services, type Locale } from "@/lib/catalogue";
import { categoryContent, content } from "@/lib/content";
import { categoryImages, hero } from "@/lib/images";
import { CategoryLink } from "./actions";
import { StudioLogo } from "./studio-logo";

export function Hero({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="hero">
    <div className="container hero-grid">
      <div className="hero-content">
        <p className="eyebrow" data-hero-copy><Sparkle size={16} strokeWidth={1.4} />{t.place}</p>
        <h1><span data-hero-copy>{t.hero[0]}</span><em data-hero-copy>{t.hero[1]}</em></h1>
        <p className="hero-summary" data-hero-copy>{t.heroBody}</p>
        <div className="hero-actions" data-hero-copy>
          <a className="button button-dark" href="#booking">{t.book}<ArrowUpRight size={17} /></a>
          <a className="text-link" href="#treatments">{t.explore}<ArrowRight size={16} /></a>
        </div>
      </div>
      <figure className="hero-visual">
        <div className="hero-photo">
          <Image src={hero} alt={t.heroImageAlt}
            sizes="(max-width: 760px) 90vw, (max-width: 1250px) 47vw, 620px" loading="eager" fetchPriority="high" data-hero-image />
        </div>
      </figure>
      <a className="scroll-link eyebrow" href="#about" aria-label={t.scroll}><ArrowDown size={15} />{t.scroll}</a>
    </div>
  </section>;
}

export function Introduction({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section id="about" className="intro-section section-space">
    <div className="container intro-grid" data-reveal>
      <p className="eyebrow"><Sparkle size={16} strokeWidth={1.4} />{t.aboutLabel}</p>
      <div>
        <h2>{t.aboutTitle}</h2>
        <p>{t.aboutBody}</p>
      </div>
      <span className="intro-flourish"><StudioLogo seal /></span>
    </div>
  </section>;
}

export function Treatments({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section id="treatments" className="treatments-section section-space">
    <div className="container">
      <div className="section-heading heading-with-link" data-reveal>
        <div>
          <p className="eyebrow">{t.signature}</p>
          <h2>{t.signatureTitle}</h2>
          <p>{t.signatureBody}</p>
        </div>
        <Link href={route(locale, "services")} className="text-link">{t.nav.prices}<ArrowUpRight size={16} /></Link>
      </div>
      <div className="category-grid" data-reveal>
        {categories.map(category => {
          const copy = categoryContent[category];
          const primary = services.filter(service => service.category === category && service.section === "main" && service.unit === "treatment");
          const price = Math.min(...primary.map(service => service.price_idr));
          return <article key={category} data-reveal-item>
            <CategoryLink category={category}>
              <div className="category-photo">
                <Image src={categoryImages[category]} alt={copy.alt[locale]} sizes="(max-width: 650px) 46vw, (max-width: 1000px) 46vw, 290px" />
              </div>
              <p className="eyebrow">{copy.name}</p>
              <div className="category-title"><h3>{copy.title[locale]}</h3><ArrowUpRight size={21} strokeWidth={1.5} /></div>
              <p className="category-description">{copy.description[locale]}</p>
              {Number.isFinite(price) && <p className="category-price">{t.from}{idr(price)} <small>· {t.referencePrice}</small></p>}
            </CategoryLink>
          </article>;
        })}
      </div>
    </div>
  </section>;
}

export function Faq({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="faq-section section-space">
    <div className="container faq-grid">
      <div className="section-heading" data-reveal><p className="eyebrow">FAQ</p><h2>{t.faqTitle}</h2></div>
      <div>
        {t.faq.map(([question, answer]) => <details key={question} name="studio-faq">
          <summary>{question}<Plus size={18} aria-hidden="true" /></summary>
          <p>{answer}</p>
        </details>)}
      </div>
    </div>
  </section>;
}
