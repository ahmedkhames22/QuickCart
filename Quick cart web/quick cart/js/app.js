// js/app.js
// حماية مبكرة: اذا لم يُسجّل المستخدم دخول ويزور index/register/login/checkout يسمح، وإلا redirect
(function protect(){
  try {
    const u = JSON.parse(localStorage.getItem('quickcart_user'));
    // allow public pages to handle themselves
    const publicPages = ['login.html','register.html','checkout.html'];
    const current = location.pathname.split('/').pop();
    if(!u || !u.email) {
      if(!publicPages.includes(current)) {
        window.location.replace('login.html');
      }
    }
  } catch(e){
    const current = location.pathname.split('/').pop();
    if(!['login.html','register.html','checkout.html'].includes(current)) {
      window.location.replace('login.html');
    }
  }
})();

/* ===== بيانات المنتجات (name_ar/name_en و desc_ar/desc_en) ===== */
const productsData = [
  {id:1, name_ar:'سماعات بلوتوث لاسلكية', name_en:'Wireless Bluetooth Headphones', desc_ar:'جودة صوت ممتازة وميكروفون مدمج', desc_en:'Great sound quality with built-in mic', price:750, img:'images/p1.jpg'},
  {id:2, name_ar:'تيشيرت قطني أسود', name_en:'Black Cotton T-Shirt', desc_ar:'مقاسات مختلفة، خامة ناعمة', desc_en:'Various sizes, soft fabric', price:199, img:'images/p2.jpg'},
  {id:3, name_ar:'ماوس ألعاب RGB', name_en:'RGB Gaming Mouse', desc_ar:'دقة عالية ومفاتيح سريعة', desc_en:'High precision with fast switches', price:420, img:'images/p3.jpg'},
  {id:4, name_ar:'حامل موبايل مكتبي', name_en:'Desktop Phone Stand', desc_ar:'قابل للتعديل ومتين', desc_en:'Adjustable and sturdy', price:120, img:'images/p4.jpg'},
  {id:5, name_ar:'قارورة ماء ستانلس ستيل', name_en:'Stainless Steel Water Bottle', desc_ar:'تعزل الحرارة وتناسب الرياضة', desc_en:'Keeps drinks hot/cold, sport-friendly', price:260, img:'images/p5.jpg'},
  {id:6, name_ar:'حقيبة ظهر بسيطة', name_en:'Simple Backpack', desc_ar:'جيوب متعددة ومريحة للظهر', desc_en:'Multiple pockets and comfortable', price:520, img:'images/p6.jpg'}
];

/* ===== حالة التطبيق ===== */
let state = {
  products: productsData.slice(),
  cart: []
};

/* ===== مساعدات صغيرة ===== */
const qs = (s)=> document.querySelector(s);
const qsa = (s)=> Array.from(document.querySelectorAll(s));
const formatPrice = (n)=> {
  // Price formatted based on locale (ar-EG keeps ج.م)
  try { return n.toLocaleString('ar-EG') + ' ج.م'; } catch(e){ return n + ' ج.م'; }
};

/* ===== i18n helpers (expect window.__QC_LANG present) ===== */
function getLang(){ return (window.__QC_LANG && window.__QC_LANG.getLang) ? window.__QC_LANG.getLang() : 'ar'; }
function t(key){ return (window.__QC_LANG && window.__QC_LANG.t) ? window.__QC_LANG.t(key) : key; }

/* ===== عرض المنتجات ===== */
function renderProducts(list){
  const container = qs('#products');
  if(!container) return;
  container.innerHTML = '';
  const lang = getLang();

  list.forEach(p=>{
    const title = (lang === 'ar') ? p.name_ar : p.name_en;
    const desc = (lang === 'ar') ? (p.desc_ar || '') : (p.desc_en || '');
    const addText = t('addBtn');
    const detailsText = t('detailsBtn');

    const card = document.createElement('article');
    card.className = 'product';
    card.innerHTML = `
      <img src="${p.img}" alt="${escapeHtml(title)}">
      <div class="product-body">
        <h3>${escapeHtml(title)}</h3>
        <div class="small-muted" style="font-size:13px">${escapeHtml(desc)}</div>
        <div class="price-row">
          <div class="price">${formatPrice(p.price)}</div>
          <div>
            <button class="btn add" data-id="${p.id}">${escapeHtml(addText)}</button>
            <button class="btn secondary details" data-id="${p.id}">${escapeHtml(detailsText)}</button>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  // نص عدد المنتجات
  const suffix = (getLang() === 'ar') ? t('productsCountSuffix') : t('productsCountSuffix');
  if(qs('#productsCount')) qs('#productsCount').textContent = `${list.length}${suffix}`;

  // ربط الأحداث
  qsa('.product .add').forEach(b => b.addEventListener('click', (e)=> addToCart(Number(e.currentTarget.dataset.id))));
  qsa('.product .details').forEach(b => b.addEventListener('click', (e)=>{
    const id = Number(e.currentTarget.dataset.id);
    const p = state.products.find(x=>x.id===id);
    const title = (getLang() === 'ar') ? p.name_ar : p.name_en;
    const desc = (getLang() === 'ar') ? (p.desc_ar || '') : (p.desc_en || '');
    alert(`${title}\n\n${desc}\n\n${formatPrice(p.price)}`);
  }));
}

/* ===== إدارة العربة ===== */
function addToCart(id){
  const found = state.cart.find(i=>i.id===id);
  if(found) found.qty++;
  else state.cart.push({id,qty:1});
  saveAndRenderCart();
  flashBtn(id);
}
function removeFromCart(id){ 
  state.cart = state.cart.filter(i=>i.id!==id); 
  saveAndRenderCart(); 
}
function changeQty(id,delta){ 
  const it = state.cart.find(i=>i.id===id); 
  if(!it) return; 
  it.qty += delta; 
  if(it.qty<1) removeFromCart(id); 
  else saveAndRenderCart();
}
function cartItemsDetailed(){ 
  return state.cart.map(ci => { 
    const prod = state.products.find(p=>p.id===ci.id); 
    return {...prod, qty:ci.qty, lineTotal: prod.price * ci.qty}; 
  }); 
}
function subtotalValue(){ 
  return cartItemsDetailed().reduce((s,i)=>s+i.lineTotal,0); 
}

/* ===== helper: حفظ العربة + إعادة الرسم ===== */
function saveAndRenderCart(){
  try {
    localStorage.setItem('quickcart_cart', JSON.stringify(state.cart));
  } catch(e){
    console.error('Failed to save cart', e);
  }
  renderCart();
}

/* ===== عرض العربة ===== */
function renderCart(){
  const list = qs('#cartList');
  if(!list) return;
  list.innerHTML = '';
  const items = cartItemsDetailed();

  if(items.length === 0){
    list.innerHTML = `<div class="empty"><div style="font-size:36px">🛒</div><div>${escapeHtml(t('cartEmpty'))}</div><div class="small-muted">${escapeHtml(t('cartEmptySub'))}</div></div>`;
    if(qs('#subtotal')) qs('#subtotal').textContent = formatPrice(0);
    return;
  }

  items.forEach(it=>{
    const title = (getLang() === 'ar') ? it.name_ar : it.name_en;
    const node = document.createElement('div');
    node.className = 'cart-item';
    node.innerHTML = `
      <img src="${it.img}" alt="${escapeHtml(title)}">
      <div class="meta">
        <h4>${escapeHtml(title)}</h4>
        <div class="small-muted" style="font-size:13px">${formatPrice(it.price)} ${escapeHtml(t('qtyTimes'))} ${it.qty} = <strong>${formatPrice(it.lineTotal)}</strong></div>
        <div style="margin-top:8px;display:flex;gap:10px;align-items:center">
          <div class="qty">
            <button class="dec" data-id="${it.id}">−</button>
            <div style="min-width:28px;text-align:center">${it.qty}</div>
            <button class="inc" data-id="${it.id}">+</button>
          </div>
          <button class="btn secondary remove" data-id="${it.id}">${escapeHtml(t('removeBtn'))}</button>
        </div>
      </div>
    `;
    list.appendChild(node);
  });

  // ربط أزرار الكمية والحذف
  qsa('.cart-item .inc').forEach(b=>b.addEventListener('click', e=> changeQty(Number(e.currentTarget.dataset.id),1)));
  qsa('.cart-item .dec').forEach(b=>b.addEventListener('click', e=> changeQty(Number(e.currentTarget.dataset.id),-1)));
  qsa('.cart-item .remove').forEach(b=>b.addEventListener('click', e=> removeFromCart(Number(e.currentTarget.dataset.id))));

  if(qs('#subtotal')) qs('#subtotal').textContent = formatPrice(subtotalValue());
}

/* ===== تحديث النصوص الثابتة عند تغيير اللغة ===== */
function updateStaticTexts(){
  const siteTitleEl = qs('#siteTitle'); if(siteTitleEl) siteTitleEl.textContent = t('siteTitle');
  const searchEl = qs('#search'); if(searchEl) searchEl.placeholder = t('searchPlaceholder');
  const cartTitle = qs('#cartTitle'); if(cartTitle) cartTitle.textContent = t('cartTitle');
  const prodAvail = qs('#productsAvailable'); if(prodAvail) prodAvail.textContent = t('productsAvailable');
  const checkoutBtn = qs('#checkoutBtn'); if(checkoutBtn) checkoutBtn.textContent = t('checkoutBtn');
  const subtotalNote = qs('#subtotalNote'); if(subtotalNote) subtotalNote.textContent = t('subtotalNote');

  // اسم المستخدم في الهيدر
  try {
    const u = JSON.parse(localStorage.getItem('quickcart_user')||'{}');
    const userNameEl = qs('#userName');
    if(userNameEl) userNameEl.textContent = u.name || u.email || '';
  } catch(e){}

  // أعد رسم القوائم لأن بها نصوص تعتمد على اللغة
  renderProducts(state.products);
  renderCart();
}

/* ===== البحث وزر المسح ===== */
document.addEventListener('DOMContentLoaded', ()=>{
  const searchEl = qs('#search');
  const clearBtn = qs('#clearSearch');

  // clear handler robust
  const clearHandler = (e) => {
    if(e && typeof e.preventDefault === 'function') e.preventDefault();
    if(searchEl){
      searchEl.value = '';
      searchEl.dispatchEvent(new Event('input', { bubbles: true }));
      try { searchEl.focus(); } catch(_){}
    }
    if(typeof renderProducts === 'function' && state && state.products) renderProducts(state.products);
  };
  if(clearBtn) clearBtn.addEventListener('click', clearHandler);

  if(searchEl){
    searchEl.addEventListener('input', (e)=>{
      const q = e.target.value.trim().toLowerCase();
      const filtered = state.products.filter(p => {
        const title_ar = p.name_ar.toLowerCase();
        const title_en = p.name_en.toLowerCase();
        const desc_ar = (p.desc_ar||'').toLowerCase();
        const desc_en = (p.desc_en||'').toLowerCase();
        return title_ar.includes(q) || title_en.includes(q) || desc_ar.includes(q) || desc_en.includes(q);
      });
      renderProducts(filtered);
    });
  }

  // load & initial render
  loadFromStorage();
  renderProducts(state.products);
  renderCart();

  // checkout: حفظ العربة ثم redirect
  const checkoutBtn = qs('#checkoutBtn');
  if(checkoutBtn){
    checkoutBtn.addEventListener('click', ()=>{
      if(subtotalValue() === 0){ alert(t('cartEmpty')); return; }
      try { localStorage.setItem('quickcart_cart', JSON.stringify(state.cart)); } catch(e){}
      window.location.href = 'checkout.html';
    });
  }

  // logout
  const logoutBtn = qs('#logoutBtn');
  if(logoutBtn) logoutBtn.addEventListener('click', ()=>{
    localStorage.removeItem('quickcart_user');
    // optional: localStorage.removeItem('quickcart_cart');
    window.location.href = 'login.html';
  });

  // initial static texts
  updateStaticTexts();
});

/* ===== استمع لتغيير اللغة (i18n) ===== */
document.addEventListener('langchange', ()=> updateStaticTexts());

/* ===== localStorage helpers ===== */
function loadFromStorage(){
  try { 
    const raw = localStorage.getItem('quickcart_cart'); 
    if(raw) state.cart = JSON.parse(raw); 
  } catch(e){}
  // ensure state.products exists
  if(!state.products || !state.products.length) state.products = productsData.slice();
}

/* ===== small UI nicety ===== */
function flashBtn(id){
  const b = document.querySelector(`.product .add[data-id="${id}"]`);
  if(!b) return;
  b.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:220});
}

/* ===== utility: escape HTML to avoid injection in alerts/innerHTML */ 
function escapeHtml(str){
  if(!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
