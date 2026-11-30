import { Booking } from "@/components/booking";
import { Catalogue } from "@/components/catalogue";
import { SiteFrame } from "@/components/site-frame";
import { type Locale } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, "services");
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  return <SiteFrame locale={locale} page="services">
    <Catalogue locale={locale} full />
    <Booking locale={locale} />
  </SiteFrame>;
}
