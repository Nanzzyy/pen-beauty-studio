import type { MetadataRoute } from "next";
import { locales, route, type RoutePage } from "@/lib/catalogue";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: RoutePage[] = ["home", "services", "privacy"];
  return pages.flatMap(page => locales.map(locale => ({
    url: siteUrl + route(locale, page),
    alternates: { languages: {
      id: siteUrl + route("id", page),
      en: siteUrl + route("en", page),
      "x-default": siteUrl + route("id", page),
    } },
  })));
}
