const { test, expect } = require("@playwright/test");

const htmlPages = [
  "activate.html",
  "admin-visits.html",
  "admin.html",
  "app.html",
  "audit.html",
  "commissions.html",
  "customer-create.html",
  "customer.html",
  "customers-admin.html",
  "customers-list.html",
  "customers.html",
  "devanto-admin-test-invite.html",
  "index.html",
  "returns.html",
  "sales.html",
  "users.html",
  "warehouse-admin.html",
  "workspace.html"
];

test("all HTML pages are served successfully", async ({ request }) => {
  for (const path of htmlPages) {
    const response = await request.get(path);
    expect(response, `No HTTP response for ${path}`).not.toBeNull();
    expect(response.status(), `Unexpected HTTP status for ${path}`).toBe(200);
  }
});

test("login page loads with the expected Arabic controls", async ({ page }) => {
  await page.goto("app.html");

  await expect(page).toHaveTitle(/DEVANTO.*تسجيل الدخول/);
  await expect(page.getByText("بوابة تسجيل الدخول")).toBeVisible();
  await expect(page.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  await expect(page.getByRole("button", { name: "تسجيل الدخول" })).toBeVisible();
});

test("customers page redirects an unauthenticated visitor to login", async ({ page }) => {
  await page.goto("customers.html");
  await expect(page).toHaveURL(/\/app\.html$/);
  await expect(page.getByText("بوابة تسجيل الدخول")).toBeVisible();
});
