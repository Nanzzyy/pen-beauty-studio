import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { business, mapsUrl, route, studioPhone, studioWhatsAppUrl, type Locale, type RoutePage } from "@/lib/catalogue";
import { content } from "@/lib/content";
import { StudioLogo } from "./studio-logo";

function listedHourRanges(locale: Locale) {
  const dayNames = content[locale].weekdays;
  const days = Object.values(business.listed_hours);
  const ranges: string[] = [];
  for (let start = 0; start < days.length; start++) {
    const hours = days[start];
    if (!hours) continue;
    let end = start;
    while (days[end + 1] === hours) end++;
    const label = start === end ? dayNames[start] : dayNames[start] + "–" + dayNames[end];
    const time = (locale === "id" ? hours.replaceAll(":", ".") : hours).replace("-", "–");
    ranges.push(label + ", " + time + " WITA");
    start = end;
  }
  return ranges;
}

export function SiteFooter({ locale, page }: { locale: Locale; page: RoutePage }) {
  const t = content[locale];
  const home = route(locale);
  const bookingHref = route(locale, page === "services" ? "services" : "home") + "#booking";

  return (
    <footer id="footer" className="site-footer">
      <div className="container">
        <div className="footer-top">
          <Link href={home} aria-label={business.name} className="footer-logo"><StudioLogo seal /></Link>
          <div>
            <p className="footer-title">{business.name}</p>
            <p className="footer-location">{t.place}</p>
          </div>
          <Link href={bookingHref} className="button footer-book">{t.book}<ArrowUpRight size={17} /></Link>
        </div>

        <div className="footer-grid">
          <nav className="footer-column" aria-labelledby="footer-navigation-heading">
            <h2 id="footer-navigation-heading">{t.footerNavigation}</h2>
            <ul className="footer-nav-links">
              <li><Link href={home + "#about"}>{t.nav.about}</Link></li>
              <li><Link href={home + "#treatments"}>{t.nav.treatments}</Link></li>
              <li><Link href={route(locale, "services")}>{t.nav.prices}</Link></li>
              <li><Link href={home + "#gallery"}>{t.nav.gallery}</Link></li>
            </ul>
          </nav>

          <section className="footer-column">
            <h2>{t.visit}</h2>
            <address className="footer-address">{business.location.address}</address>
            <a className="footer-map" href={mapsUrl} target="_blank" rel="noopener noreferrer">
              {t.maps}<ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <div className="footer-hours">
              <h3>{t.hours}</h3>
              {listedHourRanges(locale).map(range => <p key={range}>{range}</p>)}
              {!business.listed_hours.fri && <p>{t.friday}</p>}
            </div>
          </section>

          <section id="contact" className="footer-column">
            <h2>{t.nav.contact}</h2>
            <ul className="footer-contact-links">
              <li>
                <a href={`tel:+${studioPhone}`}>
                  <span className="footer-contact-icon" aria-hidden="true"><Phone size={18} /></span>
                  <span><small>{t.phone}</small>+{studioPhone}</span>
                </a>
              </li>
              <li>
                <a href={studioWhatsAppUrl} target="_blank" rel="noopener noreferrer">
                  <span className="footer-contact-icon" aria-hidden="true">
                    <Image src="/icons/whatsapp.svg" width={18} height={18} alt="" />
                  </span>
                  <span><small>{t.wa}</small>+{studioPhone}</span>
                </a>
              </li>
              <li>
                <a href={business.contacts.instagram_provided} target="_blank" rel="noopener noreferrer">
                  <span className="footer-contact-icon" aria-hidden="true">
                    <Image src="/icons/instagram.svg" width={18} height={18} alt="" />
                  </span>
                  <span><small>Instagram</small>@penbeautystudio</span>
                </a>
              </li>
            </ul>
          </section>
        </div>
        <p className="footer-note">{t.contactPending}</p>

        <div className="footer-bottom">
          <p>© 2026 {business.name}</p>
          <Link href={route(locale, "privacy")}>{t.privacy}</Link>
        </div>
      </div>
    </footer>
  );
}
