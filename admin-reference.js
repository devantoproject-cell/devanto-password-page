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
  ["⚙","10. إدارة النظام والصلاحيات","./users.html",["users.html","audit.html"]]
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
 if(!toggle){
  toggle=document.createElement("button");toggle.type="button";toggle.className="dv-admin-menu-toggle";toggle.setAttribute("aria-label","فتح القائمة الجانبية");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";header.insertBefore(toggle,header.firstChild);
 }
 var drawer=document.getElementById("adminDrawer");
 var hasExistingDrawer=!!drawer;
 var backdrop=document.getElementById("drawerBackdrop");
 if(!drawer){
  backdrop=document.createElement("div");backdrop.className="dv-admin-backdrop";backdrop.id="dvAdminBackdrop";
  drawer=document.createElement("aside");drawer.className="dv-admin-drawer";drawer.id="dvAdminDrawer";drawer.setAttribute("aria-label","القائمة الجانبية للأدمن");
  var head=document.createElement("div");head.className="drawer-head";
  var title=document.createElement("b");title.textContent="قائمة DEVANTO";
  var close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","إغلاق القائمة");
  head.append(title,close);drawer.appendChild(head);
  links.forEach(function(item){var a=document.createElement("a");a.href=item[2];a.textContent=item[1];if(item[3].indexOf(path)>=0)a.setAttribute("aria-current","page");drawer.appendChild(a)});
  document.body.append(backdrop,drawer);
  close.addEventListener("click",hide);backdrop.addEventListener("click",hide);
 }else{
  backdrop=backdrop||document.getElementById("drawerBackdrop");
  drawer.querySelectorAll("a").forEach(function(a){a.remove()});
  links.forEach(function(item){
   var a=document.createElement("a");a.href=item[2];a.textContent=item[1];
   if(item[3].indexOf(path)>=0)a.setAttribute("aria-current","page");
   drawer.appendChild(a);
  });
 }
 function show(){drawer.classList.add("open");if(backdrop)backdrop.classList.add("show");toggle.setAttribute("aria-expanded","true")}
 function hide(){drawer.classList.remove("open");if(backdrop)backdrop.classList.remove("show");toggle.setAttribute("aria-expanded","false")}
 if(!hasExistingDrawer)toggle.addEventListener("click",function(){drawer.classList.contains("open")?hide():show()});
 drawer.querySelectorAll("a").forEach(function(a){a.addEventListener("click",hide)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()});
 /* Ensure exactly one bottom-nav destination is active on every admin route. */
 var mobileNav=document.querySelector(".dv-admin-mobile-nav");
 if(mobileNav){
  var routeGroups={
   "admin.html":"home",
   "customers-admin.html":"customers","customers-list.html":"customers","customer.html":"customers","customer-create.html":"customers","admin-visits.html":"customers","visit-sales.html":"sales",
   "sales.html":"sales","sales-orders.html":"sales",
   "warehouse-admin.html":"warehouse","returns.html":"warehouse"
  };
  var group=routeGroups[path]||"sections";
  var hrefs={home:"./admin.html",customers:"./customers-admin.html",sales:"./sales.html",warehouse:"./warehouse-admin.html",sections:"./admin.html#admin-sections"};
  mobileNav.querySelectorAll("a").forEach(function(a){
   a.classList.remove("active");
   if(a.getAttribute("href")===hrefs[group])a.classList.add("active");
  });
 }
 var old=document.querySelector(".admin-mobile-nav");if(old)old.style.display="none";
  /* Load the optional admin productivity layer after the shared navigation shell. */
  if(!document.querySelector('script[data-devanto-enhancements]')){var featureScript=document.createElement('script');featureScript.src='./admin-enhancements.js?v=2026-12-31';featureScript.async=false;featureScript.dataset.devantoEnhancements='true';document.body.appendChild(featureScript);}
})();
