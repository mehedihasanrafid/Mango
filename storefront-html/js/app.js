/**
 * Barendra Aam (বরেন্দ্র আম) — Modern Luxury Storefront Engine
 * Lightweight, dependency-free ES6+ with Flavor Matrix, Toast Notifications,
 * Interactive Timeline, Scroll Reveals, Cart Drawer & Live Telemetry Tracking.
 */

const VARIETIES = [
  {
    id: 'himsagar',
    name_bn: 'হিমসাগর (ক্ষীরশাপাতি)',
    name_en: 'Himsagar (Khirsapat)',
    badge_bn: 'জিআই স্বীকৃত',
    badge_en: 'GI Certified',
    is_gi: true,
    harvest_bn: '৩০ মে থেকে',
    harvest_en: 'From May 30',
    phase: 'early',
    img: 'images/sliced-himsagar-mango.jpg',
    desc_bn: 'রাজশাহীর গর্ব জিআই সনদপ্রাপ্ত আম। মধুর মতো তীব্র মিষ্টতা, গাঢ় সোনালি শাঁস এবং একদমই আঁশ নেই।',
    desc_en: 'Flagship GI-certified Barind fruit. Intense honey sweetness, deep saffron flesh, and zero fiber.',
    flavor: { sweet: 98, aroma: 96, juicy: 94 },
    price_10kg: 1650,
    price_20kg: 3200,
    stock: 65,
    selected_weight: 10
  },
  {
    id: 'gopalbhog',
    name_bn: 'গোপালভোগ',
    name_en: 'Gopalbhog',
    badge_bn: 'মৌসুমের প্রথম স্বাদ',
    badge_en: 'Season Opener',
    is_gi: false,
    harvest_bn: '২২ মে থেকে',
    harvest_en: 'From May 22',
    phase: 'early',
    img: 'images/orchard-tree-mangoes.jpg',
    desc_bn: 'মৌসুমের শুরুর সবচেয়ে অভিজাত ও সুগন্ধি আম। নরম আঁশবিহীন শাঁস ও মনমাতানো ঘ্রাণ।',
    desc_en: 'The aromatic season-opening classic from Rajshahi with smooth, fiberless golden pulp.',
    flavor: { sweet: 92, aroma: 95, juicy: 88 },
    price_10kg: 1500,
    price_20kg: 2900,
    stock: 42,
    selected_weight: 10
  },
  {
    id: 'langra',
    name_bn: 'ল্যাংড়া',
    name_en: 'Langra',
    badge_bn: 'রসের রাজা',
    badge_en: 'Juicy Legend',
    is_gi: false,
    harvest_bn: '১০ জুন থেকে',
    harvest_en: 'From June 10',
    phase: 'peak',
    img: 'images/orchard-basket-mangoes.jpg',
    desc_bn: 'কাগজের মতো পাতলা খোসা, ছোট আঁটি এবং অতুলনীয় টক-মিষ্টি রসালো স্বাদের বিশ্ববিখ্যাত আম।',
    desc_en: 'Paper-thin peel, slender seed, and iconic sweet-tangy juiciness prized in every Dhaka home.',
    flavor: { sweet: 90, aroma: 94, juicy: 99 },
    price_10kg: 1550,
    price_20kg: 3000,
    stock: 50,
    selected_weight: 10
  },
  {
    id: 'amrapali',
    name_bn: 'আম্রপালি',
    name_en: 'Amrapali',
    badge_bn: 'অতিরিক্ত মিষ্টি',
    badge_en: 'Ultra Sweet',
    is_gi: false,
    harvest_bn: '১৫ জুন থেকে',
    harvest_en: 'From June 15',
    phase: 'peak',
    img: 'images/packed-mango-crate.jpg',
    desc_bn: 'গাঢ় কমলা-জাফরানি শাঁস ও উচ্চ প্রাকৃতিক চিনি। প্রতিদিনের পারিবারিক পরিবেশনের জন্য সেরা।',
    desc_en: 'Deep saffron-orange flesh with extraordinary natural sweetness—ideal for daily family servings.',
    flavor: { sweet: 99, aroma: 88, juicy: 90 },
    price_10kg: 1500,
    price_20kg: 2900,
    stock: 38,
    selected_weight: 10
  },
  {
    id: 'fazli',
    name_bn: 'ফজলি',
    name_en: 'Fazli',
    badge_bn: 'জিআই ঐতিহ্য',
    badge_en: 'GI Heritage',
    is_gi: true,
    harvest_bn: '১৫ জুন থেকে',
    harvest_en: 'From June 15',
    phase: 'peak',
    img: 'images/orchard-tree-mangoes.jpg',
    desc_bn: 'বিশাল আকারের ঐতিহ্যবাহী জিআই স্বীকৃত আম। পারিবারিক ভোজ ও কর্পোরেট উপহারের জন্য অনন্য।',
    desc_en: 'Grand heritage GI-certified Rajshahi fruit built for family feasts and executive gifting.',
    flavor: { sweet: 88, aroma: 86, juicy: 92 },
    price_10kg: 1400,
    price_20kg: 2700,
    stock: 30,
    selected_weight: 10
  },
  {
    id: 'gourmati',
    name_bn: 'গৌরমতি ও বারি-৪',
    name_en: 'Gourmati & BARI-4',
    badge_bn: 'জুলাই স্পেশাল',
    badge_en: 'Late July Gem',
    is_gi: false,
    harvest_bn: '৫ – ১৫ জুলাই',
    harvest_en: 'July 5 – 15',
    phase: 'late',
    img: 'images/sliced-himsagar-mango.jpg',
    desc_bn: 'মৌসুমের শেষ দিকের প্রিমিয়াম ডেজার্ট আম। বর্ষার দিনেও তাজা রাজশাহীর মধুমিষ্টি স্বাদ।',
    desc_en: 'Prized late-season dessert cultivars extending pure Barind sweetness deep into July.',
    flavor: { sweet: 96, aroma: 91, juicy: 93 },
    price_10kg: 1800,
    price_20kg: 3500,
    stock: 24,
    selected_weight: 10
  }
];

const CALENDAR_RECORDS = [
  { variety_bn: 'গুটি আম (আগাম)', variety_en: 'Guti (Local Early)', date_bn: '১৫ মে, ২০২৬', date_en: 'May 15, 2026', phase: 'early', target: 'gopalbhog', trait_bn: 'মৌসুমের প্রথম আগাম আম', trait_en: 'First local Barind harvest' },
  { variety_bn: 'গোপালভোগ', variety_en: 'Gopalbhog', date_bn: '২২ মে, ২০২৬', date_en: 'May 22, 2026', phase: 'early', target: 'gopalbhog', trait_bn: 'সুগন্ধি ও আঁশমুক্ত শাঁস', trait_en: 'Aromatic & fiberless favorite' },
  { variety_bn: 'রানীপছন্দ ও লক্ষ্মণভোগ', variety_en: 'Ranipasand', date_bn: '২৫ মে, ২০২৬', date_en: 'May 25, 2026', phase: 'early', target: 'gopalbhog', trait_bn: 'আগাম ঐতিহ্যবাহী জাত', trait_en: 'Sweet early orchard heritage' },
  { variety_bn: 'হিমসাগর / ক্ষীরশাপাতি', variety_en: 'Himsagar (GI)', date_bn: '৩০ মে, ২০২৬', date_en: 'May 30, 2026', phase: 'early', target: 'himsagar', trait_bn: 'জিআই স্বীকৃত সেরা স্বাদ', trait_en: 'Flagship GI-certified mango' },
  { variety_bn: 'ল্যাংড়া', variety_en: 'Langra', date_bn: '১০ জুন, ২০২৬', date_en: 'June 10, 2026', phase: 'peak', target: 'langra', trait_bn: 'পাতলা খোসা ও রসালো ফ্লেভার', trait_en: 'Thin skin, iconic juicy taste' },
  { variety_bn: 'আম্রপালি ও ফজলি', variety_en: 'Amrapali & Fazli', date_bn: '১৫ জুন, ২০২৬', date_en: 'June 15, 2026', phase: 'peak', target: 'amrapali', trait_bn: 'জাফরানি শাঁস ও জিআই ফজলি', trait_en: 'Deep saffron & GI Fazli' },
  { variety_bn: 'বারি আম-৪ ও আশ্বিনা', variety_en: 'BARI-4 & Ashwina', date_bn: '৫ জুলাই, ২০২৬', date_en: 'July 5, 2026', phase: 'late', target: 'gourmati', trait_bn: 'উচ্চফলনশীল নাবি জাত', trait_en: 'Fleshy late-summer variety' },
  { variety_bn: 'গৌরমতি', variety_en: 'Gourmati', date_bn: '১৫ জুলাই, ২০২৬', date_en: 'July 15, 2026', phase: 'late', target: 'gourmati', trait_bn: 'জুলাইয়ের প্রিমিয়াম ডেজার্ট আম', trait_en: 'Ultra-sweet July dessert mango' }
];

const HERO_SLIDES = [
  {
    img: 'images/sliced-himsagar-mango.jpg',
    tag_bn: 'ধাপ ০১ • জিআই ক্ষীরশাপাতি',
    tag_en: 'Step 01 • GI Khirsapat',
    caption_bn: 'গাঢ় সোনালি আঁশমুক্ত শাঁস এবং মধুর মতো প্রাকৃতিক মিষ্টি রসে ভরপুর খাঁটি জিআই হিমসাগর।',
    caption_en: 'Deep golden fiberless flesh bursting with honey-sweet natural nectar.',
    metricVal: '21.5°',
    metricLbl: 'BRIX SWEET'
  },
  {
    img: 'images/orchard-basket-mangoes.jpg',
    tag_bn: 'ধাপ ০২ • ভোরের সংগ্রহ',
    tag_en: 'Step 02 • Dawn Pick',
    caption_bn: 'ভোরের শিশিরভেজা পরিপক্ব আম পরম যত্নে বোঁটাসহ বাঁশের ঝুড়িতে বাছাই করা হচ্ছে।',
    caption_en: 'Dew-fresh ripe mangoes gently gathered at dawn into woven bamboo baskets.',
    metricVal: '05:30',
    metricLbl: 'AM PICKED'
  },
  {
    img: 'images/orchard-tree-mangoes.jpg',
    tag_bn: 'ধাপ ০৩ • গাছে পরিপক্ব',
    tag_en: 'Step 03 • Tree Matured',
    caption_bn: 'কোনো কার্বাইড নয়—রাজশাহীর বরেন্দ্র রোদে গাছে থেকেই প্রাকৃতিকভাবে পরিপক্ব হওয়া আম।',
    caption_en: 'Zero chemicals—naturally sun-matured on historic Barind trees.',
    metricVal: '0.0%',
    metricLbl: 'CARBIDE'
  },
  {
    img: 'images/packed-mango-crate.jpg',
    tag_bn: 'ধাপ ০৪ • নিরাপদ ক্যারেট',
    tag_en: 'Step 04 • Safe Crate',
    caption_bn: 'ফুড-গ্রেড কাগজে মোড়ানো বাতাস চলাচলযোগ্য ১০ ও ২০ কেজির ক্যারেটে ঢাকা ডেলিভারি।',
    caption_en: 'Ventilated, paper-cushioned 10kg & 20kg crates engineered for Dhaka transit.',
    metricVal: '24–48h',
    metricLbl: 'TO DHAKA'
  }
];

const KNOWN_ORDERS = {
  'BA-8512': {
    code: 'BA-8512',
    trk: 'TRK-98041',
    customer: 'Tanvir Ahmed',
    variety: 'হিমসাগর (ক্ষীরশাপাতি) — ২০ কেজি ক্যারেট',
    zone: 'Dhanmondi / Mohammadpur, Dhaka',
    stage: 2,
    courier: 'Steadfast Express',
    updated: 'আজ সকাল ০৮:৩০'
  },
  'TRK-98041': {
    code: 'BA-8512',
    trk: 'TRK-98041',
    customer: 'Tanvir Ahmed',
    variety: 'হিমসাগর (ক্ষীরশাপাতি) — ২০ কেজি ক্যারেট',
    zone: 'Dhanmondi / Mohammadpur, Dhaka',
    stage: 2,
    courier: 'Steadfast Express',
    updated: 'আজ সকাল ০৮:৩০'
  },
  'BA-8511': {
    code: 'BA-8511',
    trk: 'TRK-98039',
    customer: 'Nusrat Jahan',
    variety: 'ল্যাংড়া — ১০ কেজি ক্যারেট',
    zone: 'Gulshan / Banani, Dhaka',
    stage: 3,
    courier: 'Own Refrigerated Van',
    updated: 'গতকাল বিকাল ০৪:১৫'
  }
};

const state = {
  lang: 'bn',
  cart: [],
  varietyFilter: 'all',
  calendarPhase: 'all',
  heroIndex: 0
};

// Keep a copy of the original checkout form HTML so reopening after success works cleanly
let originalCheckoutHTML = '';

document.addEventListener('DOMContentLoaded', () => {
  const modalBody = document.getElementById('checkoutModalContent');
  if (modalBody) originalCheckoutHTML = modalBody.innerHTML;

  renderVarieties();
  renderCalendar();
  executeTracking('BA-8512');
  initHeroStage();
  initFilters();
  initScrollEffects();
  updateCartUI();
});

// --- Scroll Reveal & Floating Navbar ---
function initScrollEffects() {
  const navWrapper = document.getElementById('navWrapper');
  window.addEventListener('scroll', () => {
    if (navWrapper) {
      navWrapper.classList.toggle('scrolled', window.scrollY > 36);
    }
  }, { passive: true });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// --- Toast Notification ---
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-dot">✓</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(30px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// --- Hero Interactive Stage ---
function initHeroStage() {
  const thumbs = document.querySelectorAll('.stage-thumb');
  thumbs.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-slide'));
      setHeroSlide(idx);
    });
  });
}

function setHeroSlide(idx) {
  state.heroIndex = idx;
  const slide = HERO_SLIDES[idx];
  const isBn = state.lang === 'bn';

  document.querySelectorAll('.stage-thumb').forEach((b, i) => {
    b.classList.toggle('active', i === idx);
  });

  const img = document.getElementById('heroMainImg');
  if (img) {
    img.style.opacity = '0.4';
    setTimeout(() => {
      img.src = slide.img;
      img.style.opacity = '1';
    }, 140);
  }

  const tag = document.getElementById('heroFloatingTag');
  const cap = document.getElementById('heroSlideCaption');
  const mVal = document.getElementById('heroMetricVal');
  const mLbl = document.getElementById('heroMetricLbl');

  if (tag) tag.textContent = isBn ? slide.tag_bn : slide.tag_en;
  if (cap) cap.textContent = isBn ? slide.caption_bn : slide.caption_en;
  if (mVal) mVal.textContent = slide.metricVal;
  if (mLbl) mLbl.textContent = slide.metricLbl;
}

// --- Render Boutique Mango Catalog ---
function renderVarieties() {
  const grid = document.getElementById('varietyGrid');
  if (!grid) return;

  const isBn = state.lang === 'bn';
  const list = VARIETIES.filter(v => {
    if (state.varietyFilter === 'all') return true;
    if (state.varietyFilter === 'gi') return v.is_gi;
    return v.phase === state.varietyFilter;
  });

  grid.innerHTML = list.map(v => {
    const name = isBn ? v.name_bn : v.name_en;
    const badge = isBn ? v.badge_bn : v.badge_en;
    const harvest = isBn ? v.harvest_bn : v.harvest_en;
    const desc = isBn ? v.desc_bn : v.desc_en;
    const w = v.selected_weight || 10;
    const price = w === 10 ? v.price_10kg : v.price_20kg;
    const savings = (v.price_10kg * 2) - v.price_20kg;

    return `
      <article class="product-card" data-variety-card="${v.id}">
        <div class="product-media">
          <img src="${v.img}" alt="${name}" loading="lazy">
          <div class="product-badges">
            <span class="pill-gi">${badge}</span>
            <span class="pill-stock">${isBn ? `${v.stock} ক্যারেট বাকি` : `${v.stock} crates left`}</span>
          </div>
          <span class="pill-harvest">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
            ${harvest}
          </span>
        </div>

        <div class="product-body">
          <h3 class="product-title">${name}</h3>
          <p class="product-desc">${desc}</p>

          <!-- Flavor Matrix -->
          <div class="flavor-matrix">
            <div class="flavor-stat">
              <div class="flavor-lbl"><span>${isBn ? 'মিষ্টতা' : 'Sweet'}</span><span>${v.flavor.sweet}%</span></div>
              <div class="flavor-bar-bg"><div class="flavor-bar-fill" style="width: ${v.flavor.sweet}%"></div></div>
            </div>
            <div class="flavor-stat">
              <div class="flavor-lbl"><span>${isBn ? 'সুবাস' : 'Aroma'}</span><span>${v.flavor.aroma}%</span></div>
              <div class="flavor-bar-bg"><div class="flavor-bar-fill" style="width: ${v.flavor.aroma}%"></div></div>
            </div>
            <div class="flavor-stat">
              <div class="flavor-lbl"><span>${isBn ? 'রসালো' : 'Juicy'}</span><span>${v.flavor.juicy}%</span></div>
              <div class="flavor-bar-bg"><div class="flavor-bar-fill" style="width: ${v.flavor.juicy}%"></div></div>
            </div>
          </div>

          <!-- Crate Weight Selector -->
          <div class="crate-switch">
            <button type="button" class="crate-opt ${w === 10 ? 'active' : ''}" onclick="selectCrateSize('${v.id}', 10)">
              <span class="crate-opt-w">${isBn ? '১০ কেজি' : '10 KG'}</span>
              <span class="crate-opt-p">৳${v.price_10kg.toLocaleString()}</span>
            </button>
            <button type="button" class="crate-opt ${w === 20 ? 'active' : ''}" onclick="selectCrateSize('${v.id}', 20)">
              <span class="save-tag">${isBn ? `সাশ্রয় ৳${savings}` : `Save ৳${savings}`}</span>
              <span class="crate-opt-w">${isBn ? '২০ কেজি' : '20 KG'}</span>
              <span class="crate-opt-p">৳${v.price_20kg.toLocaleString()}</span>
            </button>
          </div>

          <div class="product-foot">
            <div>
              <span class="price-now">৳${price.toLocaleString()}</span>
              <span class="price-sub">${isBn ? `${w} কেজি নিরাপদ ক্যারেটসহ` : `Includes ${w}kg crate`}</span>
            </div>
            <button type="button" class="btn-dark" onclick="addToCart('${v.id}')">
              <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              <span>${isBn ? 'ঝুড়িতে নিন' : 'Add Crate'}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

window.selectCrateSize = function(id, weight) {
  const v = VARIETIES.find(item => item.id === id);
  if (v) {
    v.selected_weight = weight;
    renderVarieties();
  }
};

// --- Render Interactive 2026 Timeline Cards ---
function renderCalendar() {
  const grid = document.getElementById('calendarGrid');
  if (!grid) return;

  const isBn = state.lang === 'bn';
  const rows = CALENDAR_RECORDS.filter(r => state.calendarPhase === 'all' || r.phase === state.calendarPhase);

  grid.innerHTML = rows.map(r => {
    const phaseLabel = r.phase === 'early'
      ? (isBn ? 'আগাম' : 'Early')
      : r.phase === 'peak'
      ? (isBn ? 'ভরা মৌসুম' : 'Peak')
      : (isBn ? 'নাবি' : 'Late');

    return `
      <div class="timeline-card">
        <div>
          <div class="tl-top" style="margin-bottom: 0.9rem;">
            <span class="tl-date">${isBn ? r.date_bn : r.date_en}</span>
            <span class="tl-phase tl-phase-${r.phase}">${phaseLabel}</span>
          </div>
          <h3 class="tl-name">${isBn ? r.variety_bn : r.variety_en}</h3>
          <p class="tl-trait">${isBn ? r.trait_bn : r.trait_en}</p>
        </div>
        <button type="button" class="tl-book-btn" onclick="addToCart('${r.target}')">
          <span>${isBn ? 'এই ব্যাচ প্রি-বুক করুন' : 'Pre-Book This Batch'}</span>
          <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </button>
      </div>
    `;
  }).join('');
}

// --- Filters ---
function initFilters() {
  document.querySelectorAll('.variety-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.variety-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.varietyFilter = btn.getAttribute('data-filter');
      renderVarieties();
    });
  });

  document.querySelectorAll('.cal-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cal-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.calendarPhase = btn.getAttribute('data-phase');
      renderCalendar();
    });
  });
}

// --- Cart Engine ---
window.addToCart = function(varietyId) {
  const v = VARIETIES.find(item => item.id === varietyId);
  if (!v) return;

  const weight = v.selected_weight || 10;
  const unitPrice = weight === 10 ? v.price_10kg : v.price_20kg;
  const key = `${v.id}-${weight}`;

  const existing = state.cart.find(i => i.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key,
      id: v.id,
      name_bn: v.name_bn,
      name_en: v.name_en,
      weight,
      unitPrice,
      qty: 1,
      img: v.img
    });
  }

  updateCartUI();
  const isBn = state.lang === 'bn';
  showToast(isBn
    ? `${weight} কেজি ${v.name_bn} ঝুড়িতে যুক্ত হয়েছে!`
    : `Added ${weight}kg ${v.name_en} to your crate!`
  );
};

window.changeCartQty = function(key, delta) {
  const item = state.cart.find(i => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter(i => i.key !== key);
  updateCartUI();
};

function updateCartUI() {
  const isBn = state.lang === 'bn';
  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = state.cart.reduce((s, i) => s + (i.unitPrice * i.qty), 0);

  const navBadge = document.getElementById('navCartCount');
  if (navBadge) navBadge.textContent = totalQty;

  const mobBtn = document.getElementById('mobileCartBtn');
  if (mobBtn) {
    mobBtn.innerHTML = `
      <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
      <span>${isBn ? 'অর্ডার সম্পন্ন করুন' : 'Checkout'} (৳${subtotal.toLocaleString()})</span>
    `;
  }

  const subEl = document.getElementById('cartDrawerSubtotal');
  if (subEl) subEl.textContent = `৳${subtotal.toLocaleString()}`;

  const proceedBtn = document.getElementById('btnProceedCheckout');
  if (proceedBtn) proceedBtn.disabled = state.cart.length === 0;

  const list = document.getElementById('cartDrawerItems');
  if (!list) return;

  if (state.cart.length === 0) {
    list.innerHTML = `
      <div style="text-align: center; padding: 3.5rem 1rem; color: var(--ink-500);">
        <div style="font-size: 3rem; margin-bottom: 0.75rem; opacity: 0.5;">🥭</div>
        <p style="font-weight: 800; color: var(--ink-900); margin-bottom: 0.25rem;">${isBn ? 'আপনার ঝুড়ি এখনো খালি' : 'Your crate is empty'}</p>
        <p style="font-size: 0.86rem;">${isBn ? 'তাজা গাছপাকা আম অর্ডার করতে একটি ক্যারেট বাছাই করুন।' : 'Add a 10kg or 20kg Barind mango crate to get started.'}</p>
      </div>
    `;
    return;
  }

  list.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name_bn}" class="cart-thumb">
      <div style="flex: 1;">
        <div style="font-weight: 800; font-size: 0.94rem; color: var(--ink-900);">${isBn ? item.name_bn : item.name_en}</div>
        <div style="font-size: 0.76rem; color: var(--ink-500); margin-bottom: 0.25rem;">${isBn ? `${item.weight} কেজি ক্যারেট` : `${item.weight}kg Crate`}</div>
        <div style="font-weight: 800; color: var(--saffron-600); font-size: 0.92rem;">৳${(item.unitPrice * item.qty).toLocaleString()}</div>
      </div>
      <div class="qty-box">
        <button class="qty-btn" onclick="changeCartQty('${item.key}', -1)">−</button>
        <span style="min-width: 20px; text-align: center; font-weight: 800; font-size: 0.86rem;">${item.qty}</span>
        <button class="qty-btn" onclick="changeCartQty('${item.key}', 1)">+</button>
      </div>
    </div>
  `).join('');
}

window.openCartDrawer = () => document.getElementById('cartDrawerOverlay')?.classList.add('open');
window.closeCartDrawer = () => document.getElementById('cartDrawerOverlay')?.classList.remove('open');

// --- Checkout Modal ---
window.openCheckoutModal = function() {
  closeCartDrawer();
  const modalBody = document.getElementById('checkoutModalContent');
  if (modalBody && !document.getElementById('checkoutForm') && originalCheckoutHTML) {
    modalBody.innerHTML = originalCheckoutHTML;
    applyTranslations();
  }
  const areaSelect = document.getElementById('checkoutDhakaArea');
  if (areaSelect) areaSelect.onchange = renderCheckoutSummary;

  document.getElementById('checkoutModalOverlay')?.classList.add('open');
  renderCheckoutSummary();
};

window.closeCheckoutModal = () => document.getElementById('checkoutModalOverlay')?.classList.remove('open');

function renderCheckoutSummary() {
  const subtotal = state.cart.reduce((s, i) => s + (i.unitPrice * i.qty), 0);
  const area = document.getElementById('checkoutDhakaArea')?.value || 'inside';
  const fee = area === 'suburb' ? 180 : 120;
  const total = subtotal + (subtotal > 0 ? fee : 0);

  const sEl = document.getElementById('summarySubtotal');
  const fEl = document.getElementById('summaryDeliveryFee');
  const tEl = document.getElementById('summaryTotal');

  if (sEl) sEl.textContent = `৳${subtotal.toLocaleString()}`;
  if (fEl) fEl.textContent = `৳${fee.toLocaleString()}`;
  if (tEl) tEl.textContent = `৳${total.toLocaleString()}`;
}

window.handleCheckoutSubmit = function(e) {
  e.preventDefault();
  const isBn = state.lang === 'bn';
  const name = document.getElementById('customerName')?.value || 'Guest';
  const phone = document.getElementById('customerPhone')?.value || '';
  const areaEl = document.getElementById('checkoutDhakaArea');
  const zoneText = areaEl?.options[areaEl.selectedIndex]?.text || 'Dhaka';
  const subtotal = state.cart.reduce((s, i) => s + (i.unitPrice * i.qty), 0);
  const fee = areaEl?.value === 'suburb' ? 180 : 120;
  const total = subtotal + fee;

  const orderCode = `BA-${Math.floor(1000 + Math.random() * 9000)}`;
  const trkCode = `TRK-${Math.floor(10000 + Math.random() * 90000)}`;
  const summaryText = state.cart.map(i => `${isBn ? i.name_bn : i.name_en} (${i.weight}kg × ${i.qty})`).join(', ');

  KNOWN_ORDERS[orderCode] = {
    code: orderCode,
    trk: trkCode,
    customer: name,
    variety: summaryText,
    zone: zoneText,
    stage: 0,
    courier: 'Barendra Express Dhaka',
    updated: isBn ? 'এখনই কনফার্ম হয়েছে' : 'Just Confirmed'
  };
  KNOWN_ORDERS[trkCode] = KNOWN_ORDERS[orderCode];

  const waMsg = encodeURIComponent(`Order Confirmed: ${orderCode}\nName: ${name}\nItems: ${summaryText}\nTotal: ৳${total}`);

  const modalBody = document.getElementById('checkoutModalContent');
  if (modalBody) {
    modalBody.innerHTML = `
      <div style="text-align: center; padding: 1rem 0.5rem;">
        <div style="width: 68px; height: 68px; border-radius: 50%; background: #dcfce7; color: #15803d; display: grid; place-items: center; font-size: 2rem; margin: 0 auto 1.1rem;">✓</div>
        <h3 style="font-size: 1.5rem; font-weight: 800; color: var(--forest-950); margin-bottom: 0.45rem;">
          ${isBn ? 'আপনার অর্ডার সফল হয়েছে!' : 'Order Confirmed!'}
        </h3>
        <p style="font-size: 0.9rem; color: var(--ink-500); margin-bottom: 1.4rem;">
          ${isBn ? 'বাগান থেকে তাজা আম সংগ্রহ করে ২৪–৪৮ ঘণ্টার মধ্যে ঢাকায় পাঠানো হবে।' : 'Your crates are queued for dawn harvest and Dhaka express dispatch.'}
        </p>

        <div class="summary-box" style="text-align: left;">
          <div class="summary-row"><span>${isBn ? 'অর্ডার কোড' : 'Order Code'}</span><strong style="color: var(--forest-950);">${orderCode}</strong></div>
          <div class="summary-row"><span>${isBn ? 'ট্র্যাকিং আইডি' : 'Tracking ID'}</span><strong style="color: var(--saffron-600);">${trkCode}</strong></div>
          <div class="summary-row"><span>${isBn ? 'গ্রাহক' : 'Customer'}</span><strong>${name} (${phone})</strong></div>
          <div class="summary-row total"><span>${isBn ? 'সর্বমোট' : 'Total'}</span><span>৳${total.toLocaleString()}</span></div>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; justify-content: center; margin-top: 1.25rem;">
          <button type="button" class="btn-gold" onclick="trackFromSuccess('${orderCode}')">
            ${isBn ? 'লাইভ ট্র্যাক দেখুন' : 'Track Live'}
          </button>
          <a href="https://wa.me/8801700000000?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn-dark">
            ${isBn ? 'হোয়াটসঅ্যাপে রসিদ নিন' : 'Send to WhatsApp'}
          </a>
        </div>
      </div>
    `;
  }

  state.cart = [];
  updateCartUI();
};

window.trackFromSuccess = function(code) {
  closeCheckoutModal();
  const inp = document.getElementById('trackerInput');
  if (inp) inp.value = code;
  executeTracking(code);
  document.getElementById('tracking')?.scrollIntoView({ behavior: 'smooth' });
};

// --- Live Telemetry Order Tracker ---
window.handleTrackSubmit = function(e) {
  e.preventDefault();
  const val = document.getElementById('trackerInput')?.value.trim() || 'BA-8512';
  executeTracking(val);
};

window.quickTrack = function(code) {
  const inp = document.getElementById('trackerInput');
  if (inp) inp.value = code;
  executeTracking(code);
};

function executeTracking(query) {
  const box = document.getElementById('trackerResultCard');
  if (!box) return;

  const isBn = state.lang === 'bn';
  const order = KNOWN_ORDERS[query.toUpperCase()] || KNOWN_ORDERS['BA-8512'];

  const steps = [
    { bn: 'বাগানে সংগ্রহ', en: 'Orchard Picked' },
    { bn: 'ক্যারেট প্যাকিং', en: 'Crate Packed' },
    { bn: 'ঢাকার পথে', en: 'In Transit' },
    { bn: 'ডেলিভারি সম্পন্ন', en: 'Delivered' }
  ];

  box.innerHTML = `
    <div class="tracker-result">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; padding-bottom: 1rem; border-bottom: 1px solid rgba(255,255,255,0.1);">
        <div>
          <div style="font-size: 1.15rem; font-weight: 800; color: #fff;">${order.code} <span style="color: var(--mango-300); font-size: 0.9rem;">• ${order.trk}</span></div>
          <div style="font-size: 0.8rem; color: rgba(255,255,255,0.62);">${order.customer} — ${order.zone}</div>
        </div>
        <span class="glass-chip glass-chip-gold">${order.courier}</span>
      </div>

      <div style="margin-top: 1rem; font-size: 0.9rem; color: rgba(255,255,255,0.88); font-weight: 600;">
        ${order.variety}
      </div>

      <div class="stepper">
        ${steps.map((st, i) => {
          const cls = i < order.stage ? 'done' : i === order.stage ? 'active' : '';
          return `
            <div class="step-item ${cls}">
              <div class="step-circle">${i < order.stage ? '✓' : i + 1}</div>
              <div class="step-lbl">${isBn ? st.bn : st.en}</div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display: flex; justify-content: space-between; font-size: 0.76rem; color: rgba(255,255,255,0.5); padding-top: 0.75rem; border-top: 1px solid rgba(255,255,255,0.08);">
        <span>${isBn ? 'তাপমাত্রা সুরক্ষিত ট্রানজিট' : 'Cool-Air Protected Transit'}</span>
        <span>${isBn ? 'আপডেট' : 'Updated'}: ${order.updated}</span>
      </div>
    </div>
  `;
}

// --- VIP Alert Lead Form ---
window.handleLeadSubmit = function(e) {
  e.preventDefault();
  const inp = document.getElementById('leadPhone');
  const phone = inp?.value.trim() || '';
  const isBn = state.lang === 'bn';
  showToast(isBn
    ? `ভিআইপি এলার্ট চালু হয়েছে (${phone})!`
    : `VIP harvest alerts activated for ${phone}!`
  );
  if (inp) inp.value = '';
};

// --- Bilingual Engine ---
function applyTranslations() {
  document.querySelectorAll('[data-i18n-bn]').forEach(el => {
    const txt = state.lang === 'bn' ? el.getAttribute('data-i18n-bn') : el.getAttribute('data-i18n-en');
    if (txt) el.textContent = txt;
  });
}

window.toggleLanguage = function() {
  state.lang = state.lang === 'bn' ? 'en' : 'bn';
  const lbl = document.getElementById('langLabel');
  if (lbl) lbl.textContent = state.lang === 'bn' ? 'EN' : 'বাংলা';

  applyTranslations();
  renderVarieties();
  renderCalendar();
  setHeroSlide(state.heroIndex);
  updateCartUI();

  const currentTrack = document.getElementById('trackerInput')?.value.trim() || 'BA-8512';
  executeTracking(currentTrack);
};
