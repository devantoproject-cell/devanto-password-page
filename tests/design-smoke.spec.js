const { test, expect } = require("@playwright/test");

const pages = [
  "activate.html", "admin-visits.html", "admin.html", "app.html", "audit.html",
  "catalog-admin.html", "catalog-interest-requests.html", "catalog-links.html",
  "catalog-view.html", "commissions.html", "customer-create.html", "customer.html",
  "customers-admin.html", "customers-list.html", "customers.html",
  "devanto-admin-test-invite.html", "discount-request.html", "index.html",
  "model-add.html", "model-details.html", "model-edit.html", "model-list.html",
  "models.html", "pricing-admin.html", "returns.html", "sales-orders.html",
  "sales.html", "users.html", "visit-sales.html", "warehouse-admin.html", "workspace.html"
];

test("all 31 application pages and brand assets are served", async ({ request }) => {
  for (const path of pages) {
    const response = await request.get(path);
    expect(response, `Missing response for ${path}`).not.toBeNull();
    expect(response.status(), `Unexpected status for ${path}`).toBe(200);
    const html = await response.text();
    expect(html, `Missing unified brand stylesheet in ${path}`).toContain("devanto-brand.css");
    expect(html, `Missing DEVANTO brand element in ${path}`).toMatch(/class=["'][^"']*\bbrand\b/);
  }

  const css = await request.get("devanto-brand.css");
  expect(css.status()).toBe(200);
  expect(await css.text()).toContain("--dv-teal:#12b8b0");

  const logo = await request.get("assets/devanto-logo.webp");
  expect(logo.status()).toBe(200);
  expect(logo.headers()["content-type"]).toContain("image/webp");
});

test("login screen renders the unified DEVANTO brand", async ({ page }) => {
  await page.goto("app.html", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/DEVANTO.*تسجيل الدخول/);
  await expect(page.getByText("بوابة تسجيل الدخول")).toBeVisible();
  await expect(page.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  await expect(page.getByRole("button", { name: "تسجيل الدخول" })).toBeVisible();

  const logoBackground = await page.locator(".brand").evaluate(
    element => getComputedStyle(element, "::before").backgroundImage
  );
  expect(logoBackground).toContain("devanto-logo.webp");
});

test("login screen has no horizontal overflow at the active viewport", async ({ page }) => {
  await page.goto("app.html", { waitUntil: "domcontentloaded" });
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
