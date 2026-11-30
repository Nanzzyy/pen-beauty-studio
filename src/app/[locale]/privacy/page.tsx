import { SiteFrame } from "@/components/site-frame";
import { type Locale } from "@/lib/catalogue";
import { content } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).locale, "privacy");
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  const t = content[locale];
  return <SiteFrame locale={locale} page="privacy">
    <article className="container section-space privacy-page">
      <h1>{t.privacy}</h1>
      {t.privacySections.map(([label, body]) => <section key={label}><h2>{label}</h2><p>{body}</p></section>)}
    </article>
  </SiteFrame>;
}
