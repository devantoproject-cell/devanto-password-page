const { test, expect } = require("@playwright/test");
const fs = require("node:fs/promises");

const project = "https://zigmswmjgfriacjgafiu.supabase.co";

async function mockAdminSession(page) {
  await page.addInitScript(() => {
    localStorage.setItem("sb-zigmswmjgfriacjgafiu-auth-token", JSON.stringify({
      access_token: "test-admin-access-token",
      refresh_token: "test-refresh-token",
      token_type: "bearer",
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: { id: "00000000-0000-4000-8000-000000000001", email: "admin-test@example.invalid" }
    }));
  });

  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: `window.supabase = {
      createClient: function () {
        function query(table) {
          var q = {
            select: function () { return q; },
            eq: function () { return q; },
            gte: function () { return q; },
            order: function () { return q; },
            maybeSingle: function () {
              return Promise.resolve({ data: { role: "admin", is_active: true, is_deleted: false }, error: null });
            },
            then: function (resolve, reject) {
              return Promise.resolve({ data: [], count: 1, error: null }).then(resolve, reject);
            }
          };
          return q;
        }
        return {
          auth: {
            getUser: function () { return Promise.resolve({ data: { user: { id: "00000000-0000-4000-8000-000000000001", email: "admin-test@example.invalid" } }, error: null }); },
            signOut: function () { return Promise.resolve({ error: null }); }
          },
          from: query
        };
      }
    };`
  }));

  await page.route(project + "/rest/v1/**", async route => {
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,OPTIONS",
      "access-control-allow-headers": "apikey,authorization,prefer,range",
      "access-control-expose-headers": "content-range"
    };
    if (route.request().method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: cors, body: "" });
    }
    const url = new URL(route.request().url());
    const table = url.pathname.split("/").pop();
    const rows = {
      customers: [{ id: "customer-1", name: "عميل تجريبي", customer_code: "C-001", phone: "01000000000" }],
      invoices: [{ id: "invoice-1", invoice_number: "INV-001", total: 1250 }],
      product_models: [{ id: "model-1", model_name: "موديل تجريبي", model_code: "M-001" }]
    };
    if (["customers", "invoices", "product_models"].includes(table)) {
      return route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(rows[table]) });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { ...cors, "content-range": "0-0/3" },
      body: "[]"
    });
  });
}

test.describe("DEVANTO admin productivity layer on real admin page", () => {
  test.beforeEach(async ({ page }) => {
    await mockAdminSession(page);
    await page.goto("/admin.html");
    await page.locator("#menuToggle").click();
    await expect(page.getByRole("button", { name: /بحث شامل/ })).toBeVisible();
  });

  test("shows admin tools and daily shortcuts without rep-only links", async ({ page }) => {
    await page.getByRole("button", { name: /اختصارات/ }).click();
    await expect(page.getByRole("heading", { name: "اختصارات العمليات اليومية" })).toBeVisible();
    await expect(page.getByRole("link", { name: /إضافة عميل/ })).toHaveAttribute("href", "./customer-create.html");
    await expect(page.getByRole("link", { name: /إدارة الفواتير/ })).toHaveAttribute("href", "./sales.html");
    await expect(page.locator(".dv-tool-panel").getByRole("link", { name: /زيارة/ })).toHaveCount(0);
  });

  test("searches customers, invoices and product models through isolated read-only requests", async ({ page }) => {
    await page.getByRole("button", { name: /بحث شامل/ }).click();
    await page.getByPlaceholder(/اسم عميل أو رقم فاتورة أو موديل/).fill("تجريبي");
    await expect(page.getByRole("link", { name: /عميل تجريبي/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /فاتورة INV-001/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /موديل تجريبي/ })).toBeVisible();
  });

  test("shows exact pending counters from Supabase count headers", async ({ page }) => {
    await page.getByRole("button", { name: /الإشعارات/ }).click();
    await expect(page.getByText("تحصيلات تحتاج مراجعة")).toBeVisible();
    await expect(page.getByText("طلبات تحميل قيد التنفيذ")).toBeVisible();
    await expect(page.locator(".dv-notice-count")).toHaveCount(4);
    await expect(page.locator(".dv-notice-count").first()).toHaveText("3");
  });

  test("toggles and persists the dark theme on the real admin page", async ({ page }) => {
    await page.getByRole("button", { name: "تبديل الوضع الليلي" }).click();
    await expect(page.locator("body")).toHaveClass(/dv-dark-mode/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("devanto-theme"))).toBe("dark");
    await page.reload();
    await expect(page.locator("body")).toHaveClass(/dv-dark-mode/);
  });

  test("exports a real CSV file that Excel can open", async ({ page }) => {
    await page.locator("main").evaluate(main => {
      const table = document.createElement("table");
      table.innerHTML = "<thead><tr><th>العميل</th><th>الرصيد</th></tr></thead><tbody><tr><td>عميل تجريبي</td><td>100</td></tr></tbody>";
      main.appendChild(table);
    });
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Excel/CSV" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/DEVANTO-report-1\.csv$/);
    const path = await download.path();
    const file = await fs.readFile(path, "utf8");
    expect(file).toContain("عميل تجريبي");
    expect(file).toContain("الرصيد");
  });

  test("opens the browser print dialog for PDF output", async ({ page }) => {
    await page.evaluate(() => { window.__printCalled = false; window.print = () => { window.__printCalled = true; }; });
    await page.getByRole("button", { name: "طباعة/PDF" }).click();
    await expect.poll(() => page.evaluate(() => window.__printCalled)).toBe(true);
  });
});
