import { expect, test } from "@playwright/test";

/**
 * Luồng 2 + 3: gửi bình luận, gửi liên hệ. Ghi dữ liệu thật vào DB (tên có "[E2E]"),
 * nên chỉ chạy khi bật E2E_WRITE=1 (và tắt Turnstile hoặc dùng khoá test của Cloudflare).
 */
test.skip(!process.env.E2E_WRITE, "Bỏ qua test ghi dữ liệu (đặt E2E_WRITE=1 để chạy)");

test("gửi bình luận: báo chờ duyệt, chưa hiện công khai", async ({ page }) => {
  await page.goto("/du-an");
  await page.locator("article a").first().click();
  const name = `[E2E] Khách ${Date.now()}`;
  await page.locator("#comment-name").fill(name);
  await page.locator("#comment-content").fill("Bình luận tự động từ test Playwright, vui lòng bỏ qua.");
  await page.getByRole("button", { name: "Gửi", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("sau khi được duyệt");
  await page.reload();
  await expect(page.getByText(name)).toHaveCount(0);
});

test("gửi form liên hệ: kiểm tra lỗi rồi gửi thành công", async ({ page }) => {
  await page.goto("/lien-he");
  await page.getByRole("button", { name: "Gửi yêu cầu tư vấn" }).click();
  await expect(page.getByText("Vui lòng nhập họ tên")).toBeVisible();
  await expect(page.getByText(/Số điện thoại chưa đúng/)).toBeVisible();
  await page.locator("#contact-fullName").fill(`[E2E] Liên hệ ${Date.now()}`);
  await page.locator("#contact-phone").fill("0900000000");
  await page.locator("#contact-message").fill("Test tự động, vui lòng bỏ qua.");
  await page.locator("#contact-consent").check();
  await page.getByRole("button", { name: "Gửi yêu cầu tư vấn" }).click();
  await expect(page.getByRole("status")).toContainText("Yêu cầu đã được gửi");
});
