import { describe, expect, it } from "vitest";
import { bookingLines, bookingMessage, restoreSelections, todayWita, validateBooking, whatsappLink } from "../../src/lib/booking";
import { business, categories, serviceById, services } from "../../src/lib/catalogue";

const makeSelection = (id: string, quantity = 1) => ({ id, quantity });
const basic = makeSelection("basic-gel-polish");
const overlay = makeSelection("builder-overlay-gel", 2);
const french = makeSelection("cat-eye-chrome-french", 2);

describe("Catalogue and booking selection", () => {
  it("retains all 36 reference entries and their original provenance", () => {
    expect(serviceById.size).toBe(36);
    expect(categories.map(category => services.filter(service => service.category === category).length)).toEqual([14, 13, 4, 5]);
    expect(services.every(s => Number.isSafeInteger(s.price_idr) && s.service_mode === "home_service" && s.price_idr > 0)).toBe(true);
  });

  it("normalizes set and per-nail quantities and discards stale selections", () => {
    const lines = bookingLines([basic, overlay, french, makeSelection(french.id, 12), makeSelection("missing")]);
    expect(lines.map(({ service, quantity }) => [service.id, quantity])).toEqual([
      [basic.id, 1], [overlay.id, 1], [french.id, 10],
    ]);
  });

  it("restores treatment IDs and quantities saved during a previous visit", () => {
    expect(restoreSelections(JSON.stringify([basic, overlay, french, makeSelection(french.id, 15), makeSelection("missing")]))).toEqual([
      basic, { ...overlay, quantity: 1 }, { ...french, quantity: 10 },
    ]);
    expect(restoreSelections("{}")).toEqual([]);
    expect(restoreSelections(null)).toEqual([]);
  });
});

describe("Studio appointment inquiry", () => {
  const now = new Date("2026-11-30T16:00:00Z");
  const fields = { name: " Made ", date: "2026-12-01", time: "10:30", notes: "Gel & French + soft pink 🌸" };

  it("uses WITA across the UTC midnight boundary and validates real dates", () => {
    expect(todayWita(new Date("2026-11-30T15:59:59Z"))).toBe("2026-11-30");
    expect(todayWita(now)).toBe("2026-12-01");
    expect(validateBooking(fields, now).success).toBe(true);
    for (const invalid of ["2026-11-30", "2026-12-32", "2026-12-1"]) {
      expect(validateBooking({ ...fields, date: invalid }, now).success).toBe(false);
    }
  });

  it("validates name, time, and optional notes without requiring a location", () => {
    expect(validateBooking({ ...fields, notes: "" }, now).success).toBe(true);
    expect(validateBooking({ ...fields, name: " " }, now).success).toBe(false);
    expect(validateBooking({ ...fields, time: "24:00" }, now).success).toBe(false);
    expect(validateBooking({ ...fields, notes: "x".repeat(501) }, now).success).toBe(false);
  });

  it("encodes the bilingual studio inquiry for the primary studio number", () => {
    for (const locale of ["id", "en"] as const) {
      const message = bookingMessage(locale, fields, bookingLines([basic, overlay, french]));
      const url = new URL(whatsappLink(message));
      expect(url.hostname).toBe("wa.me");
      expect(url.pathname).toBe("/" + business.contacts.studio_phone.number);
      expect(url.searchParams.get("text")).toBe(message);
      expect(message).toContain(locale === "id" ? "× 2 jari" : "× 2 nail(s)");
      expect(message).toContain(locale === "id" ? "1 set / 10 jari" : "10-nail set");
      expect(message).toContain("2026-12-01, 10:30 WITA");
      expect(message).toContain(fields.notes);
      expect(message).toMatch(/harga studio|studio pricing/);
      expect(message).not.toMatch(/Rp\d|Home Service|Area:/i);
    }
  });
});
