import { expect, test } from "@playwright/test";

/** Luồng 1: xem và lọc dự án. */
test.describe("Xem và lọc dự án", () => {
  test("lọc theo phong cách, link lọc chia sẻ được, mở chi tiết", async ({ page }) => {
    await page.goto("/du-an");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const cards = page.locator("article");
    await expect(cards.first()).toBeVisible();

    // Mở trực tiếp link đã lọc (chia sẻ được)
    await page.goto("/du-an?style=japandi");
    await expect(page.getByRole("button", { name: /Bỏ lọc Japandi/ })).toBeVisible();
    const filtered = await page.locator("article").count();
    expect(filtered).toBeGreaterThan(0);

    // Bỏ lọc bằng chip
    await page.getByRole("button", { name: /Bỏ lọc Japandi/ }).click();
    await expect(page).toHaveURL(/\/du-an$/);

    // Mở chi tiết
    await page.locator("article a").first().click();
    await expect(page).toHaveURL(/\/du-an\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("tìm không dấu: 'nha pho' ra 'Nhà phố'", async ({ page }) => {
    await page.goto("/du-an?q=nha%20pho");
    await expect(page.locator("article h3").first()).toContainText(/Nhà phố/i);
  });

  test("lightbox mở được và điều khiển bằng bàn phím", async ({ page }) => {
    await page.goto("/du-an");
    await page.locator("article a").first().click();
    const open = page.getByRole("button", { name: /^Xem lớn/ }).first();
    await open.scrollIntoViewIfNeeded();
    await open.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(/1 \//);
    await page.keyboard.press("ArrowRight");
    await expect(dialog).toContainText(/2 \//);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("nút Gọi / Zalo / Facebook đúng số và trang", async ({ page }) => {
    await page.goto("/lien-he");
    await expect(page.locator('a[href="tel:0932662706"]').first()).toBeVisible();
    await expect(page.locator('a[href^="https://zalo.me/0932662706"]').first()).toBeAttached();
    await expect(page.locator('a[href="https://www.facebook.com/MINHATdesign"]').first()).toBeAttached();
  });
});
