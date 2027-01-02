/* DEVANTO admin shared navigation shell. No business or Supabase logic is changed. */
(function(){
 if(window.__DEVANTO_ADMIN_SHELL__)return;window.__DEVANTO_ADMIN_SHELL__=true;
 var path=(location.pathname.split("/").pop()||"admin.html").toLowerCase();
 var links=[
  ["⌂","1. مركز المعلومات والمتابعة","./admin.html",["admin.html"]],
  ["♙","2. إدارة العملاء والحسابات","./customers-admin.html",["customers-admin.html","customers-list.html","customer.html","customer-create.html","admin-visits.html","visit-sales.html"]],
  ["▣","3. إدارة الموديلات","./models.html",["models.html","model-list.html","model-add.html","model-edit.html","model-details.html"]],
  ["▤","4. إدارة الكتالوج","./catalog-admin.html",["catalog-admin.html","catalog-links.html","catalog-interest-requests.html"]],
  ["٪","5. الأسعار والخصومات","./pricing-admin.html",["pricing-admin.html"]],
  ["▧","6. إدارة المبيعات","./sales.html",["sales.html","sales-orders.html"]],
  ["♧","7. إدارة العمولات","./commissions.html",["commissions.html"]],
  ["▦","8. إدارة المخزون والتوزيع","./warehouse-admin.html",["warehouse-admin.html"]],
  ["↩","9. المرتجعات والتسويات","./returns.html",["returns.html"]],
  ["⚙","10. إدارة النظام والصلاحيات","./users.html",["users.html","audit.html"]],
  ["⚙","الإعدادات العامة","./admin-settings.html",["admin-settings.html"]]
 ];
 var nav=document.querySelector(".dv-admin-bottom-nav");
 if(!nav){
  nav=document.createElement("nav");nav.className="dv-admin-bottom-nav";nav.setAttribute("aria-label","التنقل السريع للأدمن");
  [["⌂","الرئيسية","./admin.html",["admin.html"]],["♙","العملاء","./customers-list.html",["customers-list.html","customers-admin.html","customer.html","customer-create.html"]],["▤","التقارير","./commissions.html#salesReport",["commissions.html"]],["☰","المزيد","#menu",[]]].forEach(function(item){
   var a=document.createElement("a");a.href=item[2];var icon=document.createElement("strong");icon.textContent=item[0];a.append(icon,document.createTextNode(item[1]));
   if(item[3].indexOf(path)>=0)a.classList.add("active");
   if(item[2]==="#menu"){a.addEventListener("click",function(e){e.preventDefault();show()})}
   nav.appendChild(a);
  });
  document.body.appendChild(nav);
 }
 var header=document.querySelector("header.top,.top");
 if(!header){header=document.createElement("div");header.className="dv-admin-shell-anchor";document.body.insertBefore(header,document.body.firstChild);}
 var toggle=document.getElementById("menuToggle");
 if(!toggle){toggle=document.createElement("button");toggle.type="button";toggle.className="dv-admin-menu-toggle";toggle.setAttribute("aria-label","فتح القائمة الجانبية");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";header.insertBefore(toggle,header.firstChild);}
 var drawer=document.getElementById("adminDrawer"),hasExistingDrawer=!!drawer,backdrop=document.getElementById("drawerBackdrop");
 if(!drawer){
  backdrop=document.createElement("div");backdrop.className="dv-admin-backdrop";backdrop.id="dvAdminBackdrop";
  drawer=document.createElement("aside");drawer.className="dv-admin-drawer";drawer.id="dvAdminDrawer";drawer.setAttribute("aria-label","القائمة الجانبية للأدمن");
  var head=document.createElement("div");head.className="drawer-head";var title=document.createElement("b");title.textContent="قائمة DEVANTO";
  var close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","إغلاق القائمة");head.append(title,close);drawer.appendChild(head);
  links.forEach(function(item){var a=document.createElement("a");a.href=item[2];a.textContent=item[1];if(item[3].indexOf(path)>=0)a.setAttribute("aria-current","page");drawer.appendChild(a)});
  if(path!=="visit-sales.html"){
   var toolsSection=document.createElement("section");toolsSection.className="drawer-tools-section";
   var toolsTitle=document.createElement("div");toolsTitle.className="drawer-tools-title";toolsTitle.textContent="أدوات الإدارة";
   var refresh=document.createElement("button");refresh.type="button";refresh.className="drawer-action refresh-action";refresh.setAttribute("data-dv-refresh","");refresh.textContent="↻ تحديث البيانات";
   var utility=document.createElement("div");utility.id="adminUtilityTools";utility.setAttribute("aria-label","الأدوات الإضافية");
   var logout=document.createElement("button");logout.type="button";logout.className="drawer-action logout-action";logout.setAttribute("data-dv-logout","");logout.textContent="⇥ خروج";
   toolsSection.append(toolsTitle,refresh,utility,logout);drawer.appendChild(toolsSection);
  }
  document.body.append(backdrop,drawer);close.addEventListener("click",hide);backdrop.addEventListener("click",hide);
 }else{
  backdrop=backdrop||document.getElementById("drawerBackdrop");drawer.querySelectorAll("a").forEach(function(a){a.remove()});
  links.forEach(function(item){var a=document.createElement("a");a.href=item[2];a.textContent=item[1];if(item[3].indexOf(path)>=0)a.setAttribute("aria-current","page");var utility=drawer.querySelector(".drawer-tools-section");if(utility)drawer.insertBefore(a,utility);else drawer.appendChild(a)});
 }
 function show(){drawer.classList.add("open");if(backdrop)backdrop.classList.add("show");toggle.setAttribute("aria-expanded","true")}
 function hide(){drawer.classList.remove("open");if(backdrop)backdrop.classList.remove("show");toggle.setAttribute("aria-expanded","false")}
 if(!hasExistingDrawer)toggle.addEventListener("click",function(){drawer.classList.contains("open")?hide():show()});
 drawer.querySelectorAll("a").forEach(function(a){a.addEventListener("click",hide)});
 var drawerRefresh=drawer.querySelector("[data-dv-refresh]");
 if(drawerRefresh)drawerRefresh.addEventListener("click",function(){location.reload()});
 var drawerLogout=drawer.querySelector("[data-dv-logout]");
 if(drawerLogout)drawerLogout.addEventListener("click",async function(){drawerLogout.disabled=true;drawerLogout.textContent="جارٍ الخروج...";try{if(window.supabase&&window.supabase.createClient){var authClient=window.supabase.createClient("https://zigmswmjgfriacjgafiu.supabase.co","sb_publishable_M1xG2A-QbzfplHrLIflfTw_MThChWFC");await authClient.auth.signOut()}}catch(_){}location.href="./app.html"});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()});
 var mobileNav=document.querySelector(".dv-admin-mobile-nav");
 if(mobileNav){
  var routeGroups={"admin.html":"home","customers-admin.html":"customers","customers-list.html":"customers","customer.html":"customers","customer-create.html":"customers","admin-visits.html":"customers","visit-sales.html":"sales","sales.html":"sales","sales-orders.html":"sales","warehouse-admin.html":"warehouse","returns.html":"warehouse"};
  var group=routeGroups[path]||"sections",hrefs={home:"./admin.html",customers:"./customers-admin.html",sales:"./sales.html",warehouse:"./warehouse-admin.html",sections:"./admin.html#admin-sections"};
  mobileNav.querySelectorAll("a").forEach(function(a){a.classList.remove("active");if(a.getAttribute("href")===hrefs[group])a.classList.add("active")});
 }
 var old=document.querySelector(".admin-mobile-nav");if(old)old.style.display="none";
 /* The representative sales visit page is shared; productivity tools are admin-only. */
 if(path!=="visit-sales.html"&&!document.querySelector("script[data-devanto-enhancements]")){
  var featureScript=document.createElement("script");featureScript.src="./admin-enhancements.js?v=2026-12-31-final-fix-1";featureScript.async=false;featureScript.dataset.devantoEnhancements="true";document.body.appendChild(featureScript);
 }
 /* Load the saved Arabic/English preference across every admin section. */
 if(!document.querySelector("script[data-devanto-i18n]")){
  var localeScript=document.createElement("script");localeScript.src="./admin-i18n.js?v=2027-01-01-settings";localeScript.async=false;localeScript.dataset.devantoI18n="true";document.head.appendChild(localeScript);
 }
 /* Final UI-only normalization: English numerals and private header identity. */
 (function(){
  var digitMap={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9","۰":"0","۱":"1","۲":"2","۳":"3","۴":"4","۵":"5","۶":"6","۷":"7","۸":"8","۹":"9"};
  var digits=/[٠-٩۰-۹]/g,email=/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig;
  function normalize(node){
   if(!node||node.nodeType!==3)return;
   var value=node.nodeValue||"",next=value.replace(digits,function(ch){return digitMap[ch]||ch;});
   var parent=node.parentElement,headerIdentity=parent&&parent.closest(".who,.sub,#identity");
   if(headerIdentity)next=next.replace(email,"").replace(/\s*[·•|–—-]\s*$/,"").replace(/\s{2,}/g," ").trim();
   if(next!==value)node.nodeValue=next;
  }
  function scan(root){
   if(!root)return;
   if(root.nodeType===3){normalize(root);return;}
   var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node;
   while((node=walker.nextNode())){var p=node.parentElement;if(p&&!p.closest("script,style,textarea,input,select,option"))normalize(node);}
  }
  scan(document.body);
  if(window.MutationObserver&&document.body){
   var observer=new MutationObserver(function(records){
    records.forEach(function(record){
     if(record.type==="characterData")normalize(record.target);
     else record.addedNodes.forEach(function(node){scan(node);});
    });
   });
   observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  document.querySelectorAll("#colors input[name='color'],#colors #otherToggle").forEach(function(input){
   var label=input.closest("label.choice");if(label)label.classList.add("dv-color-choice");
  });
 })();

})();