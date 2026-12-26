const { test, expect } = require("@playwright/test");

test("login page loads with the expected Arabic controls", async ({ page }) => {
  await page.goto("/app.html");

  await expect(page).toHaveTitle(/DEVANTO.*تسجيل الدخول/);
  await expect(page.getByText("بوابة تسجيل الدخول")).toBeVisible();
  await expect(page.getByLabel("البريد الإلكتروني")).toBeVisible();
  await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  await expect(page.getByRole("button", { name: "تسجيل الدخول" })).toBeVisible();
});

test("customers page redirects an unauthenticated visitor to login", async ({ page }) => {
  await page.goto("/customers.html");
  await expect(page).toHaveURL(/\/app\.html$/);
  await expect(page.getByText("بوابة تسجيل الدخول")).toBeVisible();
});
