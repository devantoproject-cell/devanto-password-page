const { test, expect } = require("@playwright/test");

const protectedPages = [
  "admin.html",
  "admin-visits.html",
  "audit.html",
  "catalog-admin.html",
  "catalog-interest-requests.html",
  "catalog-links.html",
  "commissions.html",
  "customer-create.html",
  "customer.html",
  "customers.html",
  "discount-request.html",
  "pricing-admin.html",
  "returns.html",
  "sales-orders.html",
  "sales.html",
  "users.html",
  "visit-sales.html",
  "warehouse-admin.html",
  "workspace.html"
];

async function installSafeSupabaseMock(page, roleName = "admin", options = {}) {
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js**", route =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: `
        (() => {
          const calls = { reads: [], rpc: [], writes: [] };
          const mutatingRpc = new Set(["record_customer_visit","admin_create_catalog","convert_catalog_interest_to_sales_order","admin_assign_catalog_interest_request","review_catalog_interest_request","admin_create_customer_with_opening_balance","admin_update_customer_field","request_sales_discount","admin_update_product_model_prices","admin_delete_product_model","admin_deactivate_customer_model_price","admin_decide_sales_discount","admin_update_customer_model_prices","approve_return","reject_return","prepare_loading_request","record_loading_preparation","approve_loading_readiness","create_inventory_count","create_vehicle_inventory_count","record_inventory_count_item","submit_inventory_count","create_customer_return","inspect_return_item","reject_loading_request","confirm_loading_receipt","create_and_submit_loading_request","admin_create_factory_return_request"]);
          const user = { id: "00000000-0000-4000-8000-000000000001", email: "qa-admin@example.test" };
          const role = { role: "${roleName}", is_active: ${options.active !== false}, is_deleted: ${options.deleted === true} };
          const loginError = ${JSON.stringify(options.loginError || null)};
          const roleError = ${JSON.stringify(options.roleError || null)};
          const resetError = ${JSON.stringify(options.resetError || null)};
          function result(table, single) {
            if (table === "user_roles") return { data: single ? role : [role], error: roleError ? { message: roleError } : null, count: 1 };
            return { data: single ? null : [], error: null, count: 0 };
          }
          function builder(table) {
            const q = {
              select(...args) { calls.reads.push({ table, method: "select", args }); return q; },
              eq() { return q; }, neq() { return q; }, in() { return q; }, is() { return q; },
              not() { return q; }, gt() { return q; }, gte() { return q; }, lt() { return q; },
              lte() { return q; }, like() { return q; }, ilike() { return q; }, or() { return q; },
              filter() { return q; }, match() { return q; }, contains() { return q; },
              order() { return q; }, limit() { return q; }, range() { return q; },
              maybeSingle() { return Promise.resolve(result(table, true)); },
              single() { return Promise.resolve(result(table, true)); },
              insert(value) { calls.writes.push({ table, method: "insert" }); return q; },
              update(value) { calls.writes.push({ table, method: "update" }); return q; },
              upsert(value) { calls.writes.push({ table, method: "upsert" }); return q; },
              delete() { calls.writes.push({ table, method: "delete" }); return q; },
              then(resolve, reject) { return Promise.resolve(result(table, false)).then(resolve, reject); }
            };
            return q;
          }
          window.__DEVANTO_MOCK__ = calls;
          window.supabase = {
            createClient() {
              return {
                auth: {
                  getUser: async () => ({ data: { user }, error: null }),
                  getSession: async () => ({ data: { session: { user, access_token: "safe-test-token" } }, error: null }),
                  onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
                  signOut: async () => ({ error: null }),
                  signInWithPassword: async () => ({ data: { user: loginError ? null : user, session: null }, error: loginError ? { message: loginError } : null }),
                  resetPasswordForEmail: async () => ({ data: {}, error: resetError ? { message: resetError } : null }),
                  updateUser: async () => ({ data: { user }, error: null }),
                  exchangeCodeForSession: async () => ({ data: { user, session: null }, error: null })
                },
                from(table) { return builder(table); },
                rpc(name, args) {
                  calls.rpc.push({ name });
                  if (mutatingRpc.has(name)) calls.writes.push({ table: "rpc", method: name });
                  return Promise.resolve({ data: [], error: null });
                },
                storage: { from() { return {
                  upload: async () => ({ data: null, error: new Error("Storage disabled in safe UI tests") }),
                  getPublicUrl: () => ({ data: { publicUrl: "" } }),
                  createSignedUrl: async () => ({ data: null, error: new Error("Storage disabled in safe UI tests") }),
                  remove: async () => ({ data: null, error: new Error("Storage disabled in safe UI tests") })
                }; } }
              };
            }
          };
        })();
      `
    })
  );
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm", route =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: 'export function createClient(){return {auth:{signInWithPassword:async()=>({data:{user:null},error:{message:"mocked"}}),signOut:async()=>({error:null})},functions:{invoke:async()=>({data:null,error:{message:"mocked"}})}};}'
    })
  );
  await page.route("https://esm.sh/@supabase/supabase-js@2", route =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: 'export function createClient(){return {auth:{setSession:async()=>({data:{session:null},error:null}),updateUser:async()=>({error:null}),signOut:async()=>({error:null})}};}'
    })
  );
  await page.route("https://*.supabase.co/**", route => route.abort());
}

test("protected pages boot with an authenticated admin fixture without issuing database writes", async ({ page }) => {
  await installSafeSupabaseMock(page);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  for (const path of protectedPages) {
    pageErrors.length = 0;
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(350);
    expect(pageErrors, "Uncaught JavaScript errors on " + path).toEqual([]);
    const writes = await page.evaluate(() => window.__DEVANTO_MOCK__?.writes || []);
    expect(writes, "Page initialization attempted a database write on " + path).toEqual([]);
  }
});

test("sensitive actions are not auto-triggered during page initialization", async ({ page }) => {
  await installSafeSupabaseMock(page);
  for (const path of protectedPages) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(150);
    const writes = await page.evaluate(() => window.__DEVANTO_MOCK__?.writes || []);
    expect(writes, "Unexpected write during initial load of " + path).toEqual([]);
  }
});


test("rep and warehouse keeper sessions initialize their intended workspaces safely", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));

  await installSafeSupabaseMock(page, "rep");
  await page.goto("visit-sales.html", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/دورة الزيارة والبيع/);
  await page.waitForTimeout(250);
  expect(pageErrors, "JavaScript errors in the rep workspace").toEqual([]);
  expect(await page.evaluate(() => window.__DEVANTO_MOCK__?.writes || [])).toEqual([]);

  await page.unrouteAll();
  pageErrors.length = 0;
  await installSafeSupabaseMock(page, "warehouse_keeper");
  await page.goto("workspace.html", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/لوحة العمل/);
  await page.waitForTimeout(250);
  expect(pageErrors, "JavaScript errors in the warehouse workspace").toEqual([]);
  expect(await page.evaluate(() => window.__DEVANTO_MOCK__?.writes || [])).toEqual([]);
});


test("mocked login routes each supported role to its correct workspace", async ({ page }) => {
  const roleRoutes = [
    ["admin", /\/admin\.html$/],
    ["rep", /\/workspace\.html$/],
    ["warehouse_keeper", /\/workspace\.html$/],
    ["owner", /\/workspace\.html$/]
  ];

  for (const [roleName, expectedUrl] of roleRoutes) {
    await installSafeSupabaseMock(page, roleName);
    await page.goto("app.html", { waitUntil: "domcontentloaded" });
    await page.getByLabel("البريد الإلكتروني").fill("qa-admin@example.test");
    await page.getByLabel("كلمة المرور").fill("safe-test-password");
    await page.getByRole("button", { name: "تسجيل الدخول" }).click();
    await expect(page).toHaveURL(expectedUrl);
    await page.unrouteAll();
  }
});


test("login rejects authentication failures, inactive accounts, deleted accounts, and unknown roles", async ({ page }) => {
  const cases = [
    { options: { loginError: "Invalid login credentials" }, message: /فشل تسجيل الدخول/ },
    { options: { active: false }, message: /الحساب غير نشط/ },
    { options: { deleted: true }, message: /الحساب غير نشط/ },
    { role: "unexpected_role", options: {}, message: /دور الحساب غير معروف/ },
    { options: { roleError: "permission denied" }, message: /تعذر قراءة صلاحيات الحساب/ }
  ];
  for (const item of cases) {
    await installSafeSupabaseMock(page, item.role || "admin", item.options);
    await page.goto("app.html", { waitUntil: "domcontentloaded" });
    await page.locator("#email").fill("qa-admin@example.test");
    await page.locator("#password").fill("safe-test-password");
    await page.locator("#submit").click();
    await expect(page.locator("#msg")).toContainText(item.message);
    await expect(page).toHaveURL(/app\.html$/);
    await page.unrouteAll();
  }
});

test("password reset handles missing email, success, and provider error", async ({ page }) => {
  await installSafeSupabaseMock(page);
  await page.goto("app.html", { waitUntil: "domcontentloaded" });
  await page.locator("#resetButton").click();
  await expect(page.locator("#msg")).toContainText("اكتب البريد الإلكتروني أولاً");
  await page.locator("#email").fill("qa-admin@example.test");
  await page.locator("#resetButton").click();
  await expect(page.locator("#msg")).toContainText("لو البريد مسجل");
  await page.unrouteAll();

  await installSafeSupabaseMock(page, "admin", { resetError: "rate limit" });
  await page.goto("app.html", { waitUntil: "domcontentloaded" });
  await page.locator("#email").fill("qa-admin@example.test");
  await page.locator("#resetButton").click();
  await expect(page.locator("#msg")).toContainText("rate limit");
});

test("password setup rejects expired links and mismatched passwords without network mutation", async ({ page }) => {
  await page.goto("index.html#access_token=fake-test-token&type=recovery", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#passwordForm")).toBeVisible();
  await page.locator("#password").fill("safe-password-123");
  await page.locator("#confirmPassword").fill("different-password");
  await page.locator("#submitButton").click();
  await expect(page.locator("#message")).toContainText("كلمتا المرور غير متطابقتين");
  await expect(page).toHaveURL(/index\.html$/);

  await page.goto("index.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#passwordForm")).toBeHidden();
  await expect(page.locator("#message")).toContainText("الرابط غير صالح أو انتهت صلاحيته");
});

test("all 31 HTML pages load with the shared brand and no uncaught page errors", async ({ page }) => {
  await installSafeSupabaseMock(page);
  const pages = [
    "activate.html","admin-visits.html","admin.html","app.html","audit.html","catalog-admin.html",
    "catalog-interest-requests.html","catalog-links.html","catalog-view.html","commissions.html",
    "customer-create.html","customer.html","customers-admin.html","customers-list.html","customers.html",
    "devanto-admin-test-invite.html","discount-request.html","index.html","model-add.html","model-details.html",
    "model-edit.html","model-list.html","models.html","pricing-admin.html","returns.html","sales-orders.html",
    "sales.html","users.html","visit-sales.html","warehouse-admin.html","workspace.html"
  ];
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const path of pages) {
    errors.length = 0;
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".brand")).toBeAttached();
    await expect(page.locator('link[href*="devanto-brand.css"]')).toHaveCount(1);
    await page.waitForTimeout(100);
    expect(errors, "Uncaught errors on " + path).toEqual([]);
  }
});
