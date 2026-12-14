import { expect, test } from "@playwright/test";

test.skip(({ baseURL }) => new URL(baseURL).hostname !== "ertip.progesor.net",
  "Checks the published staging page and its read-only layout comparison");

for (const locale of ["tr", "en"]) {
  test(`the corporate layout preserves the ${locale} page content and destinations`, async ({ page }) => {
    const path = `/${locale}/about-us`;
    const main = page.getByRole("main");
    const headings = () => main.locator("h1, h2").allTextContents();
    const catalog = () => main.locator('a[href*="?category="]').evaluateAll(links =>
      links.map(a => a.getAttribute("href")).sort());
    const paragraphs = () => main.locator(".payload-richtext p").allTextContents();
    await page.goto(path + "?view=standard");
    const original = await headings();
    const story = await paragraphs();
    const categories = await catalog();
    expect(original.length).toBeGreaterThanOrEqual(7);
    expect(story.length).toBeGreaterThan(0);
    expect(categories.length).toBeGreaterThan(0);
    await page.goto(path);
    const banner = main.locator("section").filter({ has: page.locator("h1") }).first();
    await expect(banner.locator("figure img:visible")).toHaveCount(1);
    await expect(banner.locator("figcaption")).toBeVisible();
    expect(await headings()).toEqual(original);
    expect(await paragraphs()).toEqual(story);
    expect(await catalog()).toEqual(categories);
    await expect(main.locator("dl dt")).toHaveCount(4);
    await expect(main.locator("ol li h3")).toHaveCount(4);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 820 });
      expect(await main.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await main.locator('a[href*="?category="]').first().click();
    await expect(page).toHaveURL(new RegExp("/" + locale + "/products\\?category="));
  });
}

test("the mobile event archive exposes its active filter and can show all events again", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tr/news");
  const main = page.getByRole("main");
  const buttons = main.getByRole("group", { name: /Filtrele/ }).getByRole("button");
  const titles = main.getByRole("heading", { level: 2 });
  const total = await titles.count();
  await buttons.nth(1).click();
  await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
  expect(await titles.count()).toBeLessThan(total);
  await buttons.first().click();
  await expect(titles).toHaveCount(total);
  const article = await titles.first().innerText();
  const card = main.getByRole("link", { name: article, exact: true });
  await expect(card).toHaveCount(1);
  await card.click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(article);
});
