import { expect, test } from "@playwright/test";

test.skip(({ baseURL }) => new URL(baseURL).hostname !== "ertip.progesor.net",
  "Uses the published studio frames and reference codes from the staging preview");

test("show the whole product first and open the selected tip on a deep link", async ({ page }) => {
  await page.goto("/tr/products/ertip-adson-implantation-forceps");
  const photo = page.locator("#product-gallery .product-media img").first();
  await expect(photo).toHaveAttribute("src", /ertip-adson-e11-cover/);
  await page.locator('label:has(input[name="option-0"][value="5"])').click();
  await page.locator('label:has(input[name="option-1"][value="45°"])').click();
  await expect(page).toHaveURL(/sku=E11\.01-45/);
  await expect(photo).toHaveAttribute("src", /ertip-adson-e11-5mm-45/);
  await page.reload();
  await expect(photo).toHaveAttribute("src", /ertip-adson-e11-5mm-45/);
});

test("switch from models back to specifications and ask about the selected finish", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/products/comfort-vip-hair-transplant-and-aesthetic-treatment-chair?sku=CV-14");
  await page.getByText("Bordo", { exact: true }).click();
  await expect(page).toHaveURL(/sku=CV-15/);
  await page.getByRole("button", { name: /^Modeller / }).click();
  await expect(page.getByRole("tab", { name: /Tüm Modeller/ })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Özellikler", exact: true }).click();
  await expect(page.getByRole("region", { name: "Teknik özellikler" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Teknik özellikler" })).toBeInViewport();
  await page.getByRole("link", { name: "Ürünü sor" }).click();
  await expect(page.getByLabel("Ürün kodu (isteğe bağlı)")).toHaveValue("CV-15");
  await expect(page.locator('select[name="department"]')).toHaveValue("Teknik destek");
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page.getByLabel("Product code (optional)")).toHaveValue("CV-15");
  await expect(page.locator('select[name="department"]')).toHaveValue("Technical support");
});

test("a chair keeps the selected detail view across CMS colour groups", async ({ page }) => {
  await page.goto("/tr/products/comfort-vip-hair-transplant-and-aesthetic-treatment-chair?sku=CV-14");
  const gallery = page.locator("#product-gallery");
  const headrest = gallery.getByRole("button", { name: "Başlık", exact: true });
  await headrest.click();
  await page.getByRole("radio", { name: "Bordo", exact: true }).click();
  await expect(headrest).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/sku=CV-15/);
  await expect(gallery.locator("img").first()).toHaveAttribute("src", /image-delivery.*comfort-burgundy/);
  await gallery.getByRole("button", { name: "Görseli büyüt" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Başlık", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("Oturum ve kolçaklar", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(gallery.getByRole("button", { name: "Oturum ve kolçaklar" })).toHaveAttribute("aria-pressed", "true");
});

test("stool bases with shared codes show their own media without unrelated studio views", async ({ page }) => {
  await page.goto("/tr/products/medical-operator-stool-with-t-shaped-backrest");
  const gallery = page.locator("#product-gallery");
  await expect(gallery.getByRole("button", { name: "Stüdyo detayları" })).toHaveCount(0);
  await page.getByRole("radio", { name: "Mavi", exact: true }).click();
  const photo = gallery.locator("img").first();
  await expect(photo).toHaveAttribute("src", /image-delivery.*chrome-blue/);
  await page.getByRole("radio", { name: "Plastik", exact: true }).click();
  await expect(photo).toHaveAttribute("src", /image-delivery.*plastic-blue/);
});

test("both localized phone and desktop guides pass through image delivery", async ({ page }) => {
  for (const locale of ["tr", "en"]) {
    await page.goto(`/${locale}/products/smooth-edged-manual-fue-punch`);
    await expect(page.locator("#technical-drawing")).toHaveCount(0);
    await expect(page.getByText(/Compare 0.9 mm manual punch tips|manuel Punch uçlarını karşılaştırın/)).toHaveCount(0);
    await page.goto(`/${locale}/products/ertip-crown-fue-micromotor-for-long-hair`);
    await page.locator('a[href="#technical-drawing"]').click();
    const picture = page.locator("#technical-drawing picture");
    await expect(picture).toBeVisible();
    await expect(page.locator("#accessories a")).toHaveAttribute("href", /handpiece-motor-cable-for-the-ertip-crown-fue-micromotor/);
    await picture.scrollIntoViewIfNeeded();
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      const filename = `crown-panel-${locale}${width < 640 ? "-mobile" : ""}.webp`;
      await expect.poll(() => picture.locator("img").evaluate(img => {
        return img.complete && img.naturalWidth > 0 ? img.currentSrc : "";
      })).toContain(filename);
      await expect(picture.locator("source")).toHaveAttribute("srcset", /image-delivery.*min=card/);
      await expect(picture.locator("img")).toHaveAttribute("src", /image-delivery/);
    }
  }
});

test("an exact SKU uses the CMS option photo in quick search and the catalog", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/tr");
  await page.getByRole("combobox", { name: "Ürün ara" }).fill("CV-15");
  const option = page.getByRole("option", { name: /COMFORT.*CV-15/ });
  await expect(option.locator("img")).toHaveAttribute("src", /image-delivery.*comfort-burgundy/);
  await page.getByRole("link", { name: "Tüm katalogda ara" }).click();
  const card = page.getByRole("link", { name: /COMFORT.*Ürünü incele/ });
  await expect(card.locator("img")).toHaveAttribute("src", /image-delivery.*comfort-burgundy/);
});

test("mobile quote line keeps the selected CMS colour and quantity through editing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/products/comfort-vip-hair-transplant-and-aesthetic-treatment-chair?sku=CV-15");
  const add = page.getByRole("button", { name: "Teklif Sepetine Ekle", exact: true });
  await add.click();
  await expect(page.getByText("Sepette 1 adet", { exact: false })).toBeVisible();
  await expect(page).toHaveURL(/products\/comfort-vip-.*sku=CV-15/);
  await page.getByRole("button", { name: "Bildirimi kapat" }).click();
  await expect(page.getByRole("link", { name: "Teklif sepetine git" })).toHaveCount(0);
  await add.click();
  await expect(page.getByText("Sepette 2 adet", { exact: false })).toBeVisible();
  await expect(page).toHaveURL(/products\/comfort-vip-.*sku=CV-15/);
  await page.getByRole("link", { name: "Teklif sepetine git" }).click();
  await expect(page).toHaveURL(/\/tr\/quote-cart$/);
  await expect(page.locator('main img[alt*="COMFORT"]').first()).toHaveAttribute("src", /image-delivery.*comfort-burgundy/);
  await expect(page.getByText("1 kalem · 2 adet")).toBeVisible();
  await page.getByRole("button", { name: /miktarını azalt/ }).click();
  await expect(page.getByRole("button", { name: /miktarını azalt/ })).toBeDisabled();
  await page.getByRole("button", { name: /miktarını artır/ }).click();
  await expect(page.getByText("1 kalem · 2 adet")).toBeVisible();
  await page.getByRole("link", { name: "Seçimi düzenle" }).click();
  await page.getByRole("radio", { name: "Mavi", exact: true }).click();
  await page.getByRole("button", { name: "Seçimi güncelle" }).click();
  await expect(page.locator('main img[alt*="COMFORT"]').first()).toHaveAttribute("src", /image-delivery.*comfort-blue/);
  await expect(page.getByText("1 kalem · 2 adet")).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  for (const input of ["#quote-email", "#quote-phone"]) {
    await expect.poll(() => page.locator(input).evaluate(field => field.clientWidth)).toBeGreaterThanOrEqual(198);
  }
  await page.setViewportSize({ width: 320, height: 710 });
  const editButton = page.getByRole("link", { name: "Seçimi düzenle" });
  const removeButton = page.getByRole("button", { name: /teklif sepetinden kaldır/ });
  await expect(editButton).toBeVisible();
  expect(Math.abs((await editButton.boundingBox()).y - (await removeButton.boundingBox()).y)).toBeLessThan(5);
  await removeButton.click();
  await expect(page.getByText("1 kalem · 2 adet")).toHaveCount(0);
});

test("category details leave the first products in view on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/products?category=punches");
  const main = page.getByRole("main");
  await expect(main.locator("h1").locator("../..").locator("img")).toHaveCount(0);
  await expect(main.getByText("Ürünü incele", { exact: true }).first()).toBeInViewport();
  const intro = main.locator("details").filter({ hasText: "Devamını oku" });
  await intro.getByText("Devamını oku").click();
  await expect(intro.locator("p")).toBeVisible();
  await intro.getByText("Daha az göster").click();
  await expect(intro.locator("p")).toBeHidden();
});

test("document search and language filters work together and reset", async ({ page }) => {
  await page.goto("/en/certificates");
  const main = page.getByRole("main");
  const documents = main.locator('button[aria-haspopup="dialog"]');
  await expect(documents.first()).toBeVisible();
  const total = await documents.count();
  await expect(documents.filter({ hasText: /Capillus/i })).toHaveCount(0);
  await main.getByRole("searchbox", { name: "Search documents" }).fill("ISO");
  await main.getByLabel("Document language").selectOption({ label: "English" });
  await expect(documents).toHaveCount(2);
  await expect(main.getByRole("button", { name: /^ISO (13485|9001) · English$/ })).toHaveCount(2);
  const card = main.getByRole("button", { name: "ISO 13485 · English", exact: true });
  await card.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("ISO 13485 · English");
  const zoom = dialog.getByRole("button", { name: "Zoom in", exact: true });
  await zoom.click();
  await expect(dialog.getByRole("button", { name: "Fit to screen", exact: true })).toBeInViewport();
  await dialog.getByRole("button", { name: "Next certificate" }).click();
  await expect(dialog).toHaveAccessibleName("ISO 9001 · English");
  await expect(zoom).toBeEnabled();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toHaveAccessibleName("ISO 13485 · English");
  await page.setViewportSize({ width: 568, height: 320 });
  await expect.poll(() => dialog.getByAltText("ISO 13485 · English", { exact: true })
    .evaluate(img => img.getBoundingClientRect().height)).toBeGreaterThan(260);
  await expect(zoom).toBeInViewport();
  await page.setViewportSize({ width: 1280, height: 800 });
  await dialog.getByRole("button", { name: "2 / 2 · ISO 9001 · English" }).click();
  await expect(dialog).toHaveAccessibleName("ISO 9001 · English");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(card).toBeFocused();
  await main.getByRole("button", { name: "Clear filters" }).click();
  await expect(documents).toHaveCount(total);
});

for (const locale of ["tr", "en"]) {
  test(`mobile contact links follow the page sections (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 710 });
    await page.goto(`/${locale}/contact`);
    const main = page.getByRole("main");
    const contact = main.locator("section:has(#contact-form)");
    const locations = main.locator("#locations");
    await expect(main.locator("h1")).toHaveCount(1);
    const sections = main.locator("section#locations, section:has(#contact-form)");
    await expect(sections.first().locator("h1")).toHaveCount(1);
    const locationAbove = (await sections.first().getAttribute("id")) === "locations";
    const phones = contact.locator('a[href^="tel:"]');
    await expect(phones.first()).toBeVisible();
    const numbers = await phones.evaluateAll(links => links.map(link => link.getAttribute("href")));
    expect(new Set(numbers).size).toBe(numbers.length);
    for (const number of numbers) expect(number).toMatch(/^tel:\+?\d+$/);
    await expect(contact.locator('a[href^="mailto:"]').first()).toBeVisible();
    const address = contact.getByRole("link", { name: locale === "tr" ? "Adres ve çalışma saatleri" : "Address and hours" });
    await expect(address).toHaveAttribute("href", "#locations");
    await expect(address.locator(locationAbove ? ".lucide-arrow-up" : ".lucide-arrow-down")).toHaveCount(1);
    await address.click();
    await expect(locations).toBeInViewport();
  });
}
