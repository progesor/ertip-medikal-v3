import { expect, test } from "@playwright/test";

// The clinic and the photographic category menu are only enabled on the test host.
test.skip(({ baseURL }) => new URL(baseURL).hostname !== "ertip.progesor.net",
  "Requires the staging showroom and published product data");

test("a pointer press inside the desktop product menu reaches the selected category", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/tr");
  const nav = page.getByRole("navigation", { name: "Ana menü", exact: true });
  const toggle = nav.getByRole("button", { name: "Ürün grupları" });
  await toggle.click();
  // A matching link on the homepage must not mask a broken dropdown.
  await nav.getByRole("link", { name: "Pensetler", exact: true }).click();
  await expect(page).toHaveURL(/\/tr\/products\?category=forceps$/);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await nav.getByRole("link", { name: "Tüm ürünler" }).click();
  await expect(page).toHaveURL(/\/tr\/products$/);
});

test("mobile clinic card opens the selected product and its full-screen gallery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");
  await page.getByRole("button", { name: "Comfort VIP koltuk", exact: true }).click();
  const card = page.getByRole("dialog", { name: "Comfort VIP koltuk", exact: true });
  await expect(card.getByText("11 döşeme rengi")).toBeVisible();
  await card.getByRole("link", { name: /Ürünü incele/ }).click();
  await expect(page).toHaveURL(/\/products\/comfort-vip-hair-transplant-and-aesthetic-treatment-chair$/);
  const trail = page.getByRole("navigation", { name: "Sayfa yolu" });
  await expect(trail).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  const expand = page.getByRole("button", { name: "Görseli büyüt" });
  await expand.click();
  const gallery = page.getByRole("dialog");
  await expect(gallery.getByText("1 / 4", { exact: true })).toBeVisible();
  await gallery.getByRole("button", { name: "Sonraki görsel" }).click();
  await expect(gallery.getByText("2 / 4", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(gallery).toBeHidden();
  await expect(expand).toBeFocused();
});

test("mobile film links to its featured product and exits the dialog", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr");
  await page.getByRole("button", { name: /^Crown’u izle/ }).click();
  const player = page.getByRole("dialog");
  await player.getByRole("link", { name: /^Ürünü incele/ }).click();
  await expect(page).toHaveURL(/\/tr\/products\/ertip-crown-fue-micromotor-for-long-hair$/);
  await expect(player).toBeHidden();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
});

for (const locale of ["tr", "en"]) {
  test(`persistent contact and responsive footer in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/" + locale);
    const footer = page.getByRole("contentinfo");
    const floating = page.locator("body > a[href^='https://wa.me/']");
    await expect(floating).toBeInViewport();
    await expect(floating).toHaveCSS("position", "fixed");
    await expect(floating).toHaveAttribute("href", await footer.getByRole("link", { name: "WhatsApp" }).getAttribute("href"));
    const height = () => footer.evaluate(node => node.getBoundingClientRect().height);
    await expect.poll(height).toBeLessThan(650);
    const group = footer.getByRole("button", { name: locale === "en" ? "Products" : "Ürünler" });
    await group.click();
    await expect(group).toHaveAttribute("aria-expanded", "true");
    await expect(footer.locator('a[href*="category=punches"]')).toBeVisible();
    await expect(footer.locator('a[href$="/privacy-policy"]')).toHaveCount(1);
    const credit = footer.getByRole("link", { name: "Progesor Creating" });
    await expect(credit).toHaveAttribute("href", "https://progesor.com/");
    await credit.scrollIntoViewIfNeeded();
    await expect(floating).toBeInViewport();
    await credit.click({ trial: true });
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(group).toBeHidden();
    await expect(footer.locator('a[href$="/privacy-policy"]')).toBeVisible();
    await expect.poll(height).toBeLessThan(365);
    await page.keyboard.press("End");
    await credit.click({ trial: true });
  });
}
