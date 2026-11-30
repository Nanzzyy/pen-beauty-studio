import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { todayWita } from "../../src/lib/booking";
import { business } from "../../src/lib/catalogue";

test("filters all 36 treatments and supports case-insensitive search and reset", async ({ page }) => {
  await page.goto("/en/services");
  const rows = page.locator(".treatment-list > li");
  await expect(rows).toHaveCount(36);
  await expect(page.locator(".price-sheet")).toHaveCount(3);
  await expect(page.locator(".price-sheet").last().getByRole("heading")).toHaveText(["Lash Lifting", "Brow Lamination"]);
  await expect(page.getByText("Prices in thousands of rupiah (IDR)")).toBeVisible();
  await expect(rows.filter({ hasText: "Basic Gel Polish" }).locator(".sheet-price-display")).toHaveText("150");
  await expect(rows.filter({ hasText: "Builder / Overlay Gel" }).locator(".sheet-price-display")).toHaveText(/100\s*\/ 10 nails/);
  await expect(rows.filter({ hasText: "Reverse Lash Lift" }).locator(".sheet-price-display")).toHaveText("From 100");
  for (const [category, count] of [
    ["Nails & Nail Art", 14], ["Eyelash Extension", 13], ["Lash Lifting", 4], ["Brow Lamination", 5],
  ] as const) {
    await page.getByRole("button", { name: category, exact: true }).click();
    await expect(rows).toHaveCount(count);
  }
  await page.getByRole("button", { name: "All", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Search treatments" });
  await search.fill("  RuSSian  ");
  await expect(rows).toHaveCount(2);
  await search.fill("unmatched 123");
  await expect(page.getByText("No matching treatments.")).toBeVisible();
  await page.getByRole("button", { name: "Reset search" }).click();
  await expect(rows).toHaveCount(36);
});

test("previews a studio appointment for the primary studio number", async ({ page, context }) => {
  await page.goto("/en/services");
  const detail = page.getByRole("button", { name: "Basic Gel Polish", exact: true });
  await detail.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Basic Gel Polish" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Request treatment" }).click();
  await dialog.getByRole("button", { name: "Select: Cat Eye / Chrome / French Nails" }).click();
  await dialog.getByRole("button", { name: "Select: Builder / Overlay Gel" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(detail).toBeFocused();

  const studio = business.contacts.studio_phone.number;
  const booking = page.locator("#booking");
  await expect(page.locator("body")).not.toContainText(/Home Service/i);
  await expect(booking.locator(".booking-form input[type=radio], .booking-form #booking-area")).toHaveCount(0);
  await expect(page.locator("#contact a").first()).toHaveAttribute("href", "tel:+" + studio);
  await expect(page.locator('#contact a[href^="https://wa.me/"]')).toHaveAttribute("href", "https://wa.me/" + studio);
  await expect(page.locator(".price-sheet-contact a")).toHaveAttribute("href", "https://wa.me/" + studio);
  await booking.getByLabel("Number of nails: Cat Eye / Chrome / French Nails").selectOption("2");
  await expect(booking.locator(".selection-note")).toContainText("The studio will confirm prices");
  await expect(booking.locator(".selection-panel")).not.toContainText("Rp");
  const preview = booking.getByRole("button", { name: "Preview WhatsApp message" });
  await booking.getByLabel("Name", { exact: true }).fill("Made Ayu");
  await booking.getByLabel("Preferred date").fill("2020-01-01");
  await booking.getByLabel("Preferred time (WITA)").fill("10:30");
  await preview.click();
  await expect(booking.getByText("Choose today or a future date (WITA).")).toBeVisible();
  await expect(booking.getByLabel("Preferred date")).toBeFocused();
  await booking.getByLabel("Preferred date").fill(todayWita());
  await booking.getByLabel("Notes (optional)").fill("Gel & French + pink");
  await preview.click();

  const message = page.getByRole("dialog", { name: "Preview WhatsApp message" });
  await expect(message).toBeVisible();
  const href = await message.getByRole("link", { name: "Open WhatsApp" }).getAttribute("href");
  const url = new URL(href!);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe("/" + studio);
  expect(url.searchParams.get("text")).toContain("Gel & French + pink");
  expect(url.searchParams.get("text")).toContain("× 2 nail(s)");
  expect(url.searchParams.get("text")).toContain("Builder / Overlay Gel (10-nail set)");
  expect(url.searchParams.get("text")).not.toMatch(/Rp\d|Home Service|Area:/i);
  await expect(message.locator('a[href^="tel:"]')).toHaveAttribute("href", "tel:+" + studio);
  await expect(message.getByText(/Send the message manually/)).toBeVisible();
  await context.route("https://wa.me/**", route => route.fulfill({ status: 200, body: "WhatsApp test destination" }));
  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    message.getByRole("link", { name: "Open WhatsApp" }).click(),
  ]);
  await expect(popup).toHaveURL(href!);
  await expect(message).toBeVisible();
});

test("keeps selection and quantity across locales and omits studio prices", async ({ page }) => {
  await page.goto("/id/services");
  await page.getByRole("button", { name: "Pilih: Basic Gel Polish" }).click();
  await page.getByRole("button", { name: "Pilih: Cat Eye / Chrome / French Nails" }).click();
  await page.getByLabel("Jumlah jari: Cat Eye / Chrome / French Nails").selectOption("3");
  await page.getByRole("link", { name: "EN English" }).click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByLabel("Number of nails: Cat Eye / Chrome / French Nails")).toHaveValue("3");
  const booking = page.locator("#booking");
  await expect(booking.locator(".selection-panel")).not.toContainText("Rp");
  await booking.getByLabel("Name", { exact: true }).fill("Maya");
  await booking.getByLabel("Preferred date").fill(todayWita());
  await booking.getByLabel("Preferred time (WITA)").fill("14:30");
  await booking.getByRole("button", { name: "Preview WhatsApp message" }).click();
  await expect(page.locator(".message-preview")).not.toContainText("Rp");
  await page.keyboard.press("Escape");
  await booking.getByRole("button", { name: "Remove: Basic Gel Polish" }).click();
  await expect(booking.locator(".booking-lines li")).toHaveCount(1);
});

test("switches language without jumping from the top or a scrolled position", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/id");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  async function expectStableScroll(position: number) {
    const largestMovement = await page.evaluate(async initial => {
      const until = performance.now() + 350;
      let movement = Math.abs(window.scrollY - initial);
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame);
        movement = Math.max(movement, Math.abs(window.scrollY - initial));
      }
      return movement;
    }, position);
    expect(largestMovement).toBeLessThanOrEqual(2);
  }

  await page.getByRole("link", { name: "EN English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expectStableScroll(0);

  const position = await page.evaluate(() => {
    window.scrollTo({ top: 980, behavior: "instant" });
    return window.scrollY;
  });
  expect(position).toBeGreaterThan(0);
  const switchToIndonesian = await page.getByRole("link", { name: "ID Bahasa Indonesia" }).boundingBox();
  expect(switchToIndonesian).not.toBeNull();
  // Click the sticky link in place so the locator does not scroll it into view.
  await page.mouse.click(switchToIndonesian!.x + switchToIndonesian!.width / 2, switchToIndonesian!.y + switchToIndonesian!.height / 2);
  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expectStableScroll(position);
});

test("works at 320px with reduced motion, keyboard navigation, and gallery fallback", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/id");
  await expect(page.locator("h1")).toContainText("Cantik dalam");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mobile-navigation").getByRole("link", { name: "Tentang" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole("link", { name: /Nails & Nail Art/ }).click();
  await expect(page.getByRole("button", { name: "Nails & Nail Art", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".treatment-list li")).toHaveCount(14);
  expect(await page.locator("[data-hero-copy]").first().evaluate(element => getComputedStyle(element).opacity)).toBe("1");
  const gallery = page.getByRole("button", { name: "Perbesar ilustrasi: Brow Lamination" });
  await gallery.locator("img").dispatchEvent("error");
  await expect(gallery.getByText("Ilustrasi tidak tersedia")).toBeVisible();
  await gallery.click();
  await expect(page.getByRole("dialog", { name: "Brow Lamination" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog", { name: "Eyelash Extension" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(gallery).toBeFocused();
  expect(errors).toEqual([]);
});

test("provides bilingual metadata, crawl directives, and accessible landing and dialog", async ({ page, request, browserName }) => {
  await page.goto("/en");
  await expect(page.locator('head link[rel="alternate"][hreflang="id"]')).toHaveAttribute("href", /\/id$/);
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/id/privacy");
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  if (browserName === "chromium") {
    await page.emulateMedia({ reducedMotion: "reduce" });
    async function violations() {
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }));
    }
    expect(await violations()).toEqual([]);
    await page.getByRole("button", { name: "Basic Gel Polish", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await violations()).toEqual([]);
  }
});
