/* DEVANTO admin productivity layer. Read-only data access; no financial or permission mutations. */
(function(){
 "use strict";
 var page=(location.pathname.split("/").pop()||"admin.html").toLowerCase();
 /* visit-sales is shared with representatives; keep the deferred rep workspace untouched. */
 if(page==="visit-sales.html"||window.__DEVANTO_ENHANCEMENTS__)return;
 window.__DEVANTO_ENHANCEMENTS__=true;
 var SUPABASE_URL="https://zigmswmjgfriacjgafiu.supabase.co",SUPABASE_KEY="sb_publishable_M1xG2A-QbzfplHrLIflfTw_MThChWFC";
 var $=function(s,root){return (root||document).querySelector(s)};
 var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
 var css=[
 ".dv-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-inline-start:auto}",
 ".dv-tools button{min-height:36px!important;padding:7px 10px!important;border-radius:10px!important;font-size:11px!important}",
 ".dv-tool-btn{background:#e3f8f6!important;color:#087f7a!important;border:1px solid #c7eeeb!important}",
 ".dv-tool-panel{position:fixed;z-index:10030;top:82px;inset-inline-start:14px;width:min(420px,calc(100vw - 28px));max-height:min(72dvh,620px);overflow:auto;background:#fff;color:#172326;border:1px solid #dce8e8;border-radius:17px;box-shadow:0 18px 50px #102b2b2b;padding:14px;display:none}",
 ".dv-tool-panel.open{display:block}.dv-tool-panel h3{margin:0 0 10px;font-size:15px}.dv-tool-panel input{width:100%;min-height:44px;padding:10px 12px;border:1px solid #cddfdf;border-radius:11px;font:inherit;font-size:14px}",
 ".dv-tool-results{display:grid;gap:7px;margin-top:10px}.dv-tool-result{display:block;padding:10px;border:1px solid #e1eceb;border-radius:11px;text-decoration:none;color:#172326;background:#f8fbfb}.dv-tool-result b{display:block;font-size:12px}.dv-tool-result small{display:block;color:#687a7d;margin-top:4px;font-size:10px}",
 ".dv-tool-empty{padding:14px;text-align:center;color:#718184;font-size:12px}.dv-notice-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border-bottom:1px solid #edf2f2;font-size:12px}.dv-notice-count{min-width:30px;text-align:center;border-radius:20px;padding:4px 8px;background:#e5f8f7;color:#087f7a;font-weight:900}",
 ".dv-quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.dv-quick-grid a{padding:12px 9px;text-align:center;border-radius:12px;background:#f1f9f8;color:#087f7a;text-decoration:none;font-size:12px;font-weight:800;border:1px solid #d9efed}",
 ".dv-tools-backdrop{position:fixed;z-index:10029;inset:0;background:#102b2b55;display:none}.dv-tools-backdrop.open{display:block}",
 "body.dv-dark-mode{background:#101a1d!important;color:#e4eeee!important;color-scheme:dark}",
 "body.dv-dark-mode main,body.dv-dark-mode .wrap,body.dv-dark-mode .content,body.dv-dark-mode .container,body.dv-dark-mode .panel,body.dv-dark-mode .card,body.dv-dark-mode .module,body.dv-dark-mode .tablebox,body.dv-dark-mode .tablewrap,body.dv-dark-mode .table-wrap,body.dv-dark-mode .fact,body.dv-dark-mode .audit-event,body.dv-dark-mode .dv-tool-panel{background:#18272b!important;color:#e4eeee!important;border-color:#2b4247!important}",
 "body.dv-dark-mode .muted,body.dv-dark-mode .sub,body.dv-dark-mode .who,body.dv-dark-mode .klabel,body.dv-dark-mode .state,body.dv-dark-mode .chart-subtitle,body.dv-dark-mode small{color:#a7bbbd!important}",
 "body.dv-dark-mode input,body.dv-dark-mode select,body.dv-dark-mode textarea{background:#122126!important;color:#e8f3f3!important;border-color:#355057!important}body.dv-dark-mode th{background:#20343a!important;color:#d9e8e8!important}body.dv-dark-mode td{border-color:#2b4247!important}",
 "body.dv-dark-mode .top,body.dv-dark-mode header{background:#0a171b!important;color:#e4eeee!important}body.dv-dark-mode .dv-tool-result{background:#20343a;color:#e4eeee;border-color:#355057}body.dv-dark-mode a{color:#73d5ce}",
 "@media(max-width:700px){.dv-tools{gap:4px}.dv-tools button{padding:7px 8px!important;font-size:10px!important}.dv-tool-panel{top:72px;inset-inline-start:10px;width:calc(100vw - 20px)}}",
 "@media print{.dv-tools,.dv-tool-panel,.dv-tools-backdrop,.dv-admin-mobile-nav,.dv-admin-bottom-nav,.dv-admin-drawer,.dv-admin-backdrop,button,.actions{display:none!important}body{background:#fff!important;color:#000!important}table{min-width:0!important;white-space:normal!important}}",
 ].join("\n");
 var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
 var backdrop=document.createElement("div");backdrop.className="dv-tools-backdrop";document.body.appendChild(backdrop);
 var header=$("header.top,.top");if(!header)return;
 var tools=document.createElement("div");tools.className="dv-tools";tools.setAttribute("aria-label","أدوات DEVANTO السريعة");
 tools.innerHTML='<button type="button" class="dv-tool-btn" data-open="search">⌕ بحث شامل</button><button type="button" class="dv-tool-btn" data-open="notifications">♧ الإشعارات</button><button type="button" class="dv-tool-btn" data-open="quick">＋ اختصارات</button><button type="button" class="dv-tool-btn" data-theme aria-label="تبديل الوضع الليلي">◐</button><button type="button" class="dv-tool-btn" data-export>Excel/CSV</button><button type="button" class="dv-tool-btn" data-print>طباعة/PDF</button>';
 header.appendChild(tools);
 var panel=document.createElement("section");panel.className="dv-tool-panel";panel.setAttribute("aria-live","polite");document.body.appendChild(panel);
 var close=function(){panel.classList.remove("open");backdrop.classList.remove("open")},open=function(){panel.classList.add("open");backdrop.classList.add("open")};
 backdrop.addEventListener("click",close);document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
 var themeKey="devanto-admin-theme";try{if(localStorage.getItem(themeKey)==="dark")document.body.classList.add("dv-dark-mode")}catch(_){}
 $("[data-theme]",tools).addEventListener("click",function(){document.body.classList.toggle("dv-dark-mode");try{localStorage.setItem(themeKey,document.body.classList.contains("dv-dark-mode")?"dark":"light")}catch(_){}});
 var token=function(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&/^sb-.+-auth-token$/.test(k)){var v=JSON.parse(localStorage.getItem(k)||"{}");if(v.access_token)return v.access_token;if(v.currentSession&&v.currentSession.access_token)return v.currentSession.access_token}}}catch(_){}return null};
 var request=async function(path,extra){var t=token();if(!t)throw new Error("انتهت الجلسة أو تعذر الوصول إليها. سجّل الدخول من جديد.");var r=await fetch(SUPABASE_URL+"/rest/v1/"+path,{headers:Object.assign({apikey:SUPABASE_KEY,Authorization:"Bearer "+t},extra||{})});if(!r.ok)throw new Error("تعذر تحميل البيانات ("+r.status+").");return r};
 var api=async function(path){var r=await request(path);return r.json()};
 var safeTerm=function(v){return String(v||"").trim().replace(/[(),.*%_]/g," ").replace(/\s+/g," ").slice(0,70)};
 var search=async function(value){var q=safeTerm(value),host=$("#dvSearchResults");if(!host)return;if(q.length<2){host.innerHTML='<div class="dv-tool-empty">اكتب حرفين على الأقل.</div>';return}host.innerHTML='<div class="dv-tool-empty">جارٍ البحث...</div>';
 var specs=[
  {label:"عميل",path:"customers?select=id,name,customer_code,phone&or="+encodeURIComponent("(name.ilike.*"+q+"*,customer_code.ilike.*"+q+"*,phone.ilike.*"+q+"*)")+"&limit=8",map:function(x){return {title:x.name||"عميل",meta:"عميل · "+(x.customer_code||x.phone||""),url:"./customer.html?id="+encodeURIComponent(x.id)}}},
  {label:"فاتورة",path:"invoices?select=id,invoice_number,total,created_at&invoice_number=ilike.*"+encodeURIComponent(q)+"*&limit=8",map:function(x){return {title:"فاتورة "+(x.invoice_number||""),meta:"فاتورة · "+Number(x.total||0).toLocaleString("en-US")+" ج.م",url:"./sales.html"}}},
  {label:"موديل",path:"product_models?select=id,model_name,model_code&or="+encodeURIComponent("(model_name.ilike.*"+q+"*,model_code.ilike.*"+q+"*)")+"&limit=8",map:function(x){return {title:x.model_name||x.model_code||"موديل",meta:"موديل · "+(x.model_code||""),url:"./models.html"}}}
 ];
 var settled=await Promise.all(specs.map(async function(s){try{return {rows:(await api(s.path)).map(s.map),error:null}}catch(e){return {rows:[],error:s.label+": "+e.message}}}));
 var rows=settled.flatMap(function(x){return x.rows}),errors=settled.filter(function(x){return x.error}).map(function(x){return x.error});
 host.innerHTML=(rows.length?rows.map(function(x){return '<a class="dv-tool-result" href="'+x.url+'"><b>'+esc(x.title)+'</b><small>'+esc(x.meta)+'</small></a>'}).join(""):'<div class="dv-tool-empty">لا توجد نتائج مطابقة في المصادر المتاحة.</div>')+(errors.length?'<div class="dv-tool-empty">تعذر البحث في: '+esc(errors.join(" · "))+'</div>':"");
 };
 var showSearch=function(){panel.innerHTML='<h3>البحث الشامل في DEVANTO</h3><input id="dvGlobalSearch" type="search" placeholder="اسم عميل أو رقم فاتورة أو موديل..." autocomplete="off"><div class="dv-tool-results" id="dvSearchResults"><div class="dv-tool-empty">اكتب كلمة للبحث في السجلات المتاحة لحسابك.</div></div>';open();var input=$("#dvGlobalSearch");input.focus();var timer;input.addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(function(){search(input.value)},260)})};
 var countExact=async function(table,filter){var r=await request(table+"?select=id&"+filter+"&limit=1",{Prefer:"count=exact",Range:"0-0"});var range=r.headers.get("content-range")||"";var total=range.split("/").pop();if(total==="*"||!/^\d+$/.test(total))throw new Error("تعذر تحديد العدد بدقة");return Number(total)};
 var showNotifications=async function(){panel.innerHTML='<h3>مركز الإشعارات</h3><div class="dv-tool-empty">جارٍ تحميل التنبيهات...</div>';open();var specs=[
  ["collections","تحصيلات تحتاج مراجعة","status=eq.pending"],
  ["sales_discount_requests","طلبات خصم معلقة","status=eq.pending"],
  ["customer_debt_deferral_requests","طلبات تأجيل مديونية","status=eq.pending"],
  ["loading_requests","طلبات تحميل قيد التنفيذ","status=in.(submitted,preparing,ready)"]
 ];var results=await Promise.all(specs.map(async function(s){try{return {label:s[1],count:await countExact(s[0],s[2]),error:null}}catch(e){return {label:s[1],count:null,error:e.message}}}));
 panel.innerHTML='<h3>مركز الإشعارات</h3>'+results.map(function(x){return '<div class="dv-notice-row"><span>'+esc(x.label)+(x.error?' <small>('+esc(x.error)+')</small>':"")+'</span><span class="dv-notice-count">'+(x.count===null?"—":x.count)+'</span></div>'}).join("")+'<div class="dv-tool-empty">مؤشرات قراءة فقط؛ الأعداد دقيقة من استجابة Supabase ولا تغيّر أي حالة.</div><div class="dv-quick-grid"><a href="./sales.html">المبيعات والتحصيل</a><a href="./pricing-admin.html">الأسعار والخصومات</a><a href="./warehouse-admin.html">المخزون والتحميل</a></div>'};
 var showQuick=function(){panel.innerHTML='<h3>اختصارات العمليات اليومية</h3><div class="dv-quick-grid"><a href="./customer-create.html">＋ إضافة عميل</a><a href="./sales.html">▣ إدارة الفواتير</a><a href="./sales.html">↗ متابعة المبيعات</a><a href="./pricing-admin.html">٪ طلبات الخصم</a><a href="./warehouse-admin.html">▦ المخزون والتحميل</a><a href="./returns.html">↩ المرتجعات</a><a href="./commissions.html">♧ العمولات والتقارير</a><a href="./audit.html">◷ سجل النشاط</a></div>';open()};
 var csvCell=function(v){var s=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 function downloadTable(table,index){var clone=table.cloneNode(true);clone.querySelectorAll("button,input,select,textarea").forEach(function(control){control.remove()});var rows=Array.from(clone.querySelectorAll("tr")).map(function(tr){return Array.from(tr.querySelectorAll("th,td")).map(function(cell){return csvCell(cell.innerText.trim())}).join(",")}).join("\r\n");var blob=new Blob(["\ufeff",rows],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="DEVANTO-report-"+(index+1)+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},1000)}
 function exportTables(){var tables=Array.from(document.querySelectorAll("main table")).filter(function(t){return t.offsetParent!==null});if(!tables.length){panel.innerHTML='<h3>تصدير Excel</h3><div class="dv-tool-empty">لا يوجد جدول ظاهر قابل للتصدير في الصفحة الحالية.</div>';open();return}if(tables.length===1){downloadTable(tables[0],0);return}panel.innerHTML='<h3>اختار الجدول للتصدير</h3>'+tables.map(function(t,i){var caption=t.closest("section")?.querySelector("h1,h2,h3")?.textContent||"جدول "+(i+1);return '<button type="button" class="dv-tool-result" data-table-index="'+i+'">'+esc(caption)+'</button>'}).join("");panel.querySelectorAll("[data-table-index]").forEach(function(b){b.addEventListener("click",function(){downloadTable(tables[Number(b.dataset.tableIndex)],Number(b.dataset.tableIndex));close()})});open()}
 tools.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.open==="search")showSearch();if(b.dataset.open==="notifications")showNotifications();if(b.dataset.open==="quick")showQuick();if(b.hasAttribute("data-export"))exportTables();if(b.hasAttribute("data-print"))window.print()});
})();