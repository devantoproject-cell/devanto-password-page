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

test("all application pages have unique IDs and valid local page links", async ({ request }) => {
  const documents = new Map();
  for (const path of pages) {
    const response = await request.get(path);
    expect(response.status(), `Unable to inspect ${path}`).toBe(200);
    const html = await response.text();
    documents.set(path, html);

    const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(match => match[1]);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    expect([...new Set(duplicates)], `Duplicate element IDs in ${path}`).toEqual([]);
  }

  for (const [source, html] of documents) {
    const links = [...html.matchAll(/\\bhref=["']([^"'#]+)(?:#[^"']*)?["']/g)]
      .map(match => match[1])
      .filter(href => !/^(?:https?:|mailto:|tel:|javascript:|data:)/i.test(href));
    for (const href of links) {
      const target = new URL(href, `http://127.0.0.1:4173/${source}`);
      const pathname = decodeURIComponent(target.pathname.split("/").pop() || "");
      if (!pathname || !pathname.endsWith(".html")) continue;
      expect(documents.has(pathname), `Broken local page link in ${source}: ${href}`).toBeTruthy();
    }
  }
});

test("every application page fits desktop and mobile viewports", async ({ page, request }) => {
  for (const path of pages) {
    const response = await request.get(path);
    expect(response.status(), `Unable to load ${path}`).toBe(200);
    const html = (await response.text())
      .replace(/<script[\s\S]*?<\/script>/gi, "");
    await page.setContent(
      `<base href="http://127.0.0.1:4173/">${html}`,
      { waitUntil: "load" }
    );
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(
      dimensions.document,
      `Horizontal page overflow in ${path} at ${dimensions.viewport}px`
    ).toBeLessThanOrEqual(dimensions.viewport);
  }
});

test("login form validates missing credentials without contacting Supabase", async ({ page }) => {
  await page.goto("app.html", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "تسجيل الدخول" }).click();
  await expect(page.getByRole("status")).toContainText("اكتب البريد الإلكتروني وكلمة المرور أولاً.");

  await page.getByRole("button", { name: /نسيت كلمة المرور/ }).click();
  await expect(page.getByRole("status")).toContainText("اكتب البريد الإلكتروني أولاً");
});

test("inline JavaScript parses on every application page", async ({ request }) => {
  const vm = require("node:vm");
  for (const path of pages) {
    const response = await request.get(path);
    expect(response.status(), `Unable to inspect scripts in ${path}`).toBe(200);
    const html = await response.text();
    const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].filter(match => !/\bsrc\s*=/i.test(match[1]) && !/\btype\s*=\s*["']module["']/i.test(match[1]));
    for (const [index, match] of scripts.entries()) {
      expect(
        () => new vm.Script(match[2], { filename: `${path}#inline-script-${index + 1}` }),
        `JavaScript syntax error in ${path}, inline script ${index + 1}`
      ).not.toThrow();
    }
  }
});
