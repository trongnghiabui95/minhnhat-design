import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * Luồng 4 + 5: admin đăng nhập, tạo dự án có ảnh; duyệt bình luận.
 * Cần E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD (tài khoản thử, vai trò admin).
 */
const email = process.env.E2E_ADMIN_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD;
test.skip(!email || !password, "Thiếu E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD");

async function login(page: Page) {
  await page.goto("/admin/login");
  await page.locator("#email").fill(email!);
  await page.locator("#password").fill(password!);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("chưa đăng nhập vào /admin bị chuyển về trang đăng nhập", async ({ page }) => {
  await page.goto("/admin/du-an");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("admin đăng nhập, tạo dự án có ảnh, xem trước, rồi xoá", async ({ page }) => {
  await login(page);
  await page.goto("/admin/du-an/moi");
  const title = `[E2E] Dự án thử ${Date.now()}`;
  await page.locator("#title").fill(title);
  await expect(page.locator("#slug")).toHaveValue(/^e2e-du-an-thu-\d+$/);
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/du-an\/[0-9a-f-]{36}$/);

  // Tải ảnh
  await page.getByRole("tab", { name: /Hình ảnh/ }).click();
  await page.locator('input[type="file"]').setInputFiles(path.join(__dirname, "fixtures", "anh-thu.jpg"));
  await expect(page.getByRole("button", { name: /Đang là ảnh bìa|Ảnh bìa/ }).first()).toBeVisible({ timeout: 60_000 });

  // Đăng và xem trước
  await page.getByLabel("Trạng thái").selectOption("published");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText(/Đã lưu lúc/)).toBeVisible();

  // Dọn: xoá hẳn
  await page.getByRole("button", { name: "Xoá hẳn" }).click();
  await page.getByLabel("Gõ lại tên dự án").fill(title);
  await page.getByRole("button", { name: "Xoá vĩnh viễn" }).click();
  await expect(page).toHaveURL(/\/admin\/du-an$/);
});

test("admin duyệt bình luận chờ duyệt", async ({ page }) => {
  await login(page);
  await page.goto("/admin/binh-luan?tab=pending");
  const first = page.getByRole("button", { name: "Duyệt" }).first();
  test.skip((await first.count()) === 0, "Không có bình luận chờ duyệt");
  await first.click();
  await expect(page.getByText("Đã duyệt.")).toBeVisible();
});
