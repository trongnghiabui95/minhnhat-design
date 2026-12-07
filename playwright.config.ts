import { defineConfig, devices } from "@playwright/test";

/**
 * Test giao diện 5 luồng chính (Prompt 14). Chạy với website đang chạy (local hoặc bản xem thử Netlify):
 *   E2E_BASE_URL=http://localhost:3000 npm run test:e2e
 * Luồng admin cần tài khoản thử: E2E_ADMIN_EMAIL, E2E_ADMIN_PASSWORD (không dùng tài khoản thật của chủ).
 * Dữ liệu tạo ra có tiền tố "[E2E]" và được dọn ở cuối test.
 */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "off",
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /public\.spec\.ts/ },
  ],
});
