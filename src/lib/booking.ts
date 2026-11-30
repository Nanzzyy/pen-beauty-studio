import * as z from "zod/mini";
import { business, serviceById, studioWhatsAppUrl, type Locale, type Service } from "./catalogue";

// Keep validation compatible with the production Content Security Policy.
z.config({ jitless: true });

export type Selection = { id: string; quantity: number };
export type BookingFields = {
  name: string;
  date: string;
  time: string;
  notes: string;
};

export function normalizeQuantity(service: Service, quantity: number) {
  if (service.unit !== "finger" || !Number.isFinite(quantity)) return 1;
  return Math.max(1, Math.min(10, Math.trunc(quantity)));
}

export function bookingLines(selection: readonly Selection[]) {
  const selected = new Map(selection.map(item => [item.id, item.quantity]));
  return [...selected].flatMap(([id, requestedQuantity]) => {
    const service = serviceById.get(id);
    if (!service) return [];
    return [{ service, quantity: normalizeQuantity(service, requestedQuantity) }];
  });
}

export function restoreSelections(raw: string | null) {
  const decoded = z.safeParse(z.array(z.object({ id: z.string(), quantity: z.number() })), JSON.parse(raw ?? "[]"));
  if (!decoded.success) return [];
  return bookingLines(decoded.data).map(({ service, quantity }) => ({ id: service.id, quantity }));
}

const witaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: business.timezone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayWita(now = new Date()) {
  const parts = Object.fromEntries(witaDate.formatToParts(now).map(part => [part.type, part.value]));
  return [parts.year, parts.month, parts.day].join("-");
}

export function validateBooking(input: BookingFields, now = new Date()) {
  return z.safeParse(z.object({
    name: z.string().check(z.trim(), z.minLength(1), z.maxLength(80)),
    date: z.iso.date().check(z.refine(value => value >= todayWita(now))),
    time: z.string().check(z.regex(/^([01]\d|2[0-3]):[0-5]\d$/)),
    notes: z.string().check(z.trim(), z.maxLength(500)),
  }), input);
}

export function whatsappLink(message: string) {
  return studioWhatsAppUrl + "?text=" + encodeURIComponent(message);
}

export function bookingMessage(locale: Locale, fields: BookingFields, selection: ReturnType<typeof bookingLines>) {
  const en = locale === "en";
  const lines = selection.map(({ service, quantity }) => {
    const count = service.unit === "finger" ? ` × ${quantity} ${en ? "nail(s)" : "jari"}` : "";
    const set = service.unit === "10_fingers" ? (en ? " (10-nail set)" : " (1 set / 10 jari)") : "";
    return `• ${service.name}${count}${set}`;
  });
  return [
    en ? "Hello Pen Beauty Studio, I’d like to request a studio appointment." : "Halo Pen Beauty Studio, saya ingin mengajukan jadwal perawatan di studio.",
    `${en ? "Name" : "Nama"}: ${fields.name}`,
    `${en ? "Preferred date and time" : "Tanggal dan jam pilihan"}: ${fields.date}, ${fields.time} WITA`,
    "",
    en ? "Requested treatments" : "Pilihan perawatan",
    ...lines,
    "",
    ...(fields.notes ? [`${en ? "Notes" : "Catatan"}: ${fields.notes}`] : []),
    en ? "Please confirm availability and studio pricing. Thank you!" : "Mohon konfirmasi ketersediaan dan harga studio. Terima kasih!",
  ].join("\n");
}
