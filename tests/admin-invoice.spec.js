const { test, expect } = require("@playwright/test");
const vm = require("node:vm");
const adminPages = ["admin.html","admin-visits.html","audit.html","catalog-admin.html","catalog-interest-requests.html","catalog-links.html","commissions.html","customer-create.html","customer.html","customers-admin.html","customers-list.html","model-add.html","model-details.html","model-edit.html","model-list.html","models.html","pricing-admin.html","returns.html","sales-orders.html","sales.html","users.html","warehouse-admin.html"];
const syntaxPages = [...adminPages,"visit-sales.html"];
async function installAdminSupabaseMock(page, role="admin") {
 const body = "(()=>{const writes=[];const user={id:'00000000-0000-4000-8000-000000000001',email:'qa-admin@example.test'};const roleRow={role:"+JSON.stringify(role)+",is_active:true,is_deleted:false};function result(table,single=false){return {data:table==='user_roles'?(single?roleRow:[roleRow]):(single?null:[]),error:null,count:0};}function builder(table){const q={select(){return q},eq(){return q},neq(){return q},in(){return q},is(){return q},not(){return q},gt(){return q},gte(){return q},lt(){return q},lte(){return q},like(){return q},ilike(){return q},or(){return q},filter(){return q},match(){return q},contains(){return q},order(){return q},limit(){return q},range(){return q},maybeSingle(){return Promise.resolve(result(table,true))},single(){return Promise.resolve(result(table,true))},insert(){writes.push({table,method:'insert'});return q},update(){writes.push({table,method:'update'});return q},upsert(){writes.push({table,method:'upsert'});return q},delete(){writes.push({table,method:'delete'});return q},then(resolve,reject){return Promise.resolve(result(table,false)).then(resolve,reject)}};return q;}window.__DEVANTO_QA__={writes};window.supabase={createClient(){return {auth:{getUser:async()=>({data:{user},error:null}),getSession:async()=>({data:{session:{user,access_token:'mock-token'}},error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({error:null})},from:builder,rpc:async()=>({data:[],error:null}),storage:{from:()=>({getPublicUrl:()=>({data:{publicUrl:''}}),createSignedUrl:async()=>({data:null,error:null})})}}}}})();";
 await page.route("https://cdn.jsdelivr.net/npm/@supabase/supabase-js**", route => route.fulfill({status:200,contentType:"application/javascript",body}));
 await page.route("https://*.supabase.co/**", route => route.abort());
}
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
test("invoice image renderer uses the approved teal identity and retains price and payment details", async ({ request }) => {
 const response=await request.get("visit-sales.html");const html=await response.text();const start=html.indexOf("async function createInvoiceImage()");const end=html.indexOf("async function shareInvoice()",start);expect(start).toBeGreaterThanOrEqual(0);const renderer=html.slice(start,end);
 expect(renderer).toContain('const charcoal="#172326",teal="#12b8b0"');expect(renderer).toContain('logo.src="assets/devanto-logo.webp"');expect(renderer).toContain("السعر الأصلي");expect(renderer).toContain("بعد الخصم");expect(renderer).toContain("خصم معتمد على الأصناف");expect(renderer).toContain("الصافي المستحق");expect(renderer).toContain("تفاصيل الدفع");expect(renderer).not.toContain('const navy="#10213d",gold="#c5a15a"');
});

test("invoice image is generated as PNG with the teal and charcoal brand palette", async ({ page }) => {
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
  approvedDiscountRequests=[];
  customer={name:"عميل اختبار"};
  invoiceNumber="QA-INV-001";
  invoiceId="qa-invoice-id";
  const image=await createInvoiceImage();
  const bitmap=await createImageBitmap(image.blob);
  const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;
  const context=canvas.getContext("2d");context.drawImage(bitmap,0,0);
  const pixel=(x,y)=>Array.from(context.getImageData(x,y,1,1).data).slice(0,3);
  return {type:image.blob.type,size:image.blob.size,name:image.file.name,width:bitmap.width,height:bitmap.height,header:pixel(50,30),tealStripe:pixel(500,269)};
 });
 expect(result.type).toBe("image/png");
 expect(result.size).toBeGreaterThan(1000);
 expect(result.name).toBe("DEVANTO-invoice.png");
 expect(result.width).toBe(1000);
 expect(result.header).toEqual([23,35,38]);
 expect(result.tealStripe).toEqual([18,184,176]);
 expect(failedLogoRequests).toEqual([]);
});

test("admin sales page provides a responsive invoice detail view", async ({ request }) => {
 const response=await request.get("sales.html");
 expect(response.status()).toBe(200);
 const html=await response.text();
 expect(html).toContain('id="invoiceDetailModal"');
 expect(html).toContain('id="invoiceDetailBody"');
 expect(html).toContain('id="closeInvoiceDetail"');
 expect(html).toContain('data-action="invoice-details"');
 expect(html).toContain("async function openInvoiceDetails(invoiceId)");
 expect(html).toContain('from("invoice_items").select("variant_id,quantity,unit_price,line_total")');
 expect(html).toContain("cache.allocations.filter");
 expect(html).toContain("cache.priceOverrides.filter");
});

test("admin reference shell is applied to the four admin screens", async ({ request }) => {
 for (const path of ["admin.html","customers-list.html","sales.html","commissions.html"]) {
  const response=await request.get(path);expect(response.status(),path).toBe(200);const html=await response.text();
  expect(html,path+" reference stylesheet").toContain("admin-reference.css?v=2026-12-30-reference-shell");
  expect(html,path+" shared navigation script").toContain("admin-reference.js?v=2026-12-30-reference-shell");
 }
 const css=await request.get("admin-reference.css");expect(css.status()).toBe(200);const styles=await css.text();
 expect(styles).toContain(".dv-admin-drawer.open");expect(styles).toContain(".dv-admin-bottom-nav");expect(styles).toContain("#metrics .metric-card:nth-child(n+5)");expect(styles).toContain(".report-bar-track");
 const js=await request.get("admin-reference.js");expect(js.status()).toBe(200);expect(await js.text()).toContain("التنقل السريع للأدمن");
});


test("approved admin reference screens keep their mobile composition", async ({ page, request }, testInfo) => {
  const screens=["admin.html","customers-list.html","sales.html","commissions.html"];
  for(const path of screens){
    const screenPage=await page.context().newPage();
    await screenPage.setViewportSize({width:390,height:844});
    const response=await request.get(path);
    expect(response.status(),path).toBe(200);
    const html=(await response.text()).replace(/<script[\s\S]*?<\/script>/gi,"");
    await screenPage.setContent('<base href="http://127.0.0.1:4173/">'+html,{waitUntil:"load"});
    await screenPage.addScriptTag({url:"http://127.0.0.1:4173/admin-reference.js"});
    await screenPage.waitForTimeout(160);
    expect(await screenPage.locator(".dv-admin-bottom-nav").count(),path+" shared mobile navigation").toBe(1);
    const brand=await screenPage.locator(".brand").first().evaluate(el=>getComputedStyle(el,"::before").backgroundImage);
    expect(brand,path+" official logo").toContain("devanto-logo.webp");
    if(path==="admin.html"){
      const layout=await screenPage.locator("#metrics").evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns,visible:[...el.querySelectorAll(".metric-card")].map(x=>getComputedStyle(x).display!=="none")}));
      expect(layout.columns.split(" ").length).toBe(2);
      expect(layout.visible.slice(0,4)).toEqual([true,true,true,true]);
      expect(layout.visible.slice(4).every(x=>!x)).toBeTruthy();
      expect(await screenPage.locator(".home-chart").count()).toBe(1);
      expect(await screenPage.locator("#admin-sections").evaluate(el=>getComputedStyle(el).display)).toBe("none");
    }
    if(path==="customers-list.html"){
      expect(await screenPage.locator(".create-panel").evaluate(el=>getComputedStyle(el).display)).toBe("none");
      expect(await screenPage.locator("#search").isVisible()).toBeTruthy();
      await screenPage.locator("#rows").evaluate(el=>{el.innerHTML='<tr><td>CU-QA-01</td><td><a class="customer-link">عميل اختبار</a></td><td>01000000000</td><td>المنيا</td><td>مركز الاختبار</td><td>0 ج.م</td><td><span class="status">نشط</span></td><td>طبيعي</td><td>مندوب اختبار</td><td><div class="row-actions"><button>إسناد</button><button>خطة التحصيل</button></div></td></tr>';});
      expect(await screenPage.locator("#rows tr").count()).toBe(1);
    }
    if(path==="sales.html"){
      await screenPage.locator("#invoiceDetailBody").evaluate(el=>{el.innerHTML='<div class="invoice-detail-grid"><div class="invoice-detail-cell"><b>رقم الفاتورة</b>INV-QA-001</div><div class="invoice-detail-cell"><b>العميل</b>عميل اختبار</div><div class="invoice-detail-cell"><b>التاريخ</b>30/12/2026</div><div class="invoice-detail-cell"><b>الحالة</b>صادرة</div></div><h3>الأصناف</h3><table class="invoice-items"><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر القطعة</th><th>الإجمالي</th></tr></thead><tbody><tr><td>هودي أبيض · L</td><td>2</td><td>450 ج.م</td><td>900 ج.م</td></tr></tbody></table><h3>ملخص الفاتورة</h3><div class="invoice-total"><span>قبل الخصم</span><b>1,000 ج.م</b></div><div class="invoice-total"><span>الخصم المعتمد</span><b>100 ج.م</b></div><div class="invoice-total net"><span>صافي الفاتورة</span><b>900 ج.م</b></div><h3>تفصيل الدفع</h3><div class="invoice-total"><span>نقدي</span><b>900 ج.م</b></div>';});
      await screenPage.locator("#invoiceDetailModal").evaluate(el=>el.classList.add("open"));
      const rect=await screenPage.locator(".invoice-modal-card").boundingBox();
      expect(rect.width).toBe(390);
      expect(rect.height).toBeGreaterThanOrEqual(830);
    }
    if(path==="commissions.html"){
      expect(await screenPage.locator("#salesMonthlyChart").count()).toBe(1);
      expect(await screenPage.locator("#salesDistributionChart").count()).toBe(1);
      expect(await screenPage.locator(".tabs [data-tab]").count()).toBe(3);
      await screenPage.locator("#commissions").evaluate(el=>el.classList.remove("active"));
      await screenPage.locator("#salesReport").evaluate(el=>el.classList.add("active"));
      await screenPage.locator(".tabs [data-tab='salesReport']").evaluate(el=>el.classList.add("active"));
      await screenPage.locator("#salesMonthlyChart").evaluate(el=>{el.innerHTML='<div class="report-month-bars">'+[35,62,48,82,68,100].map((h,i)=>'<div class="report-month-item"><div class="report-month-value">'+(h*1000).toLocaleString('en-US')+' ج.م</div><div class="report-month-track"><i style="height:'+h+'%"></i></div><b>'+['يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][i]+'</b></div>').join('')+'</div>';});
      await screenPage.locator("#salesDistributionChart").evaluate(el=>{el.innerHTML='<div class="report-donut-layout"><div class="report-donut" style="background:conic-gradient(#12b8b0 0 42%,#087f86 42% 73%,#6bc9c2 73% 100%)"><span><b>146,000 ج.م</b><small>صافي المبيعات</small></span></div><ul class="report-donut-legend"><li><i style="background:#12b8b0"></i><span>مندوب أول</span><b>61,320 ج.م</b></li><li><i style="background:#087f86"></i><span>مندوب ثانٍ</span><b>45,260 ج.م</b></li><li><i style="background:#6bc9c2"></i><span>مندوب ثالث</span><b>39,420 ج.م</b></li></ul></div>';});
    }
    if(testInfo.project.name.includes("mobile")){
      const file=path.replace(".html","").replace(/[^a-z0-9-]/gi,"-");
      await screenPage.screenshot({path:"test-results/reference-mobile-"+file+".png",fullPage:true});
    }
    await screenPage.close();
  }
});
