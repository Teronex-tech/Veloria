
(function () {
  'use strict';

  var K = { products:'veloria_products', categories:'veloria_categories', offers:'veloria_offers', orders:'veloria_orders', cart:'veloria_cart', lang:'veloria-lang' };
  var CATALOG_VERSION = 'v12-sheet-only';

  var DEFAULT_CATEGORIES = [
    { id:'women', title:{ar:'بيزيكس',en:'Blazer'}, desc:{ar:'قطع يومية أنيقة بلمسة حريرية.',en:'Elegant everyday pieces with a silky touch.'}, image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=80' },
    { id:'out', title:{ar:'كلوزس',en:'Clothes'}, desc:{ar:'فساتين وقطع للخروج والمناسبات.',en:'Dresses and pieces for every occasion.'}, image:'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=900&q=80' },
    { id:'home', title:{ar:'ملابس منزلية',en:'Homewear'}, desc:{ar:'راحة فاخرة داخل بيتك.',en:'Luxurious comfort inside your home.'}, image:'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900&q=80' }
  ];

  var DEFAULT_PRODUCTS=[];

  var DEFAULT_OFFERS = { enabled:false, discount:0, bogo:false };

  var SHIPPING_GROUPS = [
    {price:90,timeAr:'خلال 72 ساعة',timeEn:'Within 72 hours',places:[['القاهرة','Cairo'],['الجيزة','Giza']]},
    {price:90,timeAr:'من 2 إلى 4 أيام',timeEn:'2 to 4 days',places:[['العبور','Obour'],['الشروق','Shorouk'],['مدينتي','Madinaty'],['التجمع','New Cairo'],['الشيخ زايد','Sheikh Zayed'],['6 اكتوبر','6th of October'],['الاسكندرية','Alexandria'],['دمياط','Damietta'],['اسماعيلية','Ismailia'],['السويس','Suez']]},
    {price:95,timeAr:'من 2 إلى 4 أيام',timeEn:'2 to 4 days',places:[['الدقهلية','Dakahlia'],['المنوفية','Menoufia'],['الغربية','Gharbia'],['القليوبية','Qalyubia'],['البحيرة','Beheira'],['الشرقية','Sharqia'],['كفر الشيخ','Kafr El Sheikh'],['المنصورة','Mansoura']]},
    {price:120,timeAr:'من 2 إلى 6 أيام',timeEn:'2 to 6 days',places:[['الفيوم','Fayoum'],['بني سويف','Beni Suef'],['المنيا','Minya'],['اسيوط','Assiut'],['سوهاج','Sohag'],['قنا','Qena'],['الاقصر','Luxor'],['اسوان','Aswan']]},
    {price:170,timeAr:'من 3 إلى 8 أيام',timeEn:'3 to 8 days',places:[['البحر الاحمر','Red Sea'],['الفردقة','Hurghada'],['شرم الشيخ','Sharm El Sheikh'],['مرسى علم','Marsa Alam'],['سفاجا','Safaga'],['الوادي الجديد','New Valley'],['مرسى مطروح','Marsa Matrouh']]}
  ];


  var SHIPPING = [];
  SHIPPING_GROUPS.forEach(function(g){g.places.forEach(function(p){SHIPPING.push({id:'sh'+SHIPPING.length,ar:p[0],en:p[1],price:g.price,timeAr:g.timeAr,timeEn:g.timeEn});});});

  var I18N = {
    ar: {
      nav_home:'الرئيسية',nav_story:'قصتنا',nav_categories:'المجموعات',nav_products:'المنتجات',nav_reviews:'آراء العملاء',nav_contact:'تواصلي معنا',cart_aria:'سلة التسوق',
      hero_eyebrow:'من المصنع… ليكي مباشرة',hero_title_1:'أناقة',hero_title_2:'تُصنع لكي… من المصنع مباشرة',
      hero_desc:'إحنا بنصنع شغلنا بنفسنا، وده بيسمح لنا نقدملك موديلات بجودة عالية وسعر مباشر من المصنع.',hero_note:'سعر مباشر، مفيش وسيط بينك وبين المصنع ✦',hero_cta:'تسوق المجموعة',hero_cta2:'اكتشف قصتنا',
      stat_hands:'وسيط',stat_quality:'جودة مضمونة',stat_smart:'نظام ذكي',
      story_eyebrow:'قصتنا',story_title:'من المصنع... إلى يدك',story_desc:'نؤمن أن الأناقة لا تحتاج إلى وسطاء. في فيلوريا، تنتقل القطعة من خط الإنتاج إلى باب منزلك مباشرة، بجودة تتحدث عن نفسها.',story_quote:'سعر مباشر، مفيش وسيط بينك وبين المصنع ✦',
      cat_eyebrow:'مجموعاتنا',cat_title:'اختر عالمك',cat_desc:'عوالم مصممة لتناسب كل لحظة من يومك، بلمسة حريرية واحدة.',cat_explore:'اكتشف المجموعة',
      prod_eyebrow:'الأكثر طلباً',prod_title:'قطع تخطف الأنظار',prod_desc:'مجموعة مختارة من تصاميمنا الجاهزة لتصبح جزءاً من خزانتك.',
      prom_eyebrow:'مصنعنا… شغلك',prom_title:'كل حاجة بنعملها بأيدينا',prom_desc:'من أول القطعة لحد باب بيتك — مباشرة، من غير وسيط.',
      rev_eyebrow:'آراء العملاء',rev_title:'كلامهم أجمل من كلامنا',rev_desc:'كلمات حقيقية من عملائنا — بنفتخر بكل كلمة.',
      filter_all:'الكل',
      show_eyebrow:'معرض فيلوريا',show_title:'كن مميز... واطلب من معرضنا',show_desc:'قطع استثنائية وصلت مباشرة من المصنع. اختر قطعتك الآن وكن أنيقاً بلا وسيط.',show_cta:'اطلب الان',show_cta2:'تواصل واتساب',
      footer_tagline:'أناقة حريرية... من المصنع إلى يدك.',footer_quick:'روابط سريعة',footer_contact:'تواصلي معنا',footer_hours:'الأحد — الخميس · 9 ص — 6 م',footer_rights:'جميع الحقوق محفوظة.',credit_by:'صُنع بواسطة',
      cart_title:'سلة التسوق',cart_total:'الإجمالي',cart_checkout:'إتمام الطلب',cart_empty:'سلتك فارغة حالياً',cart_qty:'الكمية',cart_remove:'إزالة',
      add_to_cart:'أضف للسلة',add_aria:'أضف إلى السلة',toast_added:'أُضيفت القطعة إلى سلتك ✦',
      offer_discount:'خصم',offer_bogo:'اشترِ قطعتين والثالثة هدية ✦',offer_gift:'هدية مجانية',offer_saving:'وفّرت',
      checkout_title:'بيانات الطلب',ck_name:'الاسم الكامل *',ck_phone:'رقم الجوال *',ck_email:'البريد الإلكتروني',ck_address:'العنوان',ck_gov:'المحافظة *',ck_notes:'ملاحظات',ck_items_total:'المنتجات',ck_ship:'الشحن',ck_total:'الإجمالي',ck_submit:'تأكيد البيانات والدفع',ck_ship_note:'الشحن: ',ck_ship_time:' | مدة الوصول: ',
      pay_title:'دفع قيمة الشحن',pay_lead:'عشان نأكد حجزك، ادفع قيمة التوصيل فقط:',pay_insta:'إنستا باي',pay_insta_note:'ادفع عبر رابط الإنستا باي الآمن',pay_open_link:'افتح رابط الدفع',pay_cash:'محفظة كاش',pay_cash_num:'حوّل على',pay_proof:'ارفق صورة الدفع للتأكيد *',pay_confirm:'تأكيد الحجز',pay_select:'اختار طريقة الدفع أولاً',pay_need_proof:'ارفق صورة الدفع عشان نأكد الحجز',
      ck_done:'تم استلام طلبك!',ck_done_desc:'هنتواصل معاك قريباً لتأكيد التوصيل.',ck_done_btn:'تمام',ck_invalid:'اكتب الاسم ورقم الجوال لينا.',ck_order_no:'رقم طلبك'
    },
    en: {
      nav_home:'Home',nav_story:'Our Story',nav_categories:'Collections',nav_products:'Shop',nav_reviews:'Reviews',nav_contact:'Contact',cart_aria:'Shopping cart',
      hero_eyebrow:'From our factory… straight to you',hero_title_1:'Elegance',hero_title_2:'Made for you… straight from the factory',
      hero_desc:'We make everything ourselves, so we can offer you high-quality styles at a direct factory price.',hero_note:'Direct price — no middleman between you and the factory ✦',hero_cta:'Shop the collection',hero_cta2:'Discover our story',
      stat_hands:'middleman',stat_quality:'assured quality',stat_smart:'quick delivery',
      story_eyebrow:'Our story',story_title:'From the factory... to your hands',story_desc:'We believe elegance needs no middlemen. At Veloria, every piece travels from our production line straight to your door — quality that speaks for itself.',story_quote:'Direct price — no middleman between you and the factory ✦',
      cat_eyebrow:'Collections',cat_title:'Choose your world',cat_desc:'Worlds designed for every moment of your day, with one silky touch.',cat_explore:'Explore collection',
      prod_eyebrow:'Most wanted',prod_title:'Pieces that turn heads',prod_desc:'A curated selection of our designs, ready to become part of your wardrobe.',
      prom_eyebrow:'Our factory… your style',prom_title:'We make everything ourselves',prom_desc:'From the first stitch to your doorstep — direct, with no middleman.',
      rev_eyebrow:'Customer reviews',rev_title:'Their words say it best',rev_desc:'Real words from our customers — we are proud of every single one.',
      filter_all:'All',
      show_eyebrow:'Veloria showroom',show_title:'Stand out... order from our showroom',show_desc:'Exceptional pieces delivered straight from the factory. Pick yours now and be elegant with no middlemen.',show_cta:'Order now',show_cta2:'WhatsApp us',
      footer_tagline:'Silky elegance... from the factory to your hands.',footer_quick:'Quick links',footer_contact:'Get in touch',footer_hours:'Sun — Thu · 9 AM — 6 PM',footer_rights:'All rights reserved.',credit_by:'By',
      cart_title:'Shopping cart',cart_total:'Total',cart_checkout:'Checkout',cart_empty:'Your cart is empty',cart_qty:'Qty',cart_remove:'Remove',
      add_to_cart:'Add to cart',add_aria:'Add to cart',toast_added:'Item added to your cart ✦',
      offer_discount:'Discount',offer_bogo:'Buy 2, get the 3rd free ✦',offer_gift:'FREE gift',offer_saving:'You saved',
      checkout_title:'Order details',ck_name:'Full name *',ck_phone:'Phone number *',ck_email:'Email',ck_address:'Address',ck_gov:'Governorate *',ck_notes:'Notes',ck_items_total:'Items',ck_ship:'Shipping',ck_total:'Total',ck_submit:'Confirm details & pay',ck_ship_note:'Shipping: ',ck_ship_time:' | Delivery time: ',
      pay_title:'Pay shipping only',pay_lead:'To confirm your booking, pay the delivery fee only:',pay_insta:'InstaPay',pay_insta_note:'Pay securely through InstaPay link',pay_open_link:'Open payment link',pay_cash:'Vodafone Cash',pay_cash_num:'Send to',pay_proof:'Attach payment screenshot *',pay_confirm:'Confirm booking',pay_select:'Please choose a payment method',pay_need_proof:'Please attach the payment screenshot',
      ck_done:'Order received!',ck_done_desc:'We will contact you shortly to confirm delivery.',ck_done_btn:'Done',ck_invalid:'Please enter your name and phone number.',ck_order_no:'Your order number'
    }
  };

  var PROCESS = [
    {icon:'✦',title:{ar:'اختر قطعتك',en:'Choose your piece'},desc:{ar:'تصفح مجموعاتنا المصممة بعناية.',en:'Browse our carefully designed collections.'}},
    {icon:'⚙',title:{ar:'تصنيع دقيق',en:'Precision making'},desc:{ar:'آلات ذكية تصنع القطعة بإتقان.',en:'Smart machines craft each piece to perfection.'}},
    {icon:'◎',title:{ar:'فحص رقمي',en:'Digital check'},desc:{ar:'مستشعرات تضمن جودة لا تشوبها شائبة.',en:'Sensors guarantee flawless quality.'}},
    {icon:'◇',title:{ar:'تغليف ذكي',en:'Smart packaging'},desc:{ar:'تغليف أنيق آلي، جاهز للهدية.',en:'Automated elegant packaging, gift ready.'}},
    {icon:'✧',title:{ar:'بين يديك',en:'In your hands'},desc:{ar:'توصيل مباشر... أناقتك تبدأ هنا.',en:'Direct delivery... your elegance starts here.'}}
  ];
  var PROMISES = [
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21V9l6 4V9l6 4V5h6v16z"/><path d="M7 17h2M13 17h2"/></svg>',title:{ar:'من المصنع مباشرة',en:'Direct from the factory'},desc:{ar:'نصنع منتجاتنا بأنفسنا.',en:'We make our products ourselves.'}},
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',title:{ar:'بدون تكاليف الوسطاء',en:'No middleman costs'},desc:{ar:'نصنع منتجاتنا بأنفسنا.',en:'We make our products ourselves.'}},
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',title:{ar:'شحن لجميع المحافظات',en:'Delivery everywhere'},desc:{ar:'وصلي لستايلك أينما كنت.',en:'Your style reaches you wherever you are.'}},
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2 22 12 12 22 2 12 12 2z"/><path d="M12 6v12M6 12h12"/></svg>',title:{ar:'جودة عالية',en:'High quality'},desc:{ar:'موديلات بجودة عالية وسعر مباشر من المصنع.',en:'High-quality styles at a direct factory price.'}},
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 12 12 20 4 12V4h8l8 8z"/><circle cx="8" cy="8" r="1.5"/></svg>',title:{ar:'سعر مباشر',en:'Direct price'},desc:{ar:'مفيش وسيط بينك وبين المصنع.',en:'No middleman between you and the factory.'}},
    {icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg>',title:{ar:'لمستك أنتِ',en:'Your own touch'},desc:{ar:'قطع اختارتها عشان تكون ليكي وحدك.',en:'Pieces picked to be uniquely yours.'}}
  ];

  var TESTIMONIALS = [
    { text:'شكراً لحضرتك بجد على الكوت.. بجد خطير وخامته تحفة بجد، وشكراً لأمانة حضرتك ❤️' },
    { text:'ايوه يا فندم، القماشة تحفة ماشاء الله 👌' },
    { text:'بصراحة الحاجة تحفة والماتريال خطير، ماشاء الله ❤️❤️' },
    { text:'ايوه جميل ماشاء الله ❤️❤️ إن شاء الله مش آخر تعامل بيننا.' },
    { text:'حلوين قوي.. شكراً بجد، وشكراً على الذوق ✦' },
    { text:'الأوردر وصل.. مكنتش متخيلة إنه يوصل بالسرعة دي! الخامة تحفة والقياس مظبوط حتى التقفل، تسلم إيديكم ❤️' },
    { text:'ايوه وصل من يومين.. حلو جداً وخامته تحفة ❤️❤️' },
    { text:'استلمت.. بجد تحفة، والخامة ناعمة وطرية على الجسم ✦' },
    { text:'حلوين قوي.. تسلم إيدك، وشكراً على ذوقك 👍' },
    { text:'الحمد لله.. ماشاء الله، الخامة والألوان تحفة. لحضرتك جزيل الشكر ✦' },
    { text:'متشكرة جداً.. الحاجة وصلت تاني يوم، والتشطيب حلو جداً زي الفيديو بالظبط ✦' },
    { text:'التيشيرتات وصلت النهارده.. الماتريال حلو أوي والفيش والحاجات نظيفة أوي، وشكراً جداً لحضرتك ✦' },
    { text:'تحفة.. وخامته نظيفة جداً بالله ❤️' },
    { text:'بجد أجمل من الصور بكتيييييير، وتقيل جداً.. ميرسي على ذوقك ❤️' },
    { text:'وصل.. تحفة ماشاء الله، شكراً لذوق حضرتك ❤️' },
    { text:'تحفة بجد.. تسلم إيديك ✦' },
    { text:'لسه مستلمه منه.. تحفة جداً وخامته قمر أوي ❤️ والله حبيبة قلبي جداً' },
    { text:'استلمته.. جميل ماشاء الله، حلو أوي وخامته جميلة تسلميلي ❤️' },
    { text:'مساء الخير.. وصل والخامة تحفة بصراحة ❤️❤️' },
    { text:'ايوه الحاجة تحفة، إن شاء الله مش آخر تعامل ✦' },
    { text:'تسلم إيديك.. الدريسات حلو جداً ❤️' },
    { text:'وصلني يا قلبي.. تحفة أوي والله، وخامته خطيرة ولونه زي ما كنت عايزاه بالظبط 😍' },
    { text:'الأوردر وصل.. شكراً لحضرتك، الخامة حلوة جداً ✦' },
    { text:'الأوردر وصل.. تسلم إيديكم والخامات تحفة. أول تعامل معاكم ومش الآخر ❤️' },
    { text:'الشميز وصل النهارده.. تسلم إيديك، شيك وجميل جداً 🙏' },
    { text:'الخامة تحفة جداً وطريّة.. كنت خايفة من المقاسات، والحمد لله مظبوط ❤️' },
    { text:'التوب جالي تحفة ماشاء الله، زي ما كنت عايزاه بالظبط ✦' },
    { text:'الأوردر وصل والحاجة حلوة ✦' },
    { text:'جميل.. تسلم إيدك ❤️' },
    { text:'لا زي الفل.. والخامة جميلة، ومش آخر تعامل أكيد. شكراً جداً 💗' },
    { text:'شكراً.. الحاجة وصلت ماشاء الله جميلة، تسلم إيدك ❤️' },
    { text:'ميرسي أوي.. وتحفة، مش آخر تعامل ❤️' },
    { text:'وصل وتحفة جداً.. شكراً على مصدقيتكم، وإن شاء الله مش آخر تعامل ❤️' }
  ];

  var products=[],categories=[],offers={},orders=[],cart=[];
  var lang=(localStorage.getItem(K.lang)==='en')?'en':'ar';
  var activeFilter='all';
  var pendingOrder=null,payMethod='';

  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var clone=function(o){return JSON.parse(JSON.stringify(o));};
  var t=function(v){return (v&&typeof v==='object')?(v[lang]||v.ar||''):(v==null?'':v);};
  var money=function(n){n=Number(n)||0;return lang==='ar'?(n+' ج.م'):(n+' EGP');};

  function read(key,fallback){
    try{var raw=localStorage.getItem(key);if(raw){return JSON.parse(raw);}}catch(e){}
    try{localStorage.setItem(key,JSON.stringify(fallback));}catch(e){}
    return clone(fallback);
  }
  function loadAll(){
    categories=read(K.categories,DEFAULT_CATEGORIES);
    offers=read(K.offers,DEFAULT_OFFERS);
    orders=read(K.orders,[]);
    cart=read(K.cart,[]);
    if(!Array.isArray(cart))cart=[];
    if(!offers||typeof offers!=='object')offers=clone(DEFAULT_OFFERS);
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
  function queueOrderForSheet(order){
    try{
      var q=JSON.parse(localStorage.getItem('veloria_order_queue')||'[]');
      if(!q.some(function(x){return x.id===order.id;}))q.push(order);
      localStorage.setItem('veloria_order_queue',JSON.stringify(q));
    }catch(e){}
  }
  function unqueueOrderForSheet(id){
    try{
      var q=JSON.parse(localStorage.getItem('veloria_order_queue')||'[]');
      q=q.filter(function(x){return x.id!==id;});
      localStorage.setItem('veloria_order_queue',JSON.stringify(q));
    }catch(e){}
  }
  function sendOrderToSheet(order){
    if(!order||!SHEET_URL)return;
    try{
      fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(order)})
        .then(function(){unqueueOrderForSheet(order.id);})
        .catch(function(){queueOrderForSheet(order);});
    }catch(e){queueOrderForSheet(order);}
  }
  function flushOrderQueue(){
    try{
      var q=JSON.parse(localStorage.getItem('veloria_order_queue')||'[]');
      q.forEach(function(o){sendOrderToSheet(o);});
    }catch(e){}
  }
  // JSONP read of the shared catalog from Google Sheet (works cross-origin)
  function loadProductsFromSheet(){
    try{
      window.veloriaOnProducts=function(list){
        if(!Array.isArray(list)||(!list.length&&!DEFAULT_PRODUCTS.length))return;
        var map={};products.forEach(function(p){map[p.id]=p;});
        list.forEach(function(p){map[p.id]=p;});
        var extras=list.filter(function(p){return !DEFAULT_PRODUCTS.some(function(d){return d.id===p.id;});});
        products=DEFAULT_PRODUCTS.map(function(p){return map[p.id]||p;}).concat(extras);
        saveProducts(products);renderProducts();renderCart();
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

  function discountOf(p){var own=Number(p&&p.discount)||0;if(own>0)return Math.min(100,own);if(offers&&offers.enabled&&Number(offers.discount)>0)return Math.min(100,Number(offers.discount));return 0;}
  function unitPrice(p){var base=Number(p.price)||0;var d=discountOf(p);return d>0?Math.round(base*(1-d/100)):base;}
  function freeUnits(qty){return (offers&&offers.enabled&&offers.bogo)?Math.floor(qty/3):0;}
  function lines(){return cart.map(function(c){var p=products.find(function(x){return x.id===c.id;});if(!p)return null;var free=freeUnits(c.qty);var unit=unitPrice(p);return {p:p,qty:c.qty,free:free,unit:unit,line:(c.qty-free)*unit};}).filter(Boolean);}
  function totals(){var l=lines();var total=l.reduce(function(s,x){return s+x.line;},0);var full=l.reduce(function(s,x){return s+x.qty*(Number(x.p.price)||0);},0);return {total:total,saving:Math.max(0,full-total),lines:l};}

  var revealObserver=('IntersectionObserver' in window)?new IntersectionObserver(function(entries,obs){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible');obs.unobserve(e.target);}});},{threshold:0.1,rootMargin:'0px 0px -40px 0px'}):null;
  function observeReveals(){$$('.reveal:not(.is-visible)').forEach(function(el){if(revealObserver)revealObserver.observe(el);else el.classList.add('is-visible');});}

  function applyI18n(){
    $$('[data-i18n]').forEach(function(el){var v=I18N[lang][el.getAttribute('data-i18n')];if(v!=null)el.textContent=v;});
    $$('[data-i18n-ph]').forEach(function(el){var v=I18N[lang][el.getAttribute('data-i18n-ph')];if(v!=null)el.placeholder=v;});
    $$('[data-i18n-title]').forEach(function(el){var v=I18N[lang][el.getAttribute('data-i18n-title')];if(v!=null)el.title=v;});
    document.documentElement.lang=lang;document.documentElement.dir=(lang==='ar')?'rtl':'ltr';
    $$('.lang-switch__btn').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-lang')===lang);});
  }

  function renderMarquee(){var words=['ELEGANT FASHION','Veloria','من المصنع ليكي مباشرة','SILK TOUCH','سعر مباشر','CLASSIC · MODERN'];var one=words.map(function(w){return '<span class="marquee__item">'+w+' <span>✦</span></span>';}).join('');$('#marqueeTrack').innerHTML=one+one;}

  function renderOfferBanner(){
    var b=$('#offerBanner');
    if(!offers||!offers.enabled||((!offers.discount||Number(offers.discount)<=0)&&!offers.bogo)){b.classList.remove('is-active');b.innerHTML='';return;}
    var parts=[];
    if(Number(offers.discount)>0)parts.push(I18N[lang].offer_discount+' '+offers.discount+'%');
    if(offers.bogo)parts.push(I18N[lang].offer_bogo);
    var item='<span class="offer-banner__item">'+parts.join(' <b>✦</b> ')+'</span>';
    b.innerHTML='<div class="offer-banner__track">'+item+item+item+item+'</div>';
    b.classList.add('is-active');
  }

  function renderProcess(){$('#process').innerHTML=PROCESS.map(function(s,i){return '<div class="process-step reveal" style="transition-delay:'+(i*0.09)+'s"><div class="process-step__icon">'+s.icon+'</div><div class="process-step__num">0'+(i+1)+'</div><h3>'+t(s.title)+'</h3><p>'+t(s.desc)+'</p></div>';}).join('');}

  function renderCategories(){
    if(!categories.length)categories=clone(DEFAULT_CATEGORIES);
    $('#categoryGrid').innerHTML=categories.map(function(c,i){
      var img=c.image||DEFAULT_CATEGORIES[i%DEFAULT_CATEGORIES.length].image;
      return '<a class="category-card reveal" href="#products" data-filter="'+c.id+'" style="transition-delay:'+(i*0.12)+'s"><img class="category-card__img" src="'+img+'" alt="" /><span class="category-card__corner">✧</span><div class="category-card__body"><span class="category-card__num">0'+(i+1)+' / '+String(categories.length).padStart(2,'0')+'</span><h3 class="category-card__title">'+t(c.title)+'</h3><p class="category-card__desc">'+t(c.desc)+'</p><span class="category-card__link">'+I18N[lang].cat_explore+' <i>→</i></span></div></a>';
    }).join('');
  }

  function renderFilters(){
    var defs=[{id:'all',label:I18N[lang].filter_all}].concat(categories.map(function(c){return {id:c.id,label:t(c.title)};}));
    $('#filters').innerHTML=defs.map(function(f){return '<button type="button" class="filter-btn'+(f.id===activeFilter?' is-active':'')+'" data-filter="'+f.id+'">'+f.label+'</button>';}).join('');
  }

  var plusIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  var cartIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>';

  function renderProducts(){
    var list=activeFilter==='all'?products:products.filter(function(p){return p.cat===activeFilter;});
    $('#productGrid').innerHTML=list.map(function(p,i){
      var d=discountOf(p),discounted=d>0;
      var badge=p.badge?'<span class="product-card__badge">'+t(p.badge)+'</span>':'';
      var chip=discounted?'<span class="discount-chip">-'+d+'%</span>':'';
      var old=discounted?'<span class="product-card__old">'+money(p.price)+'</span>':'';
      var cat=(categories.find(function(c){return c.id===p.cat;})||{}).title||{ar:'',en:''};
      var imgs=(p.images&&p.images.length)?p.images:(p.image?[p.image]:[]);
      var thumbs='';
      if(imgs.length>1){
        thumbs='<div class="product-card__thumbs">'+imgs.map(function(src,ix){var ts=(p.thumbs&&p.thumbs[ix])?p.thumbs[ix]:src;return '<img class="product-card__thumb'+(ix===0?' is-active':'')+'" src="'+ts+'" alt="" data-gallery data-pid="'+p.id+'" data-ix="'+ix+'" />';}).join('')+'</div>';
      }
      return '<article class="product-card reveal" style="transition-delay:'+((i%3)*0.1)+'s"><div class="product-card__media">'+badge+chip+'<img class="product-card__img" data-main src="'+(p.image||imgs[0]||'')+'" alt="'+t(p.name)+'" loading="lazy" /><button type="button" class="product-card__quick" data-add="'+p.id+'" aria-label="'+I18N[lang].add_aria+'">'+plusIcon+'</button></div><div class="product-card__body">'+thumbs+'<div class="product-card__cat">'+t(cat)+'</div><h3 class="product-card__name">'+t(p.name)+'</h3><div class="product-card__foot"><span class="product-card__price">'+old+money(unitPrice(p))+'</span><button type="button" class="add-btn" data-add="'+p.id+'">'+cartIcon+'<span>'+I18N[lang].add_to_cart+'</span></button></div></div></article>';
    }).join('');
    observeReveals();
  }

  function renderPromises(){$('#promiseGrid').innerHTML=PROMISES.map(function(w,i){return '<div class="promise-card reveal" style="transition-delay:'+(i*0.08)+'s"><div class="promise-card__icon">'+w.icon+'</div><h3>'+t(w.title)+'</h3><p>'+t(w.desc)+'</p></div>';}).join('');}
  function renderReviews(){$('#reviewsTrack').innerHTML=TESTIMONIALS.map(function(r){return '<figure class="review-card"><span class="review-card__mark">“</span><blockquote class="review-card__text">'+r.text+'</blockquote><figcaption class="review-card__foot"><span class="review-card__who">عميلة فيلوريا ✦</span><span class="review-card__stars">★★★★★</span></figcaption></figure>';}).join('');}

  function currentShipping(){
    var sel=$('#ckGov'),id=sel?sel.value:'';
    return SHIPPING.find(function(s){return s.id===id;})||SHIPPING[0];
  }
  function renderShippingOptions(){
    var sel=$('#ckGov');
    sel.innerHTML=SHIPPING.map(function(s){return '<option value="'+s.id+'">'+(lang==='ar'?s.ar:s.en)+' — '+money(s.price)+'</option>';}).join('');
  }
  function updateCheckoutTotals(){
    if(!$('#ckGov'))return;
    var tt=totals(),s=currentShipping(),note=$('#ckShipNote');
    $('#ckItemsTotal').textContent=money(tt.total);
    $('#ckShip').textContent=money(s.price);
    $('#ckTotal').textContent=money(tt.total+s.price);
    $('#payAmount').textContent=money(s.price);
    note.style.display='';
    note.innerHTML='<strong>'+(lang==='ar'?s.ar:s.en)+'</strong><br />'+I18N[lang].ck_ship_note+money(s.price)+I18N[lang].ck_ship_time+(lang==='ar'?s.timeAr:s.timeEn);
  }

  function renderCart(){
    var tt=totals();var count=cart.reduce(function(s,x){return s+x.qty;},0);
    var badge=$('#cartCount');badge.textContent=count;badge.classList.toggle('is-visible',count>0);
    var box=$('#cartItems');
    if(!cart.length){box.innerHTML='<div class="cart-empty"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/></svg><p>'+I18N[lang].cart_empty+'</p></div>';}
    else{
      box.innerHTML=tt.lines.map(function(x){
        var line=x.line?'<span class="cart-item__line">'+(x.free?'<s>'+money(x.unit)+'</s>'+money(0):money(x.unit))+' × '+(x.qty-x.free)+'</span>':'';
        var gift=x.free?'<span class="cart-item__gift">'+I18N[lang].offer_gift+' × '+x.free+'</span>':'';
        return '<div class="cart-item"><img class="cart-item__img" src="'+(x.p.image||'')+'" alt="" /><div class="cart-item__info"><div class="cart-item__name">'+t(x.p.name)+'</div><div class="cart-item__price">'+money(x.unit)+'</div><div class="cart-item__qty">'+I18N[lang].cart_qty+': '+x.qty+'</div>'+line+gift+'<button type="button" class="cart-item__remove" data-remove="'+x.p.id+'">'+I18N[lang].cart_remove+'</button></div></div>';
      }).join('');
    }
    $('#cartTotal').textContent=money(tt.total);
    $('#cartSavings').textContent=tt.saving>0?(I18N[lang].offer_saving+' '+money(tt.saving)):'';
    updateCheckoutTotals();
  }

  function renderAll(){applyI18n();renderOfferBanner();renderPromises();renderReviews();renderCategories();renderFilters();renderProducts();renderShippingOptions();renderCart();observeReveals();}

  function initReviewsCarousel(){
    var track=$('#reviewsTrack');if(!track||!track.children.length)return;
    var offset=0,last=0;
    function step(ts){
      if(!last)last=ts;
      var dt=Math.min(50,ts-last);last=ts;
      offset+=dt*0.03;
      var first=track.firstElementChild;
      if(first){
        var w=(first.offsetWidth||310)+22,guard=0;
        while(first&&offset>=w&&guard++<20){offset-=w;track.appendChild(first);first=track.firstElementChild;}
      }
      track.style.transform='translateX('+(-offset)+'px)';
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function showToast(text){var el=$('#toast');el.textContent=text;el.classList.add('is-visible');clearTimeout(showToast._t);showToast._t=setTimeout(function(){el.classList.remove('is-visible');},2600);}
  function addToCart(id){var v=Number(id);var item=cart.find(function(x){return x.id===v;});if(item)item.qty++;else cart.push({id:v,qty:1});save(K.cart,cart);renderCart();showToast(I18N[lang].toast_added);}
  function syncBodyLock(){document.body.style.overflow=($('#mobileMenu').classList.contains('is-open')||$('#cartDrawer').classList.contains('is-open')||$('#checkoutModal').classList.contains('is-open'))?'hidden':'';}
  function toggleMenu(open){$('#menuBtn').classList.toggle('is-open',open);$('#menuBtn').setAttribute('aria-expanded',String(open));$('#mobileMenu').classList.toggle('is-open',open);$('#mobileMenu').setAttribute('aria-hidden',String(!open));syncBodyLock();}
  function toggleCart(open){$('#cartDrawer').classList.toggle('is-open',open);$('#cartOverlay').classList.toggle('is-open',open);$('#cartDrawer').setAttribute('aria-hidden',String(!open));syncBodyLock();}
  function toggleCheckout(open){$('#checkoutModal').classList.toggle('is-open',open);$('#checkoutModal').setAttribute('aria-hidden',String(!open));if(open){$('#checkoutFormWrap').style.display='';$('#checkoutPayment').style.display='none';$('#checkoutSuccess').style.display='none';$('#payError').textContent='';}syncBodyLock();}

  function setLanguage(next){lang=next;try{localStorage.setItem(K.lang,lang);}catch(e){}renderAll();}

  function init(){
    loadAll();renderAll();initReviewsCarousel();$('#year').textContent=new Date().getFullYear();
    idbGet('products',function(full){if(Array.isArray(full)&&full.length){products=full;renderProducts();renderCart();}});
    idbGet('orders',function(full){if(Array.isArray(full)&&full.length){orders=full;}});
    flushOrderQueue();
    loadProductsFromSheet();
    renderMarquee();

    $$('.lang-switch__btn').forEach(function(b){b.addEventListener('click',function(){var n=b.getAttribute('data-lang');if(n!==lang)setLanguage(n);});});

    document.addEventListener('click',function(e){
      var thumb=e.target.closest('[data-gallery]');
      if(thumb){
        var card=thumb.closest('.product-card');
        if(card){
          var main=card.querySelector('[data-main]');
          var prod=products.find(function(x){return x.id===Number(thumb.getAttribute('data-pid'));});
          var src=prod&&prod.images?prod.images[Number(thumb.getAttribute('data-ix'))]:null;
          if(main&&src)main.src=src;
          $$('.product-card__thumb',card).forEach(function(x){x.classList.remove('is-active');});
          thumb.classList.add('is-active');
        }
        return;
      }
      var add=e.target.closest('[data-add]');if(add){addToCart(add.getAttribute('data-add'));return;}
      var rem=e.target.closest('[data-remove]');if(rem){cart=cart.filter(function(x){return x.id!==Number(rem.getAttribute('data-remove'));});save(K.cart,cart);renderCart();return;}
      var filt=e.target.closest('#filters [data-filter]');if(filt){activeFilter=filt.getAttribute('data-filter');renderFilters();renderProducts();return;}
      var catLink=e.target.closest('.category-card[data-filter]');if(catLink){activeFilter=catLink.getAttribute('data-filter');renderFilters();renderProducts();return;}
    });

    window.addEventListener('scroll',function(){var r=document.documentElement;var max=r.scrollHeight-r.clientHeight;$('#scrollProgress').style.width=(max>0?(r.scrollTop/max)*100:0)+'%';$('#header').classList.toggle('is-scrolled',r.scrollTop>30);},{passive:true});

    $('#menuBtn').addEventListener('click',function(){toggleMenu(!$('#mobileMenu').classList.contains('is-open'));});
    $$('.mobile-menu__link').forEach(function(a){a.addEventListener('click',function(){toggleMenu(false);});});
    $('#cartBtn').addEventListener('click',function(){toggleCart(true);});
    $('#cartClose').addEventListener('click',function(){toggleCart(false);});
    $('#cartOverlay').addEventListener('click',function(){toggleCart(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){toggleCart(false);toggleMenu(false);toggleCheckout(false);}});

    $('#checkoutBtn').addEventListener('click',function(){if(!cart.length){showToast(I18N[lang].cart_empty);return;}toggleCart(false);toggleCheckout(true);});
    $('#checkoutClose').addEventListener('click',function(){toggleCheckout(false);});
    $('#checkoutDone').addEventListener('click',function(){toggleCheckout(false);});

    $('#ckGov').addEventListener('change',updateCheckoutTotals);
    $('#payClose').addEventListener('click',function(){toggleCheckout(false);});

    $$('.pay-choice').forEach(function(btn){
      btn.addEventListener('click',function(){
        payMethod=btn.getAttribute('data-pay');
        $$('.pay-choice').forEach(function(b){b.classList.toggle('is-selected',b===btn);});
        $('#proofField').style.display=(payMethod==='cash')?'':'none';
        $('#payError').textContent='';
      });
    });
    $('#payProof').addEventListener('change',function(){
      var f=this.files&&this.files[0];if(!f)return;
      var r=new FileReader();r.onload=function(ev){$('#payPreview').src=ev.target.result;$('#payPreview').style.display='';};r.readAsDataURL(f);
    });

    $('#checkoutForm').addEventListener('submit',function(e){
      e.preventDefault();
      var name=$('#ckName').value.trim(),phone=$('#ckPhone').value.trim();
      if(!name||!phone){showToast(I18N[lang].ck_invalid);return;}
      var tt=totals(),s=currentShipping();
      pendingOrder={
        customer:{name:name,phone:phone,email:$('#ckEmail').value.trim(),address:$('#ckAddress').value.trim(),notes:$('#ckNotes').value.trim()},
        items:tt.lines.map(function(x){return {id:x.p.id,name:t(x.p.name),price:x.unit,qty:x.qty,free:x.free,line:x.line};}),
        subtotal:tt.lines.reduce(function(s2,x){return s2+x.qty*(Number(x.p.price)||0);},0),
        discount:tt.saving,itemsTotal:tt.total,governorate:s.ar,governorateEn:s.en,deliveryTime:s.timeAr,deliveryTimeEn:s.timeEn,shipping:s.price,total:tt.total+s.price
      };
      payMethod='';$$('.pay-choice').forEach(function(b){b.classList.remove('is-selected');});
      $('#proofField').style.display='none';$('#payProof').value='';$('#payPreview').style.display='none';$('#payError').textContent='';
      $('#checkoutFormWrap').style.display='none';$('#checkoutPayment').style.display='';
      updateCheckoutTotals();
    });

    $('#confirmPaymentBtn').addEventListener('click',function(){
      if(!payMethod){$('#payError').textContent=I18N[lang].pay_select;return;}
      var proof='';
      if(payMethod==='cash'){
        if(!($('#payProof').files&&$('#payProof').files.length)){$('#payError').textContent=I18N[lang].pay_need_proof;return;}
        proof=$('#payPreview').src||'';
      }
      if(!pendingOrder)return;
      pendingOrder.id='VLR-'+Date.now();pendingOrder.date=new Date().toISOString();pendingOrder.status='new';
      pendingOrder.payment={method:payMethod,proof:proof,status:'pending'};
      orders.unshift(pendingOrder);saveOrders(orders);sendOrderToSheet(pendingOrder);
      cart=[];save(K.cart,cart);renderCart();
      $('#orderNumber').textContent=I18N[lang].ck_order_no+': '+pendingOrder.id;
      $('#checkoutPayment').style.display='none';$('#checkoutSuccess').style.display='';
      $('#checkoutForm').reset();pendingOrder=null;payMethod='';
    });

    // customer reviews scroll forever via CSS marquee — see .reviews__track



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

    var finished=false;function done(){if(finished)return;finished=true;setTimeout(function(){$('#preloader').classList.add('is-done');},350);}
    window.addEventListener('load',done);setTimeout(done,2500);
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
