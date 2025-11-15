// js/i18n.js
(function(){
const translations = {
  en: {
    siteTitle: 'Quick Cart',
    searchPlaceholder: 'Search products...',
    productsAvailable: 'Available products',
    productsCountSuffix: ' product(s)',
    addBtn: 'Add',
    detailsBtn: 'Details',
    cartTitle: 'Shopping Cart',
    cartEmpty: 'Your cart is empty',
    cartEmptySub: 'Add items from the products list',
    subtotalLabel: 'Subtotal',
    subtotalNote: 'Estimated taxes included',
    checkoutBtn: 'Checkout',
    logout: 'Logout',
    login_title: 'Sign in',
    authSub: 'Enter your account or register a new one',
    register_title: 'Create account',
    email: 'Email',
    password: 'Password',
    name: 'Full name',
    registerBtn: 'Register',
    loginBtn: 'Sign in',
    demoBtn: 'Quick demo',
    payNow: 'Pay now',
    cancel: 'Cancel',
    orderSummary: 'Order summary',
    cardNameLabel: 'Cardholder name',
    cardNamePlaceholder: 'Name as on card',
    cardNumberLabel: 'Card number',
    cardNumberPlaceholder: 'xxxx xxxx xxxx xxxx',
    expLabel: 'Expiry (MM/YY)',
    cvcLabel: 'CVC',
    removeBtn: 'Remove',
    qtyTimes: '×' // if need reuse
  },
  ar: {
    siteTitle: 'Quick Cart',
    searchPlaceholder: 'ابحث عن منتج...',
    productsAvailable: 'المنتجات المتاحة',
    productsCountSuffix: ' منتج',
    addBtn: 'أضف',
    detailsBtn: 'تفاصيل',
    cartTitle: 'عربة التسوق',
    cartEmpty: 'العربة فارغة',
    cartEmptySub: 'أضف منتجات من القائمة',
    subtotalLabel: 'الإجمالي',
    subtotalNote: 'شامل الضريبة (تقديري)',
    checkoutBtn: 'إتمام الشراء',
    logout: 'تسجيل خروج',
    login_title: 'تسجيل الدخول',
    authSub: 'ادخل بيانات حسابك أو سجّل حساب جديد',
    register_title: 'إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    name: 'الاسم الكامل',
    registerBtn: 'سجّل حساب',
    loginBtn: 'دخول',
    demoBtn: 'تجربة سريعة',
    payNow: 'ادفع الآن',
    cancel: 'الإلغاء والعودة',
    orderSummary: 'ملخص الطلب',
    cardNameLabel: 'اسم صاحب البطاقة',
    cardNamePlaceholder: 'اسم كما على البطاقة',
    cardNumberLabel: 'رقم البطاقة',
    cardNumberPlaceholder: 'xxxx xxxx xxxx xxxx',
    expLabel: 'تاريخ الانتهاء (MM/YY)',
    cvcLabel: 'CVC',
    removeBtn: 'حذف',
    qtyTimes: '×'
  }
};

  const saved = localStorage.getItem('quickcart_lang');
  let lang = saved || (navigator.language && navigator.language.startsWith('en') ? 'en' : 'ar');

  function applyDirection(l){
    const html = document.documentElement;
    if(l === 'ar'){ html.setAttribute('dir','rtl'); html.setAttribute('lang','ar'); }
    else { html.setAttribute('dir','ltr'); html.setAttribute('lang','en'); }
    html.classList.toggle('is-rtl', l === 'ar');
    html.classList.toggle('is-ltr', l === 'en');
  }

  function t(key){
    return (translations[lang] && translations[lang][key]) ? translations[lang][key] : key;
  }

  function setLang(newLang){
    if(!['ar','en'].includes(newLang)) return;
    lang = newLang;
    localStorage.setItem('quickcart_lang', lang);
    applyDirection(lang);
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    const btn = document.getElementById('langToggleBtn');
    if(btn) btn.textContent = lang === 'ar' ? 'EN' : 'ع';
  }

  function injectToggle(){
    const header = document.querySelector('header') || document.body;
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.gap = '8px';
    wrapper.style.alignItems = 'center';

    const btn = document.createElement('button');
    btn.id = 'langToggleBtn';
    btn.className = 'btn secondary';
    btn.style.padding = '8px 10px';
    btn.style.minWidth = '44px';
    btn.textContent = lang === 'ar' ? 'EN' : 'ع';
    btn.title = 'Toggle language';
    btn.addEventListener('click', ()=> setLang(lang === 'ar' ? 'en' : 'ar'));

    wrapper.appendChild(btn);
    if(document.querySelector('header')){
      document.querySelector('header').appendChild(wrapper);
    } else {
      document.body.insertBefore(wrapper, document.body.firstChild);
    }
  }

  function init(){
    applyDirection(lang);
    if(document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', injectToggle);
    } else {
      injectToggle();
    }
  }

  window.__QC_LANG = { t, setLang, getLang: ()=> lang };
  init();
})();
