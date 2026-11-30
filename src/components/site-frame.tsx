import type { ReactNode } from "react";
import type { Locale, RoutePage } from "@/lib/catalogue";
import { BookingProvider } from "./booking-state";
import { Navigation } from "./navigation";
import { SiteFooter } from "./site-footer";
import { PageMotion } from "./motion";

export function SiteFrame({ children, locale, page }: { children: ReactNode; locale: Locale; page: RoutePage }) {
  return <BookingProvider>
    <Navigation locale={locale} page={page} />
    <main id="main" tabIndex={-1}>{children}</main>
    <SiteFooter locale={locale} page={page} />
    <PageMotion />
  </BookingProvider>;
}
