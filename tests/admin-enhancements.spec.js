const { test, expect } = require("@playwright/test");

test.describe("DEVANTO admin productivity layer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.setContent('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body><header class="top"><strong>DEVANTO</strong></header><main><section><h2>بيانات تجريبية</h2><table><thead><tr><th>العميل</th><th>الرصيد</th></tr></thead><tbody><tr><td>عميل تجريبي</td><td>100</td></tr></tbody></table></section></main></body></html>');
    await page.addScriptTag({ path: "admin-enhancements.js" });
  });

  test("shows global tools and opens daily shortcuts", async ({ page }) => {
    await expect(page.getByRole("button", { name: /بحث شامل/ })).toBeVisible();
    await page.getByRole("button", { name: /اختصارات/ }).click();
    await expect(page.getByRole("heading", { name: "اختصارات العمليات اليومية" })).toBeVisible();
    await expect(page.getByRole("link", { name: /إضافة عميل/ })).toHaveAttribute("href", "./customer-create.html");
    await expect(page.getByRole("link", { name: /إصدار فاتورة/ })).toHaveAttribute("href", "./visit-sales.html");
  });

  test("toggles and persists the dark theme", async ({ page }) => {
    await page.getByRole("button", { name: "تبديل الوضع الليلي" }).click();
    await expect(page.locator("body")).toHaveClass(/dv-dark-mode/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("devanto-admin-theme"))).toBe("dark");
    await page.reload();
    await page.addScriptTag({ path: "admin-enhancements.js" });
    await expect(page.locator("body")).toHaveClass(/dv-dark-mode/);
  });

  test("offers Excel export for visible tables", async ({ page }) => {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Excel" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/DEVANTO-report-1\.xls$/);
  });
});
