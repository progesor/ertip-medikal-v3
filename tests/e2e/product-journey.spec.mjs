import { expect, test } from "@playwright/test";

test.skip(({ baseURL }) => new URL(baseURL).hostname !== "ertip.progesor.net",
  "Uses the published studio frames and reference codes from the staging preview");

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
  await expect(page.getByRole("radio", { name: "Teknik destek" })).toBeChecked();
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(page.getByLabel("Product code (optional)")).toHaveValue("CV-15");
  await expect(page.getByRole("radio", { name: "Technical support" })).toBeChecked();
});

test("detail selection follows the studio photo into and out of the enlarged gallery", async ({ page }) => {
  await page.goto("/tr/products/rechargeable-fue-micromotor-with-digital-speed-display");
  await page.getByRole("button", { name: "Stüdyo detayları" }).click();
  await page.getByRole("button", { name: "Kumanda paneli" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Kumanda paneli" })).toBeVisible();
  await page.getByRole("button", { name: "Görseli büyüt" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Kumanda paneli", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByText("El parçası", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "El parçası" })).toHaveAttribute("aria-pressed", "true");
  await page.getByText("Siyah", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Seçili model" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Kumanda paneli" })).toHaveCount(0);
});
