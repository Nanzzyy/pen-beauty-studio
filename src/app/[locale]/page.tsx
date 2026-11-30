import { Booking } from "@/components/booking";
import { Catalogue } from "@/components/catalogue";
import { Gallery } from "@/components/gallery";
import { Faq, Hero, Introduction, Treatments } from "@/components/landing";
import { SiteFrame } from "@/components/site-frame";
import { business, route, studioPhone, type Locale } from "@/lib/catalogue";
import { indexable, pageMetadata, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, "home");
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const schema = {
    "@context": "https://schema.org", "@type": "BeautySalon",
    name: business.name, url: siteUrl + route(locale),
    address: business.location.address, telephone: "+" + studioPhone,
  };
  return <SiteFrame locale={locale} page="home">
    {indexable && <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
    }} />}
    <Hero locale={locale} />
    <Introduction locale={locale} />
    <Treatments locale={locale} />
    <Catalogue locale={locale} />
    <Gallery locale={locale} />
    <Booking locale={locale} />
    <Faq locale={locale} />
  </SiteFrame>;
}
