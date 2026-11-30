import masterData from "../data/catalogue.json";

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];

export const categories = ["nails", "eyelash_extension", "lash_lifting", "brow"] as const;
export type Category = (typeof categories)[number];
export type Service = {
  id: string;
  category: Category;
  name: string;
  price_idr: number;
  price_type: "fixed" | "from";
  unit: "treatment" | "finger" | "10_fingers" | "unspecified";
  section: "main" | "extra" | "removal" | "art";
  service_mode: "home_service";
  source: string;
  owner_confirmed: boolean;
  notes: string | null;
  auto_quote_allowed: boolean;
  compatible_with?: string[];
};

export const services: readonly Service[] = masterData.services as Service[];
export const serviceById = new Map(services.map(service => [service.id, service]));
export const { business } = masterData;
export const studioPhone = business.contacts.studio_phone.number;
export const studioWhatsAppUrl = "https://wa.me/" + studioPhone;
export const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(business.location.address);

export const routePages = { home: "", services: "/services", privacy: "/privacy" } as const;
export type RoutePage = keyof typeof routePages;
export function route(locale: Locale, page: RoutePage = "home") {
  return "/" + locale + routePages[page];
}

export function isLocale(value: string): value is Locale {
  return value === "id" || value === "en";
}

const idrFormat = new Intl.NumberFormat("id-ID");
export function idr(amount: number) {
  return "Rp" + idrFormat.format(amount);
}
