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

async function installSafeSupabaseMock(page) {
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js**", route =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: \`
        (() => {
          const calls = { reads: [], rpc: [], writes: [] };
          const user = { id: "00000000-0000-4000-8000-000000000001", email: "qa-admin@example.test" };
          const role = { role: "admin", is_active: true, is_deleted: false };
          function result(table, single) {
            if (table === "user_roles") return { data: single ? role : [role], error: null, count: 1 };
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
                  signInWithPassword: async () => ({ data: { user, session: null }, error: null }),
                  resetPasswordForEmail: async () => ({ data: {}, error: null }),
                  updateUser: async () => ({ data: { user }, error: null }),
                  exchangeCodeForSession: async () => ({ data: { user, session: null }, error: null })
                },
                from(table) { return builder(table); },
                rpc(name, args) {
                  calls.rpc.push({ name });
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
      \`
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
