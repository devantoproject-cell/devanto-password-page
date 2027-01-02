const { test, expect } = require("@playwright/test");
const vm = require("node:vm");
const fs = require("node:fs");
const adminPages = ["admin.html","admin-visits.html","audit.html","catalog-admin.html","catalog-interest-requests.html","catalog-links.html","commissions.html","customer-create.html","customer.html","customers-admin.html","customers-list.html","model-add.html","model-details.html","model-edit.html","model-list.html","models.html","pricing-admin.html","returns.html","sales-orders.html","sales.html","users.html","warehouse-admin.html"];
const syntaxPages = [...adminPages,"visit-sales.html"];
async function installAdminSupabaseMock(page, role="admin") {
 const body = `(()=> {
  const writes=[];
  const user={id:"00000000-0000-4000-8000-000000000001",email:"qa-admin@example.test"};
  const rep={id:"00000000-0000-4000-8000-000000000002",email:"qa-rep@example.test",role:"rep",is_active:true,is_deleted:false};
  const roleRow={user_id:user.id,role:${JSON.stringify(role)},is_active:true,is_deleted:false};
  const customerId="qa-customer-001",invoiceId="qa-invoice-001",variantId="qa-variant-001";
  const fixtures={
   user_roles:[roleRow],
   customers:[{id:customerId,customer_code:"CUS-QA-001",name:"عميل اختبار DEVANTO",phone:"01000000001",governorate:"المنيا",center:"مغاغة",address:"عنوان تجريبي",opening_balance:250,opening_balance_date:"2026-12-01",credit_hold:false,status:"active",created_at:"2026-12-20T10:00:00Z"}],
   customer_assignments:[{customer_id:customerId,rep_user_id:rep.id,assigned_at:"2026-12-20T10:00:00Z",ended_at:null}],
   customer_opening_balance_log:[],
   product_models:[{id:"qa-model-001",model_name:"هودي اختبار",model_code:"HD-QA"}],
   product_variants:[{id:variantId,color:"أبيض",size:"L",product_models:{model_name:"هودي اختبار",model_code:"HD-QA"}}],
   invoices:[{id:invoiceId,invoice_number:"INV-QA-001",customer_id:customerId,total:900,subtotal:1000,discount_amount:100,payment_method:"cash",status:"issued",created_at:new Date().toISOString(),cancelled_at:null,cancellation_reason:null,visit_id:null}],
   invoice_items:[{invoice_id:invoiceId,variant_id:variantId,quantity:2,unit_price:450,line_total:900}],
   invoice_payment_allocations:[{invoice_id:invoiceId,method:"cash",amount:900,wallet_name:null}],
   invoice_item_price_overrides:[{invoice_id:invoiceId,variant_id:variantId,base_unit_price:500,entered_unit_price:450,created_at:new Date().toISOString()}],
   collections:[{id:"qa-collection-001",customer_id:customerId,invoice_id:invoiceId,amount:300,method:"cash",wallet_name:null,status:"confirmed",created_at:new Date().toISOString(),confirmed_at:new Date().toISOString(),review_reason:null}],
   sales_discount_requests:[],customer_debt_deferral_requests:[],customer_payment_promises:[],product_model_price_change_log:[],
   admin_app_settings:[{setting_key:"company_name",setting_value:"DEVANTO QA"},{setting_key:"default_locale",setting_value:"en"}],
   admin_app_settings_audit:[],
   operational_rule_versions:[{rule_key:"visit_radius_km",numeric_value:2,effective_from:"2026-12-29",effective_to:null,reason:"QA"},{rule_key:"max_debt_age_months",numeric_value:3,effective_from:"2026-12-29",effective_to:null,reason:"QA"}],
   commission_rate_rules:[{rate_percent:1,effective_from:"2026-12-29",effective_to:null,reason:"اختبار"}],
   commission_accruals:[{id:"qa-accrual-001",rep_user_id:rep.id,collection_amount:300,rate_percent:1,commission_amount:3,confirmed_at:new Date().toISOString(),period_month:"2026-12",payout_id:null}],
   commission_payouts:[],commission_reversals:[],rep_collection_targets:[]
  };
  function builder(table){
   let rows=(fixtures[table]||[]).slice(),head=false;
   const q={
    select(_columns,opts){head=!!opts?.head;return q},
    eq(k,v){rows=rows.filter(x=>String(x?.[k])===String(v));return q},
    neq(k,v){rows=rows.filter(x=>String(x?.[k])!==String(v));return q},
    is(k,v){rows=rows.filter(x=>x?.[k]===v);return q},
    not(k,op,v){if(op==="is")rows=rows.filter(x=>x?.[k]!==v);else if(op==="eq")rows=rows.filter(x=>String(x?.[k])!==String(v));else if(op==="neq")rows=rows.filter(x=>String(x?.[k])===String(v));return q},
    in(k,vs){rows=rows.filter(x=>vs.includes(x?.[k]));return q},
    gte(k,v){rows=rows.filter(x=>String(x?.[k]??"")>=String(v));return q},
    gt(k,v){rows=rows.filter(x=>Number(x?.[k])>Number(v));return q},
    lte(k,v){rows=rows.filter(x=>String(x?.[k]??"")<=String(v));return q},
    lt(k,v){rows=rows.filter(x=>Number(x?.[k])<Number(v));return q},
    order(){return q},limit(n){rows=rows.slice(0,n);return q},range(a,b){const data=head?[]:rows.slice(a,b+1);return Promise.resolve({data,error:null,count:rows.length})},
    maybeSingle(){return Promise.resolve({data:rows[0]||null,error:null})},
    single(){return Promise.resolve({data:rows[0]||null,error:null})},
    insert(){writes.push({table,method:"insert"});return q},update(){writes.push({table,method:"update"});return q},upsert(){writes.push({table,method:"upsert"});return q},delete(){writes.push({table,method:"delete"});return q},
    then(resolve,reject){return Promise.resolve({data:head?null:rows,error:null,count:rows.length}).then(resolve,reject)}
   };return q;
  }
  const sales=[{rep_email:rep.email,issued_invoice_count:1,gross_sales:1000,approved_return_amount:100,net_sales:900,rep_rank:1,target_amount:500,recorded_amount:300,confirmed_amount:300,pending_handover_amount:0,cash_amount:300,bank_transfer_amount:0,mobile_wallet_amount:0,instapay_amount:0,achievement_percent:60,broken_promises_count:0,broken_promises_amount:0}];
  window.__DEVANTO_QA__={writes,fixtures};
  window.supabase={createClient(){return {
   auth:{getUser:async()=>({data:{user},error:null}),getSession:async()=>({data:{session:{user,access_token:"mock-token"}},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null})},
   from:builder,
   rpc:async(name)=>({data:name==="is_admin"?true:(name==="get_sales_performance_report"||name==="get_customer_collection_report"?sales:[]),error:null}),
   functions:{invoke:async()=>({data:{users:[rep]},error:null})},
   storage:{from:()=>({getPublicUrl:()=>({data:{publicUrl:""}}),createSignedUrl:async()=>({data:null,error:null})})}
  }}};
 })();`;
 await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js**", route => route.fulfill({status:200,contentType:"application/javascript",body}));
 await page.route("https://*.supabase.co/**", route => route.abort());
}
test("dashboard welcome logo stays beside the title instead of overlapping it", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 await page.addInitScript(()=>localStorage.setItem("devanto-locale","en"));
 await page.setViewportSize({width:390,height:844});
 await page.goto("http://127.0.0.1:4173/admin.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator("html")).toHaveAttribute("lang","en");await expect(page.locator("#salesChartTitle")).toContainText("Sales activity");
 await expect(page.locator("#today")).toContainText(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/);await expect(page.locator("#today")).not.toContainText(/[٠-٩]/);await expect(page.locator("#metrics .number").first()).not.toContainText(/[٠-٩]/);
 const logoStyle=await page.locator(".heading").evaluate(el=>{const s=getComputedStyle(el,"::after");return {position:s.position,width:s.width,height:s.height,layout:getComputedStyle(el).display}});
 expect(logoStyle.layout).toBe("flex");expect(logoStyle.position).toBe("static");
 expect(logoStyle.width).toBe("48px");
 expect(logoStyle.height).toBe("48px");
});

test("Arabic admin mode keeps RTL layout and English numerals", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 await page.addInitScript(()=>localStorage.setItem("devanto-locale","ar"));
 await page.setViewportSize({width:390,height:844});
 await page.goto("http://127.0.0.1:4173/admin.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator("html")).toHaveAttribute("lang","ar");
 await expect(page.locator("html")).toHaveAttribute("dir","rtl");
 await expect(page.locator("#today")).not.toContainText(/[٠-٩]/);
 await expect(page.locator("#metrics .number").first()).not.toContainText(/[٠-٩]/);
 await expect(page.locator("#salesChartTitle")).toContainText("حركة المبيعات");
});

test("shared admin productivity tools live inside the sidebar on secondary pages", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 await page.setViewportSize({width:390,height:844});
 await page.goto("http://127.0.0.1:4173/models.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator("html")).toHaveAttribute("lang","en");
 await expect(page.locator(".dv-admin-mobile-nav")).toContainText("Customers");await expect(page.locator(".dv-admin-mobile-nav")).toContainText("Sales");await expect(page.locator(".dv-admin-mobile-nav")).toContainText("Warehouse");await expect(page.locator(".dv-admin-mobile-nav")).toContainText("Sections");
 await expect(page.locator("#dvAdminDrawer .drawer-tools-section")).toBeAttached();
 await expect(page.locator("#dvAdminDrawer [data-dv-refresh]")).toBeAttached();
 await expect(page.locator("#dvAdminDrawer [data-dv-logout]")).toBeAttached();
 await expect(page.locator("#adminUtilityTools .dv-tools-bar")).toBeAttached();
 await expect(page.locator("#adminUtilityTools .dv-tools > *")).toHaveCount(7);
 await expect(page.locator("body > .dv-tools-bar")).toHaveCount(0);
 await expect(page.locator("header.top #logout")).toBeHidden();
 const headerOrder=await page.locator("header.top").evaluate(el=>({brand:el.querySelector(".brand").getBoundingClientRect().left,menu:el.querySelector(".dv-admin-menu-toggle").getBoundingClientRect().left,width:el.getBoundingClientRect().width}));
 expect(headerOrder.brand).toBeLessThan(60);expect(headerOrder.menu).toBeGreaterThan(headerOrder.width-60);
 await page.locator(".dv-admin-menu-toggle").click();
 await expect(page.locator("#dvAdminDrawer")).toHaveClass(/open/);
});

test("admin settings page boots with admin access and loads persisted controls", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto("http://127.0.0.1:4173/admin-settings.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator("#companyName")).toHaveValue("DEVANTO QA");
 await expect(page.locator("#locale")).toHaveValue("en");
 await expect(page.locator("#visitRadius")).toHaveValue("2");
 await expect(page.locator("#debtAge")).toHaveValue("3");
 await expect(page.locator("#commissionRate")).toHaveValue("1");
 await expect(page.locator("#auditHistory")).toContainText("No changes yet.");
 await page.locator("#locale").selectOption("ar");await page.locator("#theme").selectOption("dark");await page.locator("#saveGeneral").click();
 await expect(page.locator("html")).toHaveAttribute("lang","ar");
 await expect.poll(()=>page.locator("html").evaluate(el=>el.dataset.theme)).toBe("dark");
 expect(await page.evaluate(()=>localStorage.getItem("devanto-locale"))).toBe("ar");
 expect(await page.evaluate(()=>localStorage.getItem("devanto-theme"))).toBe("dark");
 expect(errors).toEqual([]);
});

test("admin settings page exposes guarded, versioned controls without changing invoice numbering", async ({ request }) => {
 const response=await request.get("admin-settings.html");
 expect(response.status()).toBe(200);
 const html=await response.text();
 for(const id of ["companyName","locale","theme","saveGeneral","visitRadius","visitDate","debtAge","debtDate","ruleReason","saveRules","commissionRate","commissionDate","commissionReason","saveCommission","auditHistory"]) {
  expect(html,'settings control '+id).toContain('id="'+id+'"');
 }
 expect(html).toContain("client.auth.getSession()");
 expect(html).toContain("client.rpc('is_admin')");
 expect(html).toContain("admin_set_operational_rules");
 expect(html).toContain("set_commission_rate");
 expect(html).toContain("localStorage.setItem('devanto-locale'");
 expect(html).toContain("localStorage.setItem('devanto-theme'");
 expect(html).toContain(':root[data-theme="dark"] .panel');
 expect(html).toContain("invoicePrefix");
 expect(html).toMatch(/id="invoicePrefix"[^>]*disabled/);
 expect(html).toContain("لا تعدّل السجلات التاريخية");
 const localeResponse=await request.get("admin-i18n.js");expect(localeResponse.status()).toBe(200);const localeScript=await localeResponse.text();
 expect(localeScript).toContain("General settings saved.");expect(localeScript).toContain("Could not save operational rules:");expect(localeScript).toContain("Both rules were saved in one transaction.");expect(localeScript).toContain("No changes yet.");
 const runtimeRules=await request.get("supabase/migrations/20270102120000_apply_operational_rules_to_runtime.sql");expect(runtimeRules.status()).toBe(200);const rulesSql=await runtimeRules.text();
 expect(rulesSql).toContain("current_operational_rule_value");expect(rulesSql).toContain("v_radius_meters");expect(rulesSql).toContain("apply_operational_credit_due_date");expect(rulesSql).toContain("customer_debt_open_items");expect(rulesSql).toContain("make_interval(months");
 const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/i.test(m[1])&&!/\btype\s*=["']module["']/i.test(m[1]));
 for(const [i,match] of scripts.entries()) expect(()=>new vm.Script(match[2],{filename:"admin-settings.html#"+(i+1)})).not.toThrow();
});

test("admin pages load the DEVANTO stylesheet and official logo", async ({ request }) => {
 for(const path of adminPages){const response=await request.get(path);expect(response.status(),path).toBe(200);const html=await response.text();expect(html,path+" stylesheet").toContain("devanto-brand.css");expect(html,path+" brand element").toMatch(/class=["'][^"']*\bbrand\b/);}
 const css=await request.get("devanto-brand.css");expect(css.status()).toBe(200);expect(await css.text()).toContain("--dv-teal:#12b8b0");
 const logo=await request.get("assets/devanto-logo.webp");expect(logo.status()).toBe(200);expect(logo.headers()["content-type"]).toContain("image/webp");
});
test("admin pages boot without uncaught errors or automatic database writes", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");const errors=[];page.on("pageerror",e=>errors.push(e.message));
 for(const path of adminPages){errors.length=0;await page.goto(path,{waitUntil:"domcontentloaded"});await page.waitForTimeout(180);expect(errors,"uncaught errors in "+path).toEqual([]);const writes=await page.evaluate(()=>window.__DEVANTO_QA__?.writes||[]);expect(writes,"automatic writes during startup of "+path).toEqual([]);}
});
test("admin pages have no horizontal overflow on desktop and mobile", async ({ page, request }) => {
 for(const path of adminPages){const response=await request.get(path);const html=(await response.text()).replace(/<script[\s\S]*?<\/script>/gi,"");await page.setContent('<base href="http://127.0.0.1:4173/">'+html,{waitUntil:"load"});const size=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));expect(size.content,"horizontal overflow in "+path+" at "+size.viewport+"px").toBeLessThanOrEqual(size.viewport);}
});
test("inline JavaScript parses on every admin page and invoice workflow", async ({ request }) => {
 for(const path of syntaxPages){const response=await request.get(path);expect(response.status(),path).toBe(200);const html=await response.text();const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/i.test(m[1])&&!/\btype\s*=\s*["']module["']/i.test(m[1]));for(const [i,match] of scripts.entries())expect(()=>new vm.Script(match[2],{filename:path+"#"+(i+1)}),"syntax error in "+path+" script "+(i+1)).not.toThrow();}
});
test("invoice image renderer uses the approved navy and gold identity with logo watermark and retains price and payment details", async ({ request }) => {
 const response=await request.get("visit-sales.html");const html=await response.text();const start=html.indexOf("async function createInvoiceImage()");const end=html.indexOf("async function shareInvoice()",start);expect(start).toBeGreaterThanOrEqual(0);const renderer=html.slice(start,end);
 expect(renderer).toContain('const navy="#14243d",navyDeep="#0e1b30",gold="#c5a15a"');expect(renderer).toContain('officialLogo.src="assets/devanto-logo.webp"');expect(renderer).toContain("drawContain(officialLogo,82,52,170,170)");expect(renderer).toContain("ctx.globalAlpha=.028");expect(renderer).toContain("width-pad-94,footerY+7,88,68");expect(renderer).toContain("الهاتف: ");expect(renderer).toContain("العنوان: ");expect(renderer).toContain("السعر الأصلي");expect(renderer).toContain("بعد الخصم");expect(renderer).toContain("خصم معتمد على الأصناف");expect(renderer).toContain("الصافي المستحق");expect(renderer).toContain("تفاصيل الدفع");expect(renderer).toContain("DEVANTO-invoice.png");expect(renderer).toContain("summaryTop,width-pad*2,250");expect(renderer).toContain("paymentTop=summaryTop+280");expect(renderer).toContain('"right",250');
});

test("invoice image is generated as PNG with the navy and gold brand palette", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 const failedLogoRequests=[];
 page.on("requestfailed",request=>{if(request.url().includes("devanto-logo.webp"))failedLogoRequests.push(request.url());});
 await page.goto("visit-sales.html",{waitUntil:"domcontentloaded"});
 const result=await page.evaluate(async()=>{
  invoiceSnapshot={
   items:[{group:{model:{model_name:"هودي"},colors:["أبيض"],items:[{variant_id:"qa-v1",variant:{size:"L"},basePrice:{cash_price:500}}]},quantity:1}],
   invoiceItems:[{variant_id:"qa-v1",unit_price:450}],
   payments:[{method:"cash",amount:450}],
   subtotal:450,discount:0,net:450
  };
  approvedDiscountRequests=[{status:"approved",variant_id:"qa-v1",requested_unit_price:450,base_unit_price:500}];
  customer={name:"عميل اختبار"};
  invoiceNumber="QA-INV-001";
  invoiceId="qa-invoice-id";
  customer={name:"عميل اختبار",phone:"01000000000",address:"المنيا - مصر"};
  const image=await createInvoiceImage();
  const bitmap=await createImageBitmap(image.blob);
  const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;
  const context=canvas.getContext("2d");context.drawImage(bitmap,0,0);
  const pixel=(x,y)=>Array.from(context.getImageData(x,y,1,1).data).slice(0,3);
  return {type:image.blob.type,size:image.blob.size,name:image.file.name,width:bitmap.width,height:bitmap.height,header:pixel(50,30),goldStripe:pixel(500,269),preview:canvas.toDataURL("image/png")};
 });
 expect(result.type).toBe("image/png");
 expect(result.size).toBeGreaterThan(1000);
 expect(result.name).toBe("DEVANTO-invoice.png");
 expect(result.width).toBe(1000);
 expect(result.header).toEqual([14,27,48]);
 expect(result.goldStripe).toEqual([197,161,90]);
 expect(result.height).toBeGreaterThan(900);
 expect(failedLogoRequests).toEqual([]);
 fs.writeFileSync("test-results/actual-invoice-preview.png",Buffer.from(result.preview.split(",")[1],"base64"));
});

test("admin sales page provides a responsive invoice detail view", async ({ request }) => {
 const response=await request.get("sales.html");
 expect(response.status()).toBe(200);
 const html=await response.text();
 expect(html).toContain('id="invoiceDetailModal"');
 expect(html).toContain('id="invoiceDetailBody"');
 expect(html).toContain('id="closeInvoiceDetail"');
 expect(html).toContain('data-action="invoice-details"');
 expect(html).toContain('$("invoiceRows").innerHTML=table');
 expect(html).toContain("async function openInvoiceDetails(invoiceId)");
 expect(html).toContain('from("invoice_items").select("variant_id,quantity,unit_price,line_total")');
 expect(html).toContain("cache.allocations.filter");
 expect(html).toContain("cache.priceOverrides.filter");
});

test("the shared reference shell is loaded across all ten admin sections", async ({ request }) => {
 const sectionPages=["admin.html","customers-admin.html","models.html","catalog-admin.html","pricing-admin.html","sales.html","commissions.html","warehouse-admin.html","returns.html","users.html","customers-list.html"];
 for (const path of sectionPages) {
  const response=await request.get(path);expect(response.status(),path).toBe(200);const html=await response.text();
  expect(html,path+" reference stylesheet").toContain("admin-reference.css?v=");
  expect(html,path+" shared navigation script").toContain("admin-reference.js?v=");
 }
 const css=await request.get("admin-reference.css");expect(css.status()).toBe(200);const styles=await css.text();
 expect(styles).toContain(".dv-admin-drawer.open");expect(styles).toContain(".dv-admin-bottom-nav");expect(styles).toContain("#metrics .metric-card:nth-child(n+5)");expect(styles).toContain(".report-bar-track");expect(styles).toContain('background-image:linear-gradient(rgba(244,248,248,.945),rgba(244,248,248,.945)),url("assets/devanto-logo.webp")');
 const js=await request.get("admin-reference.js");expect(js.status()).toBe(200);expect(await js.text()).toContain("10. إدارة النظام والصلاحيات");
});


test("the drawer matches all ten dashboard sections and warehouse tabs remain accessible", async ({ page }) => {
 await installAdminSupabaseMock(page,"admin");
 await page.setViewportSize({width:390,height:844});
 await page.goto("http://127.0.0.1:4173/admin.html",{waitUntil:"domcontentloaded"});
 await expect(page.locator("html")).toHaveAttribute("lang","en");
 await expect(page.locator("#adminDrawer > a")).toHaveCount(11);
 await expect(page.locator("#adminDrawer > a").first()).toContainText(/1\. (مركز المعلومات والمتابعة|Information & Monitoring Center)/);
 await page.locator("#menuToggle").click();
 const labels=await page.locator("#adminDrawer > a").allTextContents();
 const locale=await page.locator("html").getAttribute("lang");
 const expected=locale==="en"?[
  "1. Information & Monitoring Center",
  "2. Customer & Account Management",
  "3. Model Management",
  "4. Catalog Management",
  "5. Pricing & Discounts",
  "6. Sales Management",
  "7. Commissions",
  "8. Inventory & Distribution",
  "9. Returns & Adjustments",
  "10. System & Permissions",
  "General Settings"
 ]:[
  "1. مركز المعلومات والمتابعة",
  "2. إدارة العملاء والحسابات",
  "3. إدارة الموديلات",
  "4. إدارة الكتالوج",
  "5. الأسعار والخصومات",
  "6. إدارة المبيعات",
  "7. إدارة العمولات",
  "8. إدارة المخزون والتوزيع",
  "9. المرتجعات والتسويات",
  "10. إدارة النظام والصلاحيات",
  "الإعدادات العامة"
 ];
 expect(labels).toEqual(expected);
 await page.goto("http://127.0.0.1:4173/warehouse-admin.html",{waitUntil:"domcontentloaded"});
 for(const tab of ["inventory","factoryReturns","factoryCreate","factoryOpening"]){
  await expect(page.locator('.tabs button[data-tab="'+tab+'"]')).toBeVisible();
  await page.locator('.tabs button[data-tab="'+tab+'"]').click();
  await expect(page.locator("#"+tab)).toBeVisible();
 }
});

test("approved admin reference screens render real mobile screenshots", async ({ page }, testInfo) => {
  const screens=["admin.html","customers-admin.html","models.html","catalog-admin.html","pricing-admin.html","sales.html","commissions.html","warehouse-admin.html","returns.html","users.html","customers-list.html"];
  for(const path of screens){
    const screenPage=await page.context().newPage();
    await screenPage.setViewportSize({width:390,height:844});
    await installAdminSupabaseMock(screenPage,"admin");
    await screenPage.goto("http://127.0.0.1:4173/"+path,{waitUntil:"domcontentloaded"});
    await screenPage.locator("body").waitFor({state:"visible"});
    await screenPage.waitForFunction(()=>document.fonts.status==="loaded");
    await screenPage.waitForFunction(()=>document.fonts.status==="loaded");
    if(path==="admin.html") await screenPage.waitForFunction(()=>document.querySelector("#metrics .metric-card") && document.querySelector("#refresh") && !document.querySelector("#refresh").disabled);
    if(path==="customers-list.html") await screenPage.waitForFunction(()=>document.querySelectorAll("#rows .customer-link").length>0 && document.querySelector("#message")?.textContent.includes("تم تحميل العملاء"));
    if(path==="sales.html") await screenPage.waitForFunction(()=>document.querySelector("#invoiceRows button[data-action='invoice-details']"));
    if(path==="commissions.html") await screenPage.waitForFunction(()=>document.querySelector("#message")?.textContent.includes("تم تحميل بيانات العمولات"));
    if(path==="returns.html") await screenPage.waitForFunction(()=>!document.querySelector("#identity")?.textContent.includes("جارٍ التحقق من الحساب"));
    expect(await screenPage.locator("body").innerText(),path+" visible page content").not.toBe("");
    expect(await screenPage.locator("body").innerText(),path+" no broken Edge Function mock").not.toContain("Cannot read properties of undefined");
    expect(await screenPage.locator("body").innerText(),path+" no unsupported mock filters").not.toContain("not is not a function");
    expect(await screenPage.locator(".brand").first().isVisible(),path+" visible brand").toBeTruthy();
    const watermark=await screenPage.locator("body").evaluate(el=>getComputedStyle(el,"::before").backgroundImage);
    expect(watermark,path+" DEVANTO watermark pseudo-element").toContain("assets/devanto-logo.webp");
    expect(await screenPage.locator(".dv-admin-bottom-nav").count(),path+" shared mobile navigation").toBe(1);
    if(path==="admin.html"){
      const layout=await screenPage.locator("#metrics").evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns,visible:[...el.querySelectorAll(".metric-card")].map(x=>getComputedStyle(x).display!=="none")}));
      expect(layout.columns.split(" ").length).toBe(2);
      expect(layout.visible.slice(0,4)).toEqual([true,true,true,true]);
      expect(layout.visible.slice(4).every(x=>!x)).toBeTruthy();
      expect(await screenPage.locator("#salesChart .chart-column").count()).toBe(6);
    }
    if(path==="customers-list.html"){
      expect(await screenPage.locator("#search").isVisible()).toBeTruthy();
      await expect(screenPage.locator("#rows .customer-link")).toContainText("عميل اختبار DEVANTO");
      await expect(screenPage.locator("#rows .status.active")).toContainText((await screenPage.locator("html").getAttribute("lang"))==="en"?"Active":"نشط");
      await screenPage.locator("#search").fill("CUS-QA-001");
      await expect(screenPage.locator("#rows .customer-link")).toHaveCount(1);
      await screenPage.locator("#search").fill("لا يوجد عميل");
      await expect(screenPage.locator("#rows")).toContainText("لا توجد نتائج مطابقة");
      await screenPage.locator("#search").fill("");
      expect(await screenPage.locator(".create-panel").evaluate(el=>getComputedStyle(el).display)).toBe("none");
    }
    if(path==="sales.html"){
      await screenPage.locator("#invoiceRows button[data-action='invoice-details']").click();
      const invoiceText=await screenPage.locator("#invoiceDetailBody").innerText();
      const normalizedInvoiceText=invoiceText.replace(/[٠-٩]/g,digit=>String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
      expect(normalizedInvoiceText).toContain("هودي اختبار");
      expect(normalizedInvoiceText).toContain("900");
      expect(normalizedInvoiceText).toContain("الخصم المعتمد");
      expect(normalizedInvoiceText).toContain("تفصيل الدفع");
      expect(normalizedInvoiceText).toContain("نقدي");
      expect(normalizedInvoiceText).toContain("500");
      expect(normalizedInvoiceText).toContain("450");
      expect(await screenPage.locator(".invoice-modal-card").isVisible()).toBeTruthy();
    }
    if(path==="commissions.html"){
      const commissionShot=await screenPage.screenshot({path:"test-results/reference-mobile-commissions.png"});
      expect(commissionShot.byteLength,"commissions section screenshot bytes").toBeGreaterThan(10000);
      await screenPage.locator(".tabs [data-tab='salesReport']").click();
      await expect(screenPage.locator("#salesRows")).toContainText("qa-rep@example.test");
      await expect(screenPage.locator("#salesMonthlyChart .report-month-item")).toHaveCount(6);
      await expect(screenPage.locator("#salesDistributionChart .report-donut")).toBeVisible();
      await expect(screenPage.locator("#salesRows")).toContainText("900");
      await expect(screenPage.locator('.tabs button[data-tab="commissions"]')).toBeHidden();
    }
    // Capture the invoice detail as a true full-screen mobile view. Playwright's
    // fullPage capture otherwise treats the fixed modal as viewport-relative and
    // leaves a large empty area above it in the generated review artifact.
    if(path==="sales.html"){
      await screenPage.addStyleTag({content:
        "#invoiceDetailModal{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;min-height:100vh!important;height:auto!important;align-items:flex-start!important;padding:0!important;background:#f4f8f8!important;}" +
        "#invoiceDetailModal .invoice-modal-card{width:100%!important;max-width:none!important;max-height:none!important;height:auto!important;overflow:visible!important;border-radius:0!important;box-shadow:none!important;}" +
        "#invoiceDetailModal .invoice-modal-head{position:static!important;top:auto!important;}" +
        "body{overflow:visible!important;padding-bottom:0!important;}"
      });
    }
    // Keep the fixed bottom navigation pinned to the phone viewport, matching the approved reference.

    const file=path==="commissions.html"?"reports":path.replace(".html","").replace(/[^a-z0-9-]/gi,"-");
    const shot=path==="sales.html"?await screenPage.locator(".invoice-modal-card").screenshot({path:"test-results/reference-mobile-"+file+".png"}):await screenPage.screenshot({path:"test-results/reference-mobile-"+file+".png",});
    expect(shot.byteLength,path+" screenshot bytes").toBeGreaterThan(10000);
    const sampledColors=await screenPage.evaluate(async dataUrl=>{const img=new Image();img.src=dataUrl;await img.decode();const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);const colors=new Set();for(let y=0;y<12;y++)for(let x=0;x<12;x++){const px=ctx.getImageData(Math.floor((x+.5)*canvas.width/12),Math.floor((y+.5)*canvas.height/12),1,1).data;colors.add(px[0]+","+px[1]+","+px[2]);}return colors.size;}, "data:image/png;base64,"+shot.toString("base64"));
    expect(sampledColors,path+" screenshot must contain rendered UI, not a blank page").toBeGreaterThanOrEqual(8);
    if(path==="commissions.html"){
      await screenPage.locator('.tabs [data-tab="customersReport"]').click();
      await expect(screenPage.locator("#customerRows")).toContainText("عميل اختبار DEVANTO");
      await expect(screenPage.locator("#customerMetrics")).toContainText("إجمالي العملاء");
      const customerReportShot=await screenPage.screenshot({path:"test-results/reference-mobile-customers-report.png",});
      expect(customerReportShot.byteLength).toBeGreaterThan(10000);
    }
    await screenPage.close();
  }
});


test("the official DEVANTO logo watermark is present behind all admin screens", async ({ request }) => {
 const cssResponse=await request.get("admin-reference.css");
 expect(cssResponse.status()).toBe(200);
 const css=await cssResponse.text();
 expect(css).toContain("body::before");
 expect(css).toContain('background-image:url("assets/devanto-logo.webp")');
 expect(css).toContain("opacity:.045");
 expect(css).toContain("opacity:.02!important");
 expect(css).toContain("body:has(.tiles) .tiles");
 expect(css).toContain("pointer-events:none");
 for(const path of adminPages){
  const response=await request.get(path);
  const html=await response.text();
  expect(html,path+" shared watermark stylesheet").toContain("admin-reference.css?v=");
 }
 const logo=await request.get("assets/devanto-logo.webp");
 expect(logo.status()).toBe(200);
});
