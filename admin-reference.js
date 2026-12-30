/* DEVANTO admin shared navigation shell. No business or Supabase logic is changed. */
(function(){
 if(window.__DEVANTO_ADMIN_SHELL__)return;window.__DEVANTO_ADMIN_SHELL__=true;
 var path=(location.pathname.split("/").pop()||"admin.html").toLowerCase();
 var links=[
  ["⌂","الرئيسية","./admin.html",["admin.html"]],
  ["♙","العملاء","./customers-list.html",["customers-list.html","customers-admin.html","customer.html","customer-create.html"]],
  ["▤","المبيعات والفواتير","./sales.html",["sales.html","sales-orders.html","visit-sales.html","admin-visits.html"]],
  ["▥","التقارير والعمولات","./commissions.html",["commissions.html"]],
  ["▦","المخازن والتوزيع","./warehouse-admin.html",["warehouse-admin.html"]],
  ["↩","المرتجعات","./returns.html",["returns.html"]],
  ["⚙","المستخدمون والصلاحيات","./users.html",["users.html"]]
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
  drawer.querySelectorAll("a").forEach(function(a){var target=(a.getAttribute("href")||"").split("/").pop().split("#")[0];if(target===path)a.setAttribute("aria-current","page")});
 }
 function show(){drawer.classList.add("open");if(backdrop)backdrop.classList.add("show");toggle.setAttribute("aria-expanded","true")}
 function hide(){drawer.classList.remove("open");if(backdrop)backdrop.classList.remove("show");toggle.setAttribute("aria-expanded","false")}
 if(!hasExistingDrawer)toggle.addEventListener("click",function(){drawer.classList.contains("open")?hide():show()});
 drawer.querySelectorAll("a").forEach(function(a){a.addEventListener("click",hide)});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")hide()});
 var old=document.querySelector(".dv-admin-mobile-nav,.admin-mobile-nav");if(old)old.style.display="none";
})();
