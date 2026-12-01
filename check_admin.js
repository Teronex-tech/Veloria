
(function () {
  'use strict';

  var K={products:'veloria_products',categories:'veloria_categories',offers:'veloria_offers',orders:'veloria_orders'};
  var CATALOG_VERSION='v12-sheet-only';
  var USERS=[{u:'dev',p:'511970'},{u:'admin',p:'veloria2026'}];
  var SESSION='veloria_admin_session';

  var DEFAULT_CATEGORIES=[
    {id:'women',title:{ar:'بيزيكس',en:'Blazer'},desc:{ar:'قطع يومية أنيقة بلمسة حريرية.',en:'Elegant everyday pieces with a silky touch.'},image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=80'},
    {id:'out',title:{ar:'كلوزس',en:'Clothes'},desc:{ar:'فساتين وقطع للخروج والمناسبات.',en:'Dresses and pieces for every occasion.'},image:'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=900&q=80'},
    {id:'home',title:{ar:'ملابس منزلية',en:'Homewear'},desc:{ar:'راحة فاخرة داخل بيتك.',en:'Luxurious comfort inside your home.'},image:'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900&q=80'}
  ];
  var DEFAULT_PRODUCTS=[];

  var DEFAULT_OFFERS={enabled:false,discount:0,bogo:false};

  var products=[],categories=[],offers={},orders=[];
  var editingProduct=null,editingCategory=null,currentPanel='dashboard',editingImages=[];

  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var clone=function(o){return JSON.parse(JSON.stringify(o));};
  var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];});};
  var ar=function(v){return (v&&typeof v==='object')?(v.ar||''):(v||'');};
  var en=function(v){return (v&&typeof v==='object')?(v.en||''):(v||'');};
  var money=function(n){return (Number(n)||0)+' ج.م';};

  function read(key,fallback){try{var raw=localStorage.getItem(key);if(raw)return JSON.parse(raw);}catch(e){}try{localStorage.setItem(key,JSON.stringify(fallback));}catch(e){}return clone(fallback);}
  function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}

  // IndexedDB holds the full catalog (including uploaded images) — no 5MB limit
  var DB_NAME='veloria_db';
  function idbOpen(cb){
    try{
      var req=indexedDB.open(DB_NAME,1);
      req.onupgradeneeded=function(){var db=req.result;if(!db.objectStoreNames.contains('kv'))db.createObjectStore('kv');};
      req.onsuccess=function(){cb(req.result);};
      req.onerror=function(){cb(null);};
    }catch(e){cb(null);}
  }
  function idbSet(key,val,cb){
    idbOpen(function(db){
      if(!db){if(cb)cb(false);return;}
      try{
        var tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(val,key);
        tx.oncomplete=function(){db.close();if(cb)cb(true);};
        tx.onerror=function(){db.close();if(cb)cb(false);};
      }catch(e){db.close();if(cb)cb(false);}
    });
  }
  function idbGet(key,cb){
    idbOpen(function(db){
      if(!db){cb(null);return;}
      try{
        var tx=db.transaction('kv','readonly');var r=tx.objectStore('kv').get(key);
        r.onsuccess=function(){cb(r.result||null);};
        r.onerror=function(){cb(null);};
        tx.oncomplete=function(){db.close();};
      }catch(e){db.close();cb(null);}
    });
  }
  function saveProducts(list){
    try{
      var light=list.map(function(p){return {id:p.id,name:p.name,cat:p.cat,price:p.price,discount:p.discount,badge:p.badge,image:(typeof p.image==='string'&&p.image.indexOf('data:')===0)?'':p.image};});
      localStorage.setItem(K.products,JSON.stringify(light));
      localStorage.setItem('veloria_products_rev',String(Date.now()));
    }catch(e){}
    idbSet('products',list);
    sendProductsToSheet(list);
  }
  function saveOrders(list){
    try{
      var light=list.map(function(o){
        var c=Object.assign({},o);
        if(c.payment)c.payment=Object.assign({},c.payment,{proof:''});
        return c;
      });
      localStorage.setItem(K.orders,JSON.stringify(light));
    }catch(e){}
    idbSet('orders',list);
  }

  // Google Sheets / Drive sync (Apps Script Web App)
  var SHEET_URL='https://script.google.com/macros/s/AKfycbx0UXXllWhuV_KB3aeNznhZZfl3OIkQnLZszhU1iWenNomGD8ppS3XpWoX4F17XpuEBZg/exec';
  function sendOrderToSheet(order){
    if(!order||!SHEET_URL)return false;
    try{
      fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(order)});
      return true;
    }catch(e){return false;}
  }
  function syncAllOrders(){
    if(!orders.length){showToast('لا توجد طلبات');return;}
    orders.forEach(function(o){sendOrderToSheet(o);});
    showToast('تم إرسال الطلبات للشيت ✦');
  }
  function sendProductsToSheet(list){
    if(!SHEET_URL)return false;
    try{
      var extras=list.filter(function(p){return !DEFAULT_PRODUCTS.some(function(d){return d.id===p.id;});});
      fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'saveProducts',products:extras,replace:true})});
      return true;
    }catch(e){return false;}
  }
  function syncProductsToSheet(){
    sendProductsToSheet(products);
    showToast('تم رفع المنتجات للشيت ✦');
  }
  function loadProductsFromSheet(){
    try{
      window.veloriaOnProducts=function(list){
        if(!Array.isArray(list)||(!list.length&&!DEFAULT_PRODUCTS.length))return;
        var map={};products.forEach(function(p){map[p.id]=p;});
        list.forEach(function(p){map[p.id]=p;});
        var extras=list.filter(function(p){return !DEFAULT_PRODUCTS.some(function(d){return d.id===p.id;});});
        products=DEFAULT_PRODUCTS.map(function(p){return map[p.id]||p;}).concat(extras);
        saveProducts(products);renderProducts();renderStats();
      };
      var s=document.createElement('script');
      s.src=SHEET_URL+'?callback=veloriaOnProducts&_='+Date.now();
      document.head.appendChild(s);
    }catch(e){}
  }
  function hydrateProducts(list){
    if(!Array.isArray(list))return clone(DEFAULT_PRODUCTS);
    return list.map(function(p){
      var out=Object.assign({},p),base=DEFAULT_PRODUCTS.find(function(x){return x.id===p.id;});
      if(base){if(!out.image)out.image=base.image;if(!out.images&&base.images)out.images=base.images;if(!out.thumbs&&base.thumbs)out.thumbs=base.thumbs;}
      return out;
    });
  }
  function loadAll(){
    categories=read(K.categories,DEFAULT_CATEGORIES);
    offers=read(K.offers,DEFAULT_OFFERS);
    orders=read(K.orders,[]);
    var ver=null;try{ver=localStorage.getItem('veloria_catalog_version');}catch(e){}
    if(ver!==CATALOG_VERSION){
      try{localStorage.setItem('veloria_catalog_version',CATALOG_VERSION);}catch(e){}
      categories=clone(DEFAULT_CATEGORIES);
      try{localStorage.setItem(K.categories,JSON.stringify(categories));}catch(e){}
      products=clone(DEFAULT_PRODUCTS);
      saveProducts(products);
    }else{
      var stored=null;try{stored=JSON.parse(localStorage.getItem(K.products)||'null');}catch(e){}
      products=hydrateProducts(stored&&stored.length?stored:clone(DEFAULT_PRODUCTS));
    }
    if(!Array.isArray(products))products=clone(DEFAULT_PRODUCTS);
  }

  function showToast(text){var e=$('#toast');e.textContent=text;e.classList.add('is-visible');clearTimeout(showToast._t);showToast._t=setTimeout(function(){e.classList.remove('is-visible');},2600);}
  function openModal(id){$('#'+id).classList.add('is-open');$('#'+id).setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
  function closeModal(id){$('#'+id).classList.remove('is-open');$('#'+id).setAttribute('aria-hidden','true');document.body.style.overflow='';}
  function setToggle(el,on){el.classList.toggle('is-on',!!on);el.setAttribute('aria-checked',String(!!on));}

  function catName(id){var c=categories.find(function(x){return x.id===id;});return c?ar(c.title):'—';}

  function renderStats(){
    var total=orders.reduce(function(s,o){return s+(Number(o.total)||0);},0);
    $('#statGrid').innerHTML=[
      ['◈',orders.length,'طلب وارد'],
      ['✦',products.length,'منتج معروض'],
      ['▦',categories.length,'كاتيجوري'],
      ['%',money(total),'إجمالي المبيعات']
    ].map(function(x){return '<div class="stat-card"><b>'+x[1]+'</b><span>'+x[2]+'</span></div>';}).join('');
  }

  function orderRows(list){
    if(!list.length)return '<div class="empty-row">لا توجد طلبات بعد.</div>';
    return '<table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>الجوال</th><th>المحافظة</th><th>عدد القطع</th><th>الإجمالي</th><th>الشحن</th><th>الدفع</th><th>التاريخ</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>'+list.map(function(o){
      var st=o.status||'new';var label=({new:'جديد',processing:'قيد المعالجة',done:'مكتمل'})[st]||st;
      var qty=(o.items||[]).reduce(function(s,i){return s+(Number(i.qty)||0);},0);
      var d=new Date(o.date);var date=isNaN(d.getTime())?String(o.date||''):(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));
      var pay=o.payment?(o.payment.method==='instapay'?'إنستا باي':('كاش'+(o.payment.proof?' 📎':''))):'—';
      return '<tr><td>'+esc(o.id)+'</td><td>'+esc(o.customer&&o.customer.name)+'</td><td dir="ltr">'+esc(o.customer&&o.customer.phone)+'</td><td>'+esc(o.governorate||'—')+'</td><td>'+qty+'</td><td style="color:var(--gold)">'+money(o.total)+'</td><td>'+money(o.shipping||0)+'</td><td>'+esc(pay)+'</td><td>'+esc(date)+'</td><td><span class="badge-mini status-'+esc(st)+'">'+esc(label)+'</span></td><td><div class="row-actions"><button type="button" class="btn-mini" data-order-view="'+esc(o.id)+'">تفاصيل</button><select data-order-status="'+esc(o.id)+'" style="padding:5px;background:#080807;border:1px solid var(--line);color:var(--cream);font-size:11px;border-radius:2px"><option value="new"'+(st==='new'?' selected':'')+'>جديد</option><option value="processing"'+(st==='processing'?' selected':'')+'>معالجة</option><option value="done"'+(st==='done'?' selected':'')+'>مكتمل</option></select><button type="button" class="btn-mini danger" data-order-delete="'+esc(o.id)+'">حذف</button></div></td></tr>';
    }).join('')+'</tbody></table>';
  }

  function renderOrders(){
    $('#ordersTable').innerHTML=orderRows(orders);
    $('#recentOrders').innerHTML=orderRows(orders.slice(0,5));
  }

  function renderPayments(){
    var list=orders.filter(function(o){return o&&o.payment;});
    var paid=list.reduce(function(s,o){return s+(Number(o.shipping)||0);},0);
    var insta=list.filter(function(o){return o.payment.method==='instapay';}).length;
    var cash=list.filter(function(o){return o.payment.method==='cash';}).length;
    $('#paymentStats').innerHTML=[
      [list.length,'عملية دفع'],
      [money(paid),'إجمالي الشحن'],
      [insta,'إنستا باي'],
      [cash,'محفظة كاش']
    ].map(function(x){return '<div class="stat-card"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('');
    if(!list.length){$('#paymentsTable').innerHTML='<div class="empty-row">لا توجد عمليات دفع بعد.</div>';return;}
    $('#paymentsTable').innerHTML='<table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>الجوال</th><th>المحافظة</th><th>المبلغ</th><th>الطريقة</th><th>الإيصال</th><th>الحالة</th><th>التاريخ</th><th>إجراءات</th></tr></thead><tbody>'+list.map(function(o){
      var pm=o.payment||{};
      var method=pm.method==='instapay'?'إنستا باي':'محفظة كاش';
      var st=pm.status||'pending';
      var label=({pending:'بانتظار التأكيد',confirmed:'مؤكدة',rejected:'مرفوضة'})[st]||st;
      var d=new Date(o.date);var date=isNaN(d.getTime())?String(o.date||''):(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));
      var proof=pm.proof?'<img class="pay-thumb" src="'+pm.proof+'" alt="إيصال" data-pay-view="'+esc(o.id)+'" />':'—';
      return '<tr><td>'+esc(o.id)+'</td><td>'+esc(o.customer&&o.customer.name)+'</td><td dir="ltr">'+esc(o.customer&&o.customer.phone)+'</td><td>'+esc(o.governorate||'—')+'</td><td style="color:var(--gold)">'+money(o.shipping||0)+'</td><td><span class="badge-mini">'+esc(method)+'</span></td><td>'+proof+'</td><td><span class="pay-status pay-status--'+esc(st)+'">'+esc(label)+'</span></td><td>'+esc(date)+'</td><td><div class="row-actions"><button type="button" class="btn-mini" data-order-view="'+esc(o.id)+'">الطلب</button><select data-pay-status="'+esc(o.id)+'" style="padding:5px;background:#080807;border:1px solid var(--line);color:var(--cream);font-size:11px;border-radius:2px"><option value="pending"'+(st==='pending'?' selected':'')+'>بانتظار التأكيد</option><option value="confirmed"'+(st==='confirmed'?' selected':'')+'>مؤكدة</option><option value="rejected"'+(st==='rejected'?' selected':'')+'>مرفوضة</option></select></div></td></tr>';
    }).join('')+'</tbody></table>';
  }

  function renderProducts(){
    if(!products.length){$('#productsTable').innerHTML='<div class="empty-row">لا توجد منتجات. اضف منتج جديد.</div>';return;}
    $('#productsTable').innerHTML='<table><thead><tr><th>الصورة</th><th>الاسم (عربي)</th><th>الاسم (EN)</th><th>الكاتيجوري</th><th>السعر</th><th>الخصم</th><th>البادج</th><th>إجراءات</th></tr></thead><tbody>'+products.map(function(p){
      return '<tr><td><div style="display:flex;align-items:center;gap:6px"><img class="thumb" src="'+esc(p.image)+'" alt="" onerror="this.style.opacity=.2" /><span class="badge-mini">'+((p.images&&p.images.length)||1)+' صور</span></div></td><td>'+esc(ar(p.name))+'</td><td>'+esc(en(p.name))+'</td><td><span class="badge-mini">'+esc(catName(p.cat))+'</span></td><td style="color:var(--gold)">'+money(p.price)+'</td><td>'+(Number(p.discount)>0?'<span class="badge-mini">'+p.discount+'%</span>':'—')+'</td><td>'+(p.badge?'<span class="badge-mini">'+esc(ar(p.badge))+'</span>':'—')+'</td><td><div class="row-actions"><button type="button" class="btn-mini" data-product-edit="'+p.id+'">تعديل</button><button type="button" class="btn-mini danger" data-product-delete="'+p.id+'">حذف</button></div></td></tr>';
    }).join('')+'</tbody></table>';
  }

  function renderCategories(){
    if(!categories.length){$('#categoriesTable').innerHTML='<div class="empty-row">لا توجد كاتيجوريات.</div>';return;}
    $('#categoriesTable').innerHTML='<table><thead><tr><th>الصورة</th><th>الاسم (عربي)</th><th>الاسم (EN)</th><th>الوصف</th><th>إجراءات</th></tr></thead><tbody>'+categories.map(function(c){
      return '<tr><td><img class="thumb" src="'+esc(c.image)+'" alt="" onerror="this.style.opacity=.2" /></td><td>'+esc(ar(c.title))+'</td><td>'+esc(en(c.title))+'</td><td style="max-width:260px;color:var(--muted)">'+esc(ar(c.desc))+'</td><td><div class="row-actions"><button type="button" class="btn-mini" data-category-edit="'+esc(c.id)+'">تعديل</button><button type="button" class="btn-mini danger" data-category-delete="'+esc(c.id)+'">حذف</button></div></td></tr>';
    }).join('')+'</tbody></table>';
  }

  function renderOffers(){
    setToggle($('#offerEnabled'),offers.enabled);
    setToggle($('#offerBogo'),offers.bogo);
    $('#offerDiscount').value=String(Number(offers.discount)||0);
    var parts=[];
    if(offers.enabled){
      if(Number(offers.discount)>0)parts.push('خصم '+offers.discount+'% على كل المنتجات');
      if(offers.bogo)parts.push('اشترِ 2 والثالثة هدية');
    }
    $('#offerPreview').textContent=parts.length?('المتجر يعرض حالياً: '+parts.join(' + ')):'العروض متوقفة حالياً — المتجر يعرض الأسعار العادية.';
  }

  function renderAll(){renderStats();renderOrders();renderPayments();renderProducts();renderCategories();renderOffers();fillCatSelect();}

  function fillCatSelect(){
    $('#pCat').innerHTML=categories.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(ar(c.title))+'</option>';}).join('');
  }

  function showPanel(name){
    currentPanel=name;
    $$('.side-link').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-panel')===name);});
    $$('.panel').forEach(function(p){p.classList.toggle('is-active',p.id==='panel-'+name);});
    if(name==='orders')renderOrders();
    if(name==='payments')renderPayments();
    if(name==='products')renderProducts();
    if(name==='categories')renderCategories();
    if(name==='offers')renderOffers();
    if(name==='dashboard'){renderStats();renderOrders();}
  }

  function collectImages(){
    var urls=$('#pImages').value.split('\n').map(function(x){return x.trim();}).filter(Boolean);
    return urls.concat(editingImages.filter(function(x){return x.indexOf('data:')===0;}));
  }
  function renderMultiPreview(){
    $('#pMultiPreview').innerHTML=collectImages().map(function(src,i){
      return '<div class="multi-item"><img src="'+esc(src)+'" alt="صورة '+i+'" /><button type="button" data-remove-image="'+i+'">✕</button></div>';
    }).join('');
  }

  function openProduct(id){
    editingProduct=id||null;
    if(id){
      var p=products.find(function(x){return x.id===id;});if(!p)return;
      $('#pNameAr').value=ar(p.name);$('#pNameEn').value=en(p.name);$('#pCat').value=p.cat;$('#pPrice').value=p.price;
      $('#pDiscount').value=String(Number(p.discount)||0);
      $('#pBadgeAr').value=ar(p.badge);$('#pBadgeEn').value=en(p.badge);
      var all=(p.images&&p.images.length)?p.images.slice():(p.image?[p.image]:[]);
      editingImages=all.filter(function(x){return x.indexOf('data:')===0;});
      $('#pImages').value=all.filter(function(x){return x.indexOf('data:')!==0;}).join('\n');
      $('#productModalTitle').textContent='تعديل منتج';
    }else{
      $('#productForm').reset();$('#pDiscount').value='0';$('#productModalTitle').textContent='منتج جديد';
      $('#pCat').value=categories.length?categories[0].id:'';
      editingImages=[];$('#pImages').value='';$('#pFiles').value='';
    }
    renderMultiPreview();
    openModal('productModal');
  }

  function openCategory(id){
    editingCategory=id||null;
    if(id){
      var c=categories.find(function(x){return x.id===id;});if(!c)return;
      $('#cTitleAr').value=ar(c.title);$('#cTitleEn').value=en(c.title);$('#cDescAr').value=ar(c.desc);$('#cDescEn').value=en(c.desc);$('#cImage').value=c.image||'';
      $('#categoryModalTitle').textContent='تعديل كاتيجوري';
    }else{
      $('#categoryForm').reset();$('#categoryModalTitle').textContent='كاتيجوري جديدة';
    }
    preview($('#cImage'),$('#cPreview'));
    openModal('categoryModal');
  }

  function preview(input,img){
    var v=input.value.trim();
    if(v){img.src=v;img.style.display='';}else{img.removeAttribute('src');img.style.display='none';}
  }

  function openOrder(id){
    var o=orders.find(function(x){return x.id===id;});if(!o)return;
    var c=o.customer||{};
    var items=(o.items||[]).map(function(i){return '<div class="order-line"><span>'+esc(i.name)+' × '+esc(i.qty)+(i.free?' <span class="badge-mini">هدية '+esc(i.free)+'</span>':'')+'</span><span>'+(i.free?money(0):money((Number(i.price)||0)*((Number(i.qty)||0)-(Number(i.free)||0))))+'</span></div>';}).join('');
    var pm=o.payment||{};
    var payName=pm.method==='instapay'?'إنستا باي':(pm.method==='cash'?'محفظة كاش':'—');
    var extra='<div class="order-line"><span>المحافظة</span><span>'+esc(o.governorate||'—')+'</span></div>'+
      '<div class="order-line"><span>مدة الوصول</span><span>'+esc(o.deliveryTime||'—')+'</span></div>'+
      '<div class="order-line"><span>قيمة الشحن</span><span>'+money(o.shipping||0)+'</span></div>'+
      '<div class="order-line"><span>طريقة الدفع</span><span>'+esc(payName)+'</span></div>'+
      '<div class="order-line"><span>حالة الدفع</span><span>'+esc(({pending:'بانتظار التأكيد',confirmed:'مؤكدة',rejected:'مرفوضة'})[pm.status||'pending']||'بانتظار التأكيد')+'</span></div>'+
      (pm.proof?'<div class="proof-box"><strong>صورة الدفع:</strong><img src="'+pm.proof+'" alt="payment proof" /></div>':'');
    $('#orderDetails').innerHTML='<div class="order-customer"><strong>'+esc(o.id)+'</strong><br />العميل: '+esc(c.name)+'<br />الجوال: <span dir="ltr">'+esc(c.phone)+'</span><br />البريد: '+esc(c.email||'—')+'<br />العنوان: '+esc(c.address||'—')+(c.notes?'<br />ملاحظات: '+esc(c.notes):'')+'</div>'+items+extra+'<div class="order-line" style="border:0"><strong>الإجمالي (شامل الشحن)</strong><strong style="color:var(--gold)">'+money(o.total)+'</strong></div>';
    openModal('orderModal');
  }

  function showApp(user){
    $('#loginWrap').style.display='none';$('#app').classList.add('is-ready');$('#adminUser').textContent='مرحباً '+user;
    loadAll();renderAll();
    idbGet('products',function(full){if(Array.isArray(full)&&full.length){products=full;renderProducts();}});
    idbGet('orders',function(full){if(Array.isArray(full)&&full.length){orders=full;renderOrders();renderStats();}});
    loadProductsFromSheet();
  }

  function init(){
    $('#adminYear').textContent=new Date().getFullYear();
    for(var i=0;i<=100;i++){
      $('#offerDiscount').insertAdjacentHTML('beforeend','<option value="'+i+'">'+i+'%</option>');
      $('#pDiscount').insertAdjacentHTML('beforeend','<option value="'+i+'">'+i+'%</option>');
    }
    var session=null;try{session=sessionStorage.getItem(SESSION);}catch(e){}
    if(session)showApp(session);

    $('#loginForm').addEventListener('submit',function(e){
      e.preventDefault();
      var u=$('#loginUser').value.trim(),p=$('#loginPass').value;
      var ok=USERS.some(function(a){return a.u===u&&a.p===p;});
      if(!ok){$('#loginError').textContent='اسم المستخدم أو كلمة المرور غير صحيحة';return;}
      $('#loginError').textContent='';try{sessionStorage.setItem(SESSION,u);}catch(e){}
      showApp(u);
    });
    $('#logoutBtn').addEventListener('click',function(){try{sessionStorage.removeItem(SESSION);}catch(e){}location.reload();});

    $$('.side-link').forEach(function(b){b.addEventListener('click',function(){showPanel(b.getAttribute('data-panel'));});});
    $$('[data-goto]').forEach(function(b){b.addEventListener('click',function(){showPanel(b.getAttribute('data-goto'));});});

    $('#refreshOrders').addEventListener('click',function(){loadAll();renderOrders();renderStats();showToast('تم تحديث الطلبات');});
    $('#syncSheetBtn').addEventListener('click',syncAllOrders);
    $('#syncProductsBtn').addEventListener('click',syncProductsToSheet);
    $('#exportOrders').addEventListener('click',function(){
      var rows=[['رقم الطلب','العميل','الجوال','الإيميل','العنوان','المحافظة','الشحن','طريقة الدفع','المنتجات','الإجمالي','التاريخ']];
      orders.forEach(function(o){
        rows.push([o.id,o.customer&&o.customer.name,o.customer&&o.customer.phone,o.customer&&o.customer.email,o.customer&&o.customer.address,o.governorate,o.shipping,(o.payment&&o.payment.method)||'',(o.items||[]).map(function(i){return i.name+' x'+i.qty;}).join(' | '),o.total,o.date]);
      });
      var csv='\ufeff'+rows.map(function(r){return r.map(function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}).join(',');}).join('\n');
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='veloria-orders.csv';a.click();
    });
    $('#refreshPayments').addEventListener('click',function(){loadAll();renderPayments();renderStats();showToast('تم تحديث عمليات الدفع');});

    $$('[data-close]').forEach(function(b){b.addEventListener('click',function(){closeModal(b.getAttribute('data-close'));});});
    $$('.modal').forEach(function(m){m.addEventListener('click',function(e){if(e.target===m)closeModal(m.id);});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')$$('.modal.is-open').forEach(function(m){closeModal(m.id);});});

    $('#addProductBtn').addEventListener('click',function(){openProduct(null);});
    $('#addCategoryBtn').addEventListener('click',function(){openCategory(null);});
    $('#pFiles').addEventListener('change',function(){
      var files=Array.prototype.slice.call(this.files||[]);
      files.forEach(function(f){
        var r=new FileReader();
        r.onload=function(ev){editingImages.push(String(ev.target.result));renderMultiPreview();};
        r.readAsDataURL(f);
      });
      this.value='';
    });
    $('#pImages').addEventListener('input',renderMultiPreview);
    $('#pMultiPreview').addEventListener('click',function(e){
      var btn=e.target.closest('[data-remove-image]');if(!btn)return;
      var src=collectImages()[Number(btn.getAttribute('data-remove-image'))];if(!src)return;
      if(src.indexOf('data:')===0){var ix=editingImages.indexOf(src);if(ix>=0)editingImages.splice(ix,1);}
      else{var lines=$('#pImages').value.split('\n');var pos=lines.findIndex(function(x){return x.trim()===src;});if(pos>=0)lines.splice(pos,1);$('#pImages').value=lines.join('\n');}
      renderMultiPreview();
    });
    $('#cImage').addEventListener('input',function(){preview($('#cImage'),$('#cPreview'));});

    $('#productForm').addEventListener('submit',function(e){
      e.preventDefault();
      var nameAr=$('#pNameAr').value.trim(),nameEn=$('#pNameEn').value.trim(),price=Number($('#pPrice').value);
      if(!nameAr||!nameEn||isNaN(price)||price<0){showToast('اكتب الاسم والسعر correctly');return;}
      var badgeAr=$('#pBadgeAr').value.trim(),badgeEn=$('#pBadgeEn').value.trim();
      var images=collectImages();
      var data={name:{ar:nameAr,en:nameEn},cat:$('#pCat').value,price:price,discount:Number($('#pDiscount').value)||0,badge:(badgeAr||badgeEn)?{ar:badgeAr,en:badgeEn}:null,image:images[0]||'',images:images};
      if(editingProduct){
        var p=products.find(function(x){return x.id===editingProduct;});
        data.thumbs=(p&&p.images&&JSON.stringify(p.images)===JSON.stringify(images))?(p.thumbs||[]):[];
        if(p)Object.assign(p,data);
      }else{
        data.id=Date.now();data.thumbs=[];products.unshift(data);
      }
      saveProducts(products);closeModal('productModal');renderProducts();renderStats();fillCatSelect();
      showToast(editingProduct?'تم تعديل المنتج':'تمت إضافة المنتج');editingProduct=null;
    });

    $('#categoryForm').addEventListener('submit',function(e){
      e.preventDefault();
      var a=$('#cTitleAr').value.trim(),b=$('#cTitleEn').value.trim();
      if(!a||!b){showToast('اكتب اسم الكاتيجوري');return;}
      var data={title:{ar:a,en:b},desc:{ar:$('#cDescAr').value.trim(),en:$('#cDescEn').value.trim()},image:$('#cImage').value.trim()};
      if(editingCategory){
        var c=categories.find(function(x){return x.id===editingCategory;});if(c)Object.assign(c,data);
      }else{
        data.id='cat_'+Date.now();categories.push(data);
      }
      save(K.categories,categories);closeModal('categoryModal');renderCategories();renderProducts();fillCatSelect();
      showToast(editingCategory?'تم تعديل الكاتيجوري':'تمت إضافة الكاتيجوري');editingCategory=null;
    });

    document.addEventListener('click',function(e){
      var pe=e.target.closest('[data-product-edit]');if(pe){openProduct(Number(pe.getAttribute('data-product-edit')));return;}
      var pd=e.target.closest('[data-product-delete]');if(pd){var id=Number(pd.getAttribute('data-product-delete'));if(confirm('حذف هذا المنتج؟')){products=products.filter(function(x){return x.id!==id;});saveProducts(products);renderProducts();renderStats();showToast('تم حذف المنتج');}return;}
      var ce=e.target.closest('[data-category-edit]');if(ce){openCategory(ce.getAttribute('data-category-edit'));return;}
      var cd=e.target.closest('[data-category-delete]');if(cd){var cid=cd.getAttribute('data-category-delete');if(confirm('حذف الكاتيجوري؟ هتنقل منتجاتها لأول قسم تاني.')){var other=categories.find(function(x){return x.id!==cid;});products.forEach(function(p){if(p.cat===cid&&other)p.cat=other.id;});categories=categories.filter(function(x){return x.id!==cid;});save(K.categories,categories);saveProducts(products);renderCategories();renderProducts();fillCatSelect();showToast('تم حذف الكاتيجوري');}return;}
      var od=e.target.closest('[data-order-delete]');if(od){var oid=od.getAttribute('data-order-delete');if(confirm('حذف الطلب؟')){orders=orders.filter(function(x){return x.id!==oid;});saveOrders(orders);renderOrders();renderStats();showToast('تم حذف الطلب');}return;}
      var ov=e.target.closest('[data-order-view],[data-pay-view]');if(ov){openOrder(ov.getAttribute('data-order-view')||ov.getAttribute('data-pay-view'));return;}
    });

    document.addEventListener('change',function(e){
      var s=e.target.closest('[data-order-status]');
      if(s){var o=orders.find(function(x){return x.id===s.getAttribute('data-order-status');});if(o){o.status=s.value;saveOrders(orders);renderOrders();showToast('تم تحديث حالة الطلب');}return;}
      var ps=e.target.closest('[data-pay-status]');
      if(ps){var po=orders.find(function(x){return x.id===ps.getAttribute('data-pay-status');});if(po&&po.payment){po.payment.status=ps.value;saveOrders(orders);renderPayments();showToast('تم تحديث حالة الدفع');}}
    });

    // cross-tab sync: only reads storage/IndexedDB, never writes → no refresh loops
    var syncTimer=null;
    window.addEventListener('storage',function(e){
      if(!e.key||e.key.indexOf('veloria_')!==0)return;
      clearTimeout(syncTimer);
      syncTimer=setTimeout(function(){
        loadAll();
        idbGet('products',function(full){if(Array.isArray(full)&&full.length){products=full;}});
        renderAll();
      },200);
    });

    $('#offerEnabled').addEventListener('click',function(){setToggle(this,!this.classList.contains('is-on'));});
    $('#offerBogo').addEventListener('click',function(){setToggle(this,!this.classList.contains('is-on'));});
    $('#saveOffersBtn').addEventListener('click',function(){
      offers={enabled:$('#offerEnabled').classList.contains('is-on'),discount:Number($('#offerDiscount').value)||0,bogo:$('#offerBogo').classList.contains('is-on')};
      save(K.offers,offers);renderOffers();showToast('تم تطبيق العروض على المتجر ✦');
    });

    $('#resetBtn').addEventListener('click',function(){
      if(!confirm('إعادة ضبط المنتجات والكاتيجوريات والعروض؟'))return;
      products=clone(DEFAULT_PRODUCTS);categories=clone(DEFAULT_CATEGORIES);offers=clone(DEFAULT_OFFERS);
      saveProducts(products);save(K.categories,categories);save(K.offers,offers);
      renderAll();showToast('تمت إعادة الضبط');
    });

  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
