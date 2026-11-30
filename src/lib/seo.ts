import type { Metadata } from "next";
import { business, route, type Locale, type RoutePage } from "./catalogue";
import { content } from "./content";

const isVercelPreview = process.env.VERCEL_ENV === "preview";
const vercelHost = isVercelPreview
  ? process.env.VERCEL_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const configuredOrigin = process.env.SITE_URL || (vercelHost ? "https://" + vercelHost : undefined);

export const siteUrl = new URL(configuredOrigin || "http://localhost:3000").origin;
export const indexable = Boolean(!isVercelPreview && configuredOrigin && siteUrl.startsWith("https://")
  && business.publication_status === "owner_approved"
  && business.location.owner_confirmed
  && business.contacts.studio_phone.owner_confirmed);

export function pageMetadata(locale: Locale, page: RoutePage): Metadata {
  const t = content[locale];
  const path = route(locale, page);
  const title = page === "home" ? t.seoTitle : `${page === "services" ? t.catalogue : t.privacy} | ${business.name}`;
  const description = page === "services" ? t.catalogueBody : page === "privacy" ? t.privacySections[0][1] : t.seoDescription;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: path, languages: { id: route("id", page), en: route("en", page), "x-default": route("id", page) } },
    openGraph: { title, description, url: path, siteName: business.name, locale: locale === "id" ? "id_ID" : "en_US", type: "website",
      images: [{ url: "/pen-beauty-preview.webp", width: 512, height: 512, alt: t.heroImageAlt }] },
    robots: { index: indexable, follow: indexable },
  };
}
