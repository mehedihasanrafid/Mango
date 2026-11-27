import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Calendar,
  Plus,
  Minus,
  MessageCircle,
  CheckCircle2,
  X,
  Globe,
  Truck,
  Sparkles,
  Zap,
  Package,
  MapPin,
  Star,
  Copy,
  Tag,
  ChevronDown,
  Info,
  AlertCircle,
} from 'lucide-react';
import {
  INITIAL_STORE_SETTINGS,
  INITIAL_HERO_SLIDES,
  INITIAL_VARIETIES,
  INITIAL_CALENDAR_ROWS,
  INITIAL_DHAKA_ZONES,
  VARIETY_META,
  STOREFRONT_FAQS,
} from '../data/seedData.js';
import { api } from '../services/api.js';

const CART_STORAGE_KEY = 'barendra_cart_v1';

const FLAVOR_PROFILES = {
  himsagar: { sweet: 98, aroma: 96, juicy: 94 },
  gopalbhog: { sweet: 92, aroma: 95, juicy: 88 },
  langra: { sweet: 90, aroma: 94, juicy: 99 },
  amrapali: { sweet: 99, aroma: 88, juicy: 90 },
  fazli: { sweet: 88, aroma: 86, juicy: 92 },
  gourmati: { sweet: 96, aroma: 91, juicy: 93 },
};

const SLIDE_METRICS = [
  { val: '05:30', lbl: 'AM PICKED' },
  { val: '0.0%', lbl: 'CARBIDE' },
  { val: '21.5°', lbl: 'BRIX SWEET' },
  { val: '24–48h', lbl: 'TO DHAKA' },
];

const BD_PHONE_REGEX = /^(\+?88)?01[3-9]\d{8}$/;

export default function StorefrontApp({ initialLang = 'bn' }) {
  const [lang, setLang] = useState(initialLang);
  const isEn = lang === 'en';

  // Live synced state
  const [settings, setSettings] = useState(INITIAL_STORE_SETTINGS);
  const [heroSlides, setHeroSlides] = useState(INITIAL_HERO_SLIDES);
  const [varieties, setVarieties] = useState(INITIAL_VARIETIES);
  const [calendarRows, setCalendarRows] = useState(INITIAL_CALENDAR_ROWS);
  const [dhakaZones, setDhakaZones] = useState(INITIAL_DHAKA_ZONES);
  const [activeCoupons, setActiveCoupons] = useState([]);

  // Interactive UI State
  const [scrolled, setScrolled] = useState(false);
  const [heroIndex, setHeroIndex] = useState(2);
  const [varietyFilter, setVarietyFilter] = useState('all');
  const [calendarPhase, setCalendarPhase] = useState('all');
  const [quickViewVariety, setQuickViewVariety] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [selectedWeights, setSelectedWeights] = useState({
    gopalbhog: 10,
    himsagar: 10,
    langra: 10,
    amrapali: 10,
    fazli: 20,
    gourmati: 10,
  });

  // Persistent Cart & Checkout State
  const [cart, setCart] = useState([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  // Checkout Form
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerZone, setBuyerZone] = useState(INITIAL_DHAKA_ZONES[0]);
  const [buyerAddress, setBuyerAddress] = useState('');
  const [giftNote, setGiftNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [paymentTrxId, setPaymentTrxId] = useState('');

  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // VIP Lead State
  const [leadPhone, setLeadPhone] = useState('');
  const [leadVariety, setLeadVariety] = useState('Himsagar (May 30)');
  const [leadSaved, setLeadSaved] = useState(false);
  const [utmSource, setUtmSource] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(window.__baSfToast);
    window.__baSfToast = setTimeout(() => setToast(''), 3000);
  };

  // Hydrate persistent cart & storefront data
  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore storage errors
    }
    setCartHydrated(true);

    const params = new URLSearchParams(window.location.search);
    const src = params.get('utm_source') || params.get('ref') || '';
    if (src) setUtmSource(src);

    const loadData = async () => {
      try {
        const data = await api.getStorefront();
        if (data.settings) setSettings(data.settings);
        if (data.hero_slides?.length) setHeroSlides(data.hero_slides);
        if (data.varieties?.length) setVarieties(data.varieties);
        if (data.calendar_rows?.length) setCalendarRows(data.calendar_rows);
        if (data.dhaka_zones?.length) {
          setDhakaZones(data.dhaka_zones);
          setBuyerZone((prev) => prev || data.dhaka_zones[0]);
        }
        if (data.coupons) setActiveCoupons(data.coupons);
      } catch {
        // Fallback already set
      }
    };

    loadData();
    window.addEventListener('storage', loadData);
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('storage', loadData);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Persist cart changes
  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, cartHydrated]);

  // Escape key & scroll lock for modals/drawers
  useEffect(() => {
    const anyOverlay = drawerOpen || checkoutOpen || Boolean(quickViewVariety);
    document.body.style.overflow = anyOverlay ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setCheckoutOpen(false);
        setQuickViewVariety(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen, checkoutOpen, quickViewVariety]);

  const isBlockVisible = (blockId) => {
    const blocks = settings.storefront_blocks || [];
    const found = blocks.find((b) => b.id === blockId);
    return found ? found.visible !== false : true;
  };

  const visibleVarieties = useMemo(() => {
    return varieties.filter((v) => {
      if (varietyFilter === 'all') return true;
      if (varietyFilter === 'gi') return Boolean(v.gi_tag_en || v.gi_tag_bn);
      return v.phase === varietyFilter;
    });
  }, [varieties, varietyFilter]);

  const visibleCalendar = useMemo(() => {
    return calendarRows.filter((r) => {
      if (calendarPhase === 'all') return true;
      const p = (r.phase_en || '').toLowerCase();
      if (calendarPhase === 'early') return p.includes('early');
      if (calendarPhase === 'peak') return p.includes('peak');
      if (calendarPhase === 'late') return p.includes('late') || p.includes('year');
      return true;
    });
  }, [calendarRows, calendarPhase]);

  // Pricing & Free Delivery Logic
  const freeDeliveryThreshold = settings.free_delivery_threshold_bdt || 3000;
  const totalCartItems = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, i) => sum + i.unit_price_bdt * i.quantity, 0), [cart]);
  const unlockedFreeDelivery = cartSubtotal >= freeDeliveryThreshold;
  const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);

  const baseDeliveryFee = useMemo(() => {
    const isSuburb = buyerZone.toLowerCase().includes('suburb') || buyerZone.toLowerCase().includes('savar');
    return isSuburb ? settings.dhaka_delivery_fee_suburb || 180 : settings.dhaka_delivery_fee_inside || 120;
  }, [buyerZone, settings]);

  const effectiveDeliveryFee = cartSubtotal === 0 ? 0 : unlockedFreeDelivery ? 0 : baseDeliveryFee;
  const couponDiscount = appliedCoupon ? appliedCoupon.discount_bdt : 0;
  const grandTotal = Math.max(0, cartSubtotal + effectiveDeliveryFee - couponDiscount);

  const addToCart = (variety, weightOverride) => {
    if (!variety.in_stock || variety.stock_crates <= 0) {
      showToast(isEn ? 'Currently sold out for this batch.' : 'এই ব্যাচের স্টক শেষ হয়ে গেছে।');
      return;
    }
    const weight = weightOverride || selectedWeights[variety.id] || 10;
    const price = weight === 20 ? variety.price_20kg : variety.price_10kg;
    const key = `${variety.id}-${weight}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          variety_id: variety.id,
          variety_name_bn: variety.name_bn,
          variety_name_en: variety.name_en,
          weight_kg: weight,
          quantity: 1,
          unit_price_bdt: price,
          image_url: variety.image_url,
        },
      ];
    });

    showToast(
      isEn
        ? `Added ${weight}kg ${variety.name_en} to your crate!`
        : `${weight} কেজি ${variety.name_bn} ঝুড়িতে যুক্ত হয়েছে!`
    );
  };

  const updateCartQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleApplyCoupon = async (codeOverride) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    setCouponError('');
    if (!code) return;
    const res = await api.validateCoupon(code, cartSubtotal, effectiveDeliveryFee || baseDeliveryFee);
    if (!res.valid) {
      setAppliedCoupon(null);
      setCouponError(res.error);
      return;
    }
    setCouponInput(code);
    setAppliedCoupon({ code: res.coupon.code, discount_bdt: res.discount_bdt, label: res.coupon.label_en });
    showToast(isEn ? `Applied ${res.coupon.code} (-৳${res.discount_bdt})` : `${res.coupon.code} কুপন যুক্ত হয়েছে (-৳${res.discount_bdt})`);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const cleanPhone = buyerPhone.replace(/[\s-]/g, '');
    if (!BD_PHONE_REGEX.test(cleanPhone)) {
      setPhoneError(
        isEn
          ? 'Please enter a valid 11-digit BD mobile number (e.g. 01711223344).'
          : 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (উদা: 01711223344)।'
      );
      return;
    }
    setPhoneError('');

    const res = await api.createOrder({
      customer_name: buyerName.trim(),
      customer_phone: cleanPhone,
      customer_email: buyerEmail.trim(),
      dhaka_zone: buyerZone,
      delivery_address: buyerAddress.trim(),
      payment_method: paymentMethod,
      payment_trx_id: paymentMethod !== 'COD' ? paymentTrxId.trim().toUpperCase() : '',
      payment_status: paymentMethod !== 'COD' && paymentTrxId.trim() ? 'paid' : 'pending',
      delivery_fee_bdt: effectiveDeliveryFee,
      coupon_code: appliedCoupon?.code || '',
      discount_bdt: couponDiscount,
      utm_source: utmSource || 'storefront_web',
      notes: giftNote.trim(),
      items: cart,
    });

    if (res.order) {
      setCreatedOrder(res.order);
      setCart([]);
      setAppliedCoupon(null);
      setCouponInput('');
      setPaymentTrxId('');
      const fresh = await api.getStorefront();
      if (fresh.varieties) setVarieties(fresh.varieties);
      showToast(isEn ? `Order ${res.order.order_code} confirmed!` : `অর্ডার ${res.order.order_code} নিশ্চিত হয়েছে!`);
    }
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = leadPhone.replace(/[\s-]/g, '');
    if (!BD_PHONE_REGEX.test(cleanPhone)) {
      showToast(isEn ? 'Enter a valid BD WhatsApp number (01...)' : 'সঠিক ১১ সংখ্যার হোয়াটসঅ্যাপ নম্বর দিন।');
      return;
    }
    await api.createLead({
      customer_name: isEn ? 'Dhaka VIP Buyer' : 'ঢাকা ভিআইপি গ্রাহক',
      phone: cleanPhone,
      preferred_variety: leadVariety,
      preferred_weight_kg: 10,
      source: utmSource ? 'FB Ad' : 'Website',
      utm_source: utmSource,
    });
    setLeadSaved(true);
    setLeadPhone('');
    showToast(isEn ? 'VIP WhatsApp harvest alert activated!' : 'ভিআইপি হোয়াটসঅ্যাপ এলার্ট চালু হয়েছে!');
    setTimeout(() => setLeadSaved(false), 4500);
  };

  const copyText = (txt, label) => {
    navigator.clipboard?.writeText(txt);
    showToast(isEn ? `Copied ${label}: ${txt}` : `${label} কপি হয়েছে: ${txt}`);
  };

  const activeSlide = heroSlides[heroIndex % heroSlides.length] || heroSlides[0];
  const activeMetric = SLIDE_METRICS[heroIndex % SLIDE_METRICS.length] || SLIDE_METRICS[2];
  const waHref = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    isEn
      ? `Hello ${settings.brand_name_en}, I would like to order Rajshahi mangoes to Dhaka.`
      : `আসসালামু আলাইকুম ${settings.brand_name_bn}, আমি ঢাকায় রাজশাহীর আম অর্ডার করতে চাই।`
  )}`;

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0C1C13]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-4 z-[350] flex items-center gap-2.5 bg-[#123B28] text-white border border-[#111827] px-4 py-3 rounded shadow-none text-xs sm:text-sm font-bold">
          <span className="w-5 h-5 rounded bg-emerald-500 text-[#111827] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Clean Full-Width Sticky Header with Crisp Black Border */}
      <header className="sticky top-0 z-50 bg-[#FAF8F3]/95 backdrop-blur border-b border-[#111827]">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded bg-[#143F2B] border border-[#111827] flex items-center justify-center text-amber-300">
              <Sprout className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <span className="block font-extrabold text-[#111827] text-sm sm:text-base tracking-tight">
                {isEn ? settings.brand_name_en : settings.brand_name_bn}
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#143F2B]">
                {isEn ? 'Rajshahi • 2026' : 'রাজশাহী • ২০২৬'}
              </span>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-1 text-sm font-bold text-[#111827]">
            <a href="#varieties" className="px-3.5 py-1.5 rounded hover:bg-[#EAE4D8] transition">
              {isEn ? 'Varieties' : 'আমের কালেকশন'}
            </a>
            <a href="#calendar" className="px-3.5 py-1.5 rounded hover:bg-[#EAE4D8] transition">
              {isEn ? '2026 Calendar' : '২০২৬ ক্যালেন্ডার'}
            </a>
            <a href="#faq" className="px-3.5 py-1.5 rounded hover:bg-[#EAE4D8] transition">
              {isEn ? 'FAQ' : 'প্রশ্নোত্তর'}
            </a>
            <a href="/track" className="px-3.5 py-1.5 rounded hover:bg-[#EAE4D8] transition flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#143F2B]" />
              <span>{isEn ? 'Track Crate' : 'অর্ডার ট্র্যাক'}</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(isEn ? 'bn' : 'en')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white hover:bg-[#F3EFE6] border border-[#111827] text-[#111827] text-xs font-bold transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#143F2B]" />
              <span>{isEn ? 'বাংলা' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded mango-badge border border-[#111827] text-[#111827] text-xs sm:text-sm font-extrabold hover:bg-[#D98B16] transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{isEn ? 'Crate' : 'ঝুড়ি'}</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-sm bg-[#143F2B] text-amber-300 text-[11px] font-extrabold flex items-center justify-center">
                {totalCartItems}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* 2. Balanced Editorial Forest Hero */}
      {isBlockVisible('hero') && (
        <section className="relative obsidian-mesh text-white py-12 sm:py-16 border-b border-[#111827] overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#0E2E1F] border border-[#111827] text-amber-300 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{isEn ? settings.banner_badge_en : settings.banner_badge_bn}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15]">
                {isEn ? (
                  <>
                    Tree-Ripened <span className="text-gold-shimmer">Rajshahi Barind</span> Mangoes, Direct to Dhaka.
                  </>
                ) : (
                  <>
                    গাছপাকা রাজশাহীর <span className="text-gold-shimmer">খাঁটি বরেন্দ্র আম</span>, সরাসরি আপনার ঢাকায়।
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-xl">
                {isEn ? settings.hero_subtitle_en : settings.hero_subtitle_bn}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#varieties"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded mango-badge border border-[#111827] text-[#111827] font-extrabold text-sm hover:bg-[#D98B16] transition"
                >
                  <span>{isEn ? 'Shop Harvest Crates' : 'ক্যারেট অর্ডার করুন'}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="/track"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded bg-[#0E2E1F] hover:bg-[#0B2418] border border-[#111827] text-white font-bold text-sm transition"
                >
                  <Truck className="w-4 h-4 text-amber-300" />
                  <span>{isEn ? 'Track & Guarantee' : 'অর্ডার ট্র্যাক করুন'}</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#111827]">
                <div>
                  <span className="block text-xl sm:text-2xl font-extrabold text-amber-300">0%</span>
                  <span className="text-[11px] sm:text-xs text-emerald-100/60 font-semibold">
                    {isEn ? 'Carbide & Formalin' : 'কার্বাইড ও ফরমালিন'}
                  </span>
                </div>
                <div>
                  <span className="block text-xl sm:text-2xl font-extrabold text-amber-300">24–48h</span>
                  <span className="text-[11px] sm:text-xs text-emerald-100/60 font-semibold">
                    {isEn ? 'Orchard to Dhaka' : 'বাগান থেকে ঢাকা'}
                  </span>
                </div>
                <div>
                  <span className="block text-xl sm:text-2xl font-extrabold text-amber-300">৳{freeDeliveryThreshold.toLocaleString()}+</span>
                  <span className="text-[11px] sm:text-xs text-emerald-100/60 font-semibold">
                    {isEn ? 'Free Dhaka Delivery' : 'ফ্রি ঢাকা ডেলিভারি'}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Orchard Stage */}
            <div className="lg:col-span-6">
              <div className="rounded p-2 bg-[#FAF8F3] border-2 border-[#111827]">
                <div className="relative rounded-sm overflow-hidden aspect-[4/3.2] bg-[#123B28] border border-[#111827]">
                  <img
                    src={activeSlide.image_url}
                    alt={isEn ? activeSlide.thumb_label_en : activeSlide.thumb_label_bn}
                    className="w-full h-full object-cover transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/75 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-sm bg-[#FAF8F3] border border-[#111827] text-[11px] font-extrabold text-[#111827]">
                      {isEn ? activeSlide.tag_en : activeSlide.tag_bn}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#E89B25] border border-[#111827] text-[11px] font-extrabold text-[#111827]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Lab Verified' : 'ল্যাব টেস্টেড'}</span>
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                    <p className="text-xs sm:text-sm font-semibold text-white max-w-[74%] leading-snug">
                      {isEn ? activeSlide.caption_en : activeSlide.caption_bn}
                    </p>
                    <div className="px-2.5 py-1 rounded-sm bg-[#FAF8F3] border border-[#111827] text-center shrink-0">
                      <span className="block text-sm font-extrabold text-[#143F2B] leading-none">
                        {activeMetric.val}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#111827]">
                        {activeMetric.lbl}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mt-2">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      className={`relative rounded-sm overflow-hidden aspect-[16/10] border transition ${
                        idx === heroIndex
                          ? 'border-2 border-[#111827] opacity-100'
                          : 'border-[#111827]/40 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={slide.image_url} alt={slide.thumb_label_en} className="w-full h-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-[#111827]/80 text-white text-[10px] font-bold py-0.5 px-1 truncate">
                        {isEn ? slide.thumb_label_en : slide.thumb_label_bn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Kinetic Marquee Strip */}
      <div className="mango-badge text-[#111827] py-2.5 border-b border-[#111827] overflow-hidden select-none">
        <div className="marquee-track text-xs font-extrabold uppercase tracking-wider">
          {[0, 1].map((dup) => (
            <React.Fragment key={dup}>
              <span>USE CODE BARENDRA100 FOR ৳100 OFF ✦</span>
              <span>১০০% কার্বাইড ও ফরমালিন মুক্ত ✦</span>
              <span>FREE DHAKA DELIVERY ON ৳3,000+ ORDERS ✦</span>
              <span>GI CERTIFIED HIMSAGAR & FAZLI ✦</span>
              <span>24–48H RAJSHAHI TO DHAKA EXPRESS ✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 4. Bento Craftsmanship Grid */}
      {isBlockVisible('promise') && (
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEn ? 'The Barind Standard' : 'বিশুদ্ধতার মানদণ্ড'}</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0C1C13] tracking-tight">
                {isEn ? 'Pure Orchard Taste, Zero Compromise' : 'আমের জগতে আধুনিক স্বচ্ছতা ও শতভাগ সততা'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
              <div className="md:col-span-7 relative rounded overflow-hidden min-h-[260px] group shadow-none border border-[#111827]">
                <img
                  src="/images/orchard-tree-mangoes.jpg"
                  alt="Rajshahi Orchard"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-end bg-gradient-to-t from-[#03150D]/90 via-[#03150D]/30 to-transparent text-white">
                  <span className="w-fit px-3 py-1 rounded bg-amber-400/20 border border-[#111827] text-amber-300 text-xs font-bold mb-3">
                    {isEn ? '100% Tree Matured' : '১০০% গাছে পরিপক্ব'}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold mb-1.5">
                    {isEn ? 'Never Picked Prematurely' : 'সঠিক সময়ে গাছে পাকা আম'}
                  </h3>
                  <p className="text-sm text-emerald-100/80 max-w-lg">
                    {isEn
                      ? 'Harvested strictly on or after official 2026 Rajshahi District maturity dates.'
                      : 'রাজশাহী জেলা প্রশাসনের ২০২৬ সূচি মেনে প্রাকৃতিক মিষ্টতা পূর্ণ হওয়ার পরই কেবল সংগ্রহ।'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 rounded p-6 sm:p-8 orchard-gradient text-white flex flex-col justify-between shadow-none">
                <div className="w-12 h-12 rounded bg-amber-400/15 text-amber-300 flex items-center justify-center mb-6">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <span className="block text-4xl sm:text-5xl font-extrabold text-amber-300 tracking-tight mb-2">
                    24–48h
                  </span>
                  <h3 className="text-xl font-extrabold mb-1.5">
                    {isEn ? 'Cool Night Express' : 'মধ্যস্বত্বভোগীহীন নাইট এক্সপ্রেস'}
                  </h3>
                  <p className="text-sm text-emerald-100/75">
                    {isEn
                      ? 'Picked at dawn in Barind, dispatched overnight in cool air directly to Dhaka.'
                      : 'কোনো আড়ত ছাড়াই ভোরে পাড়া আম রাতেই ঠাণ্ডা আবহাওয়ায় সরাসরি ঢাকায় পৌঁছায়।'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-5 rounded p-6 sm:p-8 bg-gradient-to-br from-amber-100 to-amber-200/80 border border-[#111827] flex flex-col justify-between">
                <div className="w-12 h-12 rounded bg-[#123B28] text-amber-300 flex items-center justify-center mb-6">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-[#111827] mb-1.5">
                    {isEn ? '1-Click Damage Replacement' : 'তাৎক্ষণিক ড্যামেজ রিপ্লেসমেন্ট'}
                  </h3>
                  <p className="text-sm text-[#2C4034]">
                    {isEn
                      ? 'Submit a photo claim directly on /track within 24h for instant refund or replacement.'
                      : 'কোনো আম নষ্ট পাওয়া গেলে /track পেজ থেকে ছবি দিলেই সাথে সাথে রিপ্লেসমেন্ট বা ক্যাশব্যাক।'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 relative rounded overflow-hidden min-h-[250px] group shadow-none border border-[#111827]">
                <img
                  src="/images/packed-mango-crate.jpg"
                  alt="Ventilated Crates"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-end bg-gradient-to-t from-[#03150D]/90 via-[#03150D]/30 to-transparent text-white">
                  <span className="w-fit px-3 py-1 rounded bg-white/15 backdrop-blur border border-[#111827] text-white text-xs font-bold mb-3">
                    {isEn ? 'Food-Grade Cushioned Pack' : 'বাতাস চলাচলযোগ্য ক্যারেট'}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold mb-1.5">
                    {isEn ? '10 kg & 20 kg Breathable Crates' : '১০ ও ২০ কেজির নিরাপদ ক্যারেট'}
                  </h3>
                  <p className="text-sm text-emerald-100/80 max-w-lg">
                    {isEn
                      ? 'Multi-layer paper cushioning prevents bruising and heat buildup during transit.'
                      : 'ভেতরে গরম না জমে আম যেন নিখুঁতভাবে পাকে, সেজন্য প্রতিটি স্তরে কাগজের সুরক্ষা স্তর।'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Boutique Mango Collection with Quick-View & Flavor Matrix */}
      {isBlockVisible('varieties') && (
        <section id="varieties" className="py-16 sm:py-20 bg-[#F3EFE6]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase tracking-wider">
                {isEn ? '2026 Orchard Collection' : '২০২৬ প্রিমিয়াম কালেকশন'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0C1C13] tracking-tight">
                {isEn ? 'Choose Your Rajshahi Crate' : 'বাছাইকৃত সেরা রাজশাহীর আম'}
              </h2>
              <p className="text-sm sm:text-base text-[#596F62]">
                {isEn
                  ? 'Tap any variety photo for piece count & ripening guide, or pick a 10 kg / 20 kg crate.'
                  : 'প্রতিটি আমের পিস সংখ্যা ও পাকানোর গাইড দেখতে ছবিতে ট্যাপ করুন, অথবা সরাসরি ক্যারেট বাছাই করুন।'}
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {[
                { key: 'all', bn: 'সব জাত', en: 'All Varieties' },
                { key: 'gi', bn: 'জিআই স্বীকৃত (GI)', en: 'GI Certified' },
                { key: 'early', bn: 'আগাম মে', en: 'Early May' },
                { key: 'peak', bn: 'ভরা মৌসুম জুন', en: 'Peak June' },
                { key: 'late', bn: 'নাবি জুলাই', en: 'Late July' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setVarietyFilter(f.key)}
                  className={`px-4 py-2 rounded text-xs sm:text-sm font-bold transition ${
                    varietyFilter === f.key
                      ? 'bg-[#143F2B] text-amber-300 shadow-none'
                      : 'bg-white text-[#2C4034] border border-[#111827] hover:border-emerald-700'
                  }`}
                >
                  {isEn ? f.en : f.bn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleVarieties.map((v) => {
                const weight = selectedWeights[v.id] || 10;
                const price = weight === 20 ? v.price_20kg : v.price_10kg;
                const savings = Math.max(0, v.price_10kg * 2 - v.price_20kg);
                const flavor = FLAVOR_PROFILES[v.id] || { sweet: 92, aroma: 90, juicy: 91 };
                const meta = VARIETY_META[v.id] || { pieces_10kg: '30–36 pcs', ripening: '2–3 days', origin: 'Rajshahi Barind' };
                const soldOut = !v.in_stock || v.stock_crates <= 0;

                return (
                  <article
                    key={v.id}
                    className="bg-white rounded border border-[#111827] shadow-none hover:shadow-none  transition duration-300 overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => setQuickViewVariety(v)}
                      className="relative aspect-[16/11] bg-[#143F2B] overflow-hidden text-left group w-full"
                    >
                      <img
                        src={v.image_url}
                        alt={isEn ? v.name_en : v.name_bn}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                        {v.gi_tag_en || v.gi_tag_bn ? (
                          <span className="px-2.5 py-1 rounded mango-badge text-[#111827] text-[11px] font-extrabold shadow">
                            {isEn ? v.gi_tag_en : v.gi_tag_bn}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded bg-white/90 text-[#111827] text-[11px] font-extrabold">
                            {isEn ? v.phase.toUpperCase() : v.phase === 'early' ? 'আগাম' : v.phase === 'peak' ? 'ভরা মৌসুম' : 'নাবি'}
                          </span>
                        )}

                        <span
                          className={`px-2.5 py-1 rounded text-[11px] font-bold backdrop-blur ${
                            soldOut
                              ? 'bg-red-900/85 text-red-200'
                              : 'bg-[#123B28]/90 text-emerald-200 border border-[#111827]'
                          }`}
                        >
                          {soldOut
                            ? isEn
                              ? 'Sold Out'
                              : 'স্টক শেষ'
                            : isEn
                            ? `${v.stock_crates} crates left`
                            : `${v.stock_crates} ক্যারেট বাকি`}
                        </span>
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-white/95 text-[#111827] text-[11px] font-extrabold shadow-none">
                          <Calendar className="w-3 h-3 text-amber-600" />
                          <span>{isEn ? v.harvest_date_en : v.harvest_date_bn}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#123B28]/85 text-white text-[10px] font-bold backdrop-blur">
                          <Info className="w-3 h-3 text-amber-300" />
                          <span>{meta.pieces_10kg}</span>
                        </span>
                      </div>
                    </button>

                    <div className="p-5 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-xl font-extrabold text-[#0C1C13] tracking-tight">
                          {isEn ? v.name_en : v.name_bn}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setQuickViewVariety(v)}
                          className="text-[11px] font-bold text-emerald-800 hover:underline shrink-0 pt-1"
                        >
                          {isEn ? 'Details' : 'বিস্তারিত'}
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-[#596F62] leading-relaxed mb-4">
                        {isEn ? v.notes_en : v.notes_bn}
                      </p>

                      {/* Flavor Profile Matrix */}
                      <div className="grid grid-cols-3 gap-2.5 p-3 rounded bg-[#FAF8F3] border border-[#111827]/25 mb-4">
                        {[
                          { label: isEn ? 'Sweet' : 'মিষ্টতা', val: flavor.sweet },
                          { label: isEn ? 'Aroma' : 'সুবাস', val: flavor.aroma },
                          { label: isEn ? 'Juicy' : 'রসালো', val: flavor.juicy },
                        ].map((m) => (
                          <div key={m.label}>
                            <div className="flex justify-between text-[10px] font-bold text-[#596F62] mb-1">
                              <span>{m.label}</span>
                              <span>{m.val}%</span>
                            </div>
                            <div className="h-1.5 rounded bg-black/10 overflow-hidden">
                              <div className="h-full rounded mango-badge" style={{ width: `${m.val}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Segmented 10kg / 20kg Crate Switch */}
                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded bg-[#F3EFE6] border border-[#111827] mb-5">
                        <button
                          type="button"
                          onClick={() => setSelectedWeights((prev) => ({ ...prev, [v.id]: 10 }))}
                          className={`py-2 px-2 rounded-sm text-center transition ${
                            weight === 10 ? 'bg-white border border-[#111827] text-[#111827]' : 'text-[#596F62] border border-transparent'
                          }`}
                        >
                          <span className="block text-xs font-extrabold">{isEn ? '10 KG Crate' : '১০ কেজি'}</span>
                          <span className="block text-[11px] font-bold text-amber-700">৳{v.price_10kg.toLocaleString()}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedWeights((prev) => ({ ...prev, [v.id]: 20 }))}
                          className={`relative py-2 px-2 rounded-sm text-center transition ${
                            weight === 20 ? 'bg-white border border-[#111827] text-[#111827]' : 'text-[#596F62] border border-transparent'
                          }`}
                        >
                          {savings > 0 && (
                            <span className="absolute -top-2.5 right-1.5 px-1.5 py-0.5 rounded-sm bg-[#143F2B] border border-[#111827] text-amber-300 text-[9px] font-extrabold">
                              {isEn ? `Save ৳${savings}` : `সাশ্রয় ৳${savings}`}
                            </span>
                          )}
                          <span className="block text-xs font-extrabold">{isEn ? '20 KG Crate' : '২০ কেজি'}</span>
                          <span className="block text-[11px] font-bold text-amber-700">৳{v.price_20kg.toLocaleString()}</span>
                        </button>
                      </div>

                      <div className="mt-auto pt-3.5 border-t border-[#111827] flex items-center justify-between gap-3">
                        <div>
                          <span className="block text-2xl font-extrabold text-[#111827] leading-none">
                            ৳{price.toLocaleString()}
                          </span>
                          <span className="text-[11px] font-semibold text-[#879C8F]">
                            {isEn ? `${weight}kg ventilated crate` : `${weight} কেজি ক্যারেটসহ`}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={soldOut}
                          onClick={() => addToCart(v, weight)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded text-xs sm:text-sm font-extrabold transition ${
                            soldOut
                              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                              : 'bg-[#143F2B] hover:bg-[#0D4229] text-white shadow-none '
                          }`}
                        >
                          <Plus className="w-4 h-4 text-amber-300" />
                          <span>{isEn ? 'Add Crate' : 'ঝুড়িতে নিন'}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6. Interactive 2026 Rajshahi Harvest Calendar */}
      {isBlockVisible('calendar') && (
        <section id="calendar" className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase tracking-wider">
                {isEn ? 'Official 2026 Schedule' : 'সরকারি ক্যালেন্ডার ২০২৬'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0C1C13] tracking-tight">
                {isEn ? 'Rajshahi Harvest Timeline' : 'কোন আম কবে পাড়া হবে?'}
              </h2>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {[
                { key: 'all', bn: 'সম্পূর্ণ সূচি', en: 'Full Schedule' },
                { key: 'early', bn: 'মে (আগাম)', en: 'May (Early)' },
                { key: 'peak', bn: 'জুন (ভরা মৌসুম)', en: 'June (Peak)' },
                { key: 'late', bn: 'জুলাই (নাবি)', en: 'July (Late)' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCalendarPhase(tab.key)}
                  className={`px-4 py-2 rounded text-xs sm:text-sm font-bold transition ${
                    calendarPhase === tab.key
                      ? 'bg-[#143F2B] text-amber-300'
                      : 'bg-white border border-[#111827] text-[#2C4034] hover:border-emerald-700'
                  }`}
                >
                  {isEn ? tab.en : tab.bn}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleCalendar.slice(0, 8).map((row) => {
                const targetVariety = varieties.find((v) => v.id === row.order_variety_id) || varieties[0];
                return (
                  <div
                    key={row.id}
                    className="bg-white rounded border border-[#111827] p-5 flex flex-col justify-between gap-4 hover:shadow-none hover:border-amber-400/60 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-900 text-[11px] font-extrabold">
                          {isEn ? row.date_label_en : row.date_label_bn}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                          {isEn ? row.phase_en : row.phase_bn}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base text-[#0C1C13] mb-1">
                        {isEn ? row.variety_en : row.variety_bn}
                      </h3>
                      <p className="text-xs text-[#596F62]">{isEn ? row.trait_en : row.trait_bn}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => targetVariety && addToCart(targetVariety, 10)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 hover:text-emerald-900 pt-3 border-t border-dashed border-[#111827] transition"
                    >
                      <span>{isEn ? 'Pre-Book 10kg Crate' : '১০ কেজি প্রি-বুক করুন'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. FAQ Accordion (Buyer Objection Crusher) */}
      <section id="faq" className="py-16 bg-[#F3EFE6]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 space-y-2">
            <span className="inline-flex items-center px-3.5 py-1 rounded bg-emerald-100 text-emerald-900 text-xs font-extrabold uppercase tracking-wider">
              {isEn ? 'Common Questions' : 'সাধারণ প্রশ্নোত্তর'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C1C13]">
              {isEn ? 'Everything Dhaka Buyers Ask' : 'অর্ডার করার আগে যা জানা জরুরি'}
            </h2>
          </div>

          <div className="space-y-3">
            {STOREFRONT_FAQS.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={idx} className="bg-white rounded border border-[#111827] overflow-hidden shadow-none">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left"
                  >
                    <span className="font-extrabold text-sm sm:text-base text-[#0C1C13]">
                      {isEn ? item.q_en : item.q_bn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-emerald-800 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#596F62] leading-relaxed border-t border-[#111827] pt-3">
                      {isEn ? item.a_en : item.a_bn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Verified Reviews + VIP WhatsApp Harvest Alert */}
      {isBlockVisible('lead_magnet') && (
        <section className="py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  name: 'তানভীর আহমেদ',
                  area: 'ধানমন্ডি • ২০ কেজি হিমসাগর',
                  quote: 'একটি আমও নষ্ট বা থেঁতলে যায়নি। খাঁটি রাজশাহীর সুবাসে পুরো ঘর ভরে গিয়েছিল!',
                },
                {
                  name: 'নুসরাত জাহান',
                  area: 'বনানী • ১০ কেজি ল্যাংড়া',
                  quote: 'বাচ্চাদের জন্য ফরমালিনমুক্ত আসল আম খুঁজছিলাম। দারুণ প্যাকিং আর ঠিক সময়ে ডেলিভারি।',
                },
                {
                  name: 'আসিফ মাহমুদ',
                  area: 'উত্তরা • কর্পোরেট গিফট',
                  quote: 'লাইভ ট্র্যাকিং লিংক আর গিফট নোটের ব্যবস্থা ক্লায়েন্টরা খুব পছন্দ করেছে।',
                },
              ].map((rev) => (
                <div key={rev.name} className="bg-white rounded p-6 border border-[#111827] shadow-none flex flex-col justify-between">
                  <div>
                    <div className="flex gap-0.5 text-amber-500 mb-3">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#2C4034] leading-relaxed mb-5">“{rev.quote}”</p>
                  </div>
                  <div className="pt-3 border-t border-[#111827]">
                    <p className="font-extrabold text-sm text-[#0C1C13]">{rev.name}</p>
                    <p className="text-xs text-[#596F62]">{rev.area}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="relative rounded p-8 sm:p-12 obsidian-mesh text-white text-center overflow-hidden shadow-none">
              <div className="max-w-xl mx-auto relative z-10 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-amber-400/20 border border-[#111827] text-amber-300 text-xs font-extrabold">
                  {isEn ? 'VIP WhatsApp Harvest Alerts' : 'ভিআইপি হোয়াটসঅ্যাপ এলার্ট'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {isEn ? 'Get Notified the Morning Each Variety Ripens' : 'নতুন ব্যাচ পাড়ার দিনেই হোয়াটসঅ্যাপে খবর পান'}
                </h2>
                <form onSubmit={handleLeadSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <select
                    value={leadVariety}
                    onChange={(e) => setLeadVariety(e.target.value)}
                    className="px-4 py-3 rounded bg-white/10 border border-[#111827] text-white text-sm font-semibold focus:outline-none"
                  >
                    <option value="Himsagar (May 30)" className="text-black">Himsagar (May 30)</option>
                    <option value="Gopalbhog (May 22)" className="text-black">Gopalbhog (May 22)</option>
                    <option value="Langra (Jun 10)" className="text-black">Langra (Jun 10)</option>
                    <option value="Amrapali (Jun 15)" className="text-black">Amrapali (Jun 15)</option>
                  </select>
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder={isEn ? 'WhatsApp (01711...)' : 'হোয়াটসঅ্যাপ নম্বর (01711...)'}
                    className="flex-1 px-5 py-3 rounded bg-white text-[#0C1C13] text-sm font-semibold focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 rounded mango-badge text-[#111827] text-sm font-extrabold shadow-none hover:scale-[1.02] transition shrink-0"
                  >
                    {leadSaved ? (isEn ? 'Subscribed ✓' : 'যুক্ত হয়েছে ✓') : isEn ? 'Notify Me' : 'এলার্ট চালু'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Product Quick-View Modal */}
      {quickViewVariety && (() => {
        const v = quickViewVariety;
        const meta = VARIETY_META[v.id] || { pieces_10kg: '30–36 pcs', ripening: '2–3 days', origin: 'Rajshahi Barind' };
        const w = selectedWeights[v.id] || 10;
        const price = w === 20 ? v.price_20kg : v.price_10kg;
        return (
          <div
            className="fixed inset-0 z-[220] bg-[#111827]/55 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setQuickViewVariety(null)}
          >
            <div
              className="bg-white rounded max-w-xl w-full overflow-hidden shadow-none max-h-[90vh] overflow-y-auto thin-scroll"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/9] bg-[#143F2B]">
                <img src={v.image_url} alt={v.name_en} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setQuickViewVariety(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded bg-black/50 text-white hover:bg-black flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">{meta.origin}</span>
                  <h3 className="text-2xl font-extrabold text-[#111827]">
                    {isEn ? v.name_en : v.name_bn}
                  </h3>
                  <p className="text-sm text-[#596F62] mt-1">{isEn ? v.notes_en : v.notes_bn}</p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded bg-[#FAF8F3] border border-[#111827]">
                    <span className="block text-[10px] font-bold text-[#596F62] uppercase">10kg Count</span>
                    <span className="block text-sm font-extrabold text-[#111827] mt-0.5">{meta.pieces_10kg}</span>
                  </div>
                  <div className="p-3 rounded bg-[#FAF8F3] border border-[#111827]">
                    <span className="block text-[10px] font-bold text-[#596F62] uppercase">Ripens In</span>
                    <span className="block text-sm font-extrabold text-[#111827] mt-0.5">{meta.ripening}</span>
                  </div>
                  <div className="p-3 rounded bg-[#FAF8F3] border border-[#111827]">
                    <span className="block text-[10px] font-bold text-[#596F62] uppercase">Harvest</span>
                    <span className="block text-sm font-extrabold text-[#111827] mt-0.5">{v.harvest_date_en}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded bg-emerald-50 border border-[#111827] text-xs text-emerald-950">
                  <strong>{isEn ? 'Home Ripening Guide:' : 'পাকানোর নির্দেশনা:'}</strong>{' '}
                  {isEn
                    ? 'Open the crate upon arrival and keep mangoes spread out in a cool ventilated room (not AC/fridge) until fragrant.'
                    : 'ডেলিভারি পাওয়ার পর ক্যারেট খুলে খোলা বাতাসে (ফ্রিজে নয়) রাখুন; ২–৩ দিনে প্রাকৃতিকভাবে সুগন্ধি হয়ে পাকবে।'}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-2xl font-extrabold text-[#111827]">৳{price.toLocaleString()}</span>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(v, w);
                      setQuickViewVariety(null);
                    }}
                    className="px-6 py-3 rounded mango-badge text-[#111827] text-sm font-extrabold shadow-none"
                  >
                    {isEn ? `Add ${w}kg Crate` : `${w} কেজি ঝুড়িতে নিন`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Slide-out Cart Drawer with Free Delivery Progress Bar */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[200] bg-[#111827]/55 backdrop-blur-sm flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <aside className="w-full max-w-md bg-white h-full shadow-none flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-[#111827] flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-[#111827]">
                  {isEn ? 'Your Mango Crate' : 'আপনার আমের ঝুড়ি'}
                </h3>
                <p className="text-xs text-[#596F62]">
                  {isEn ? `${totalCartItems} crate(s) • Saved automatically` : `${totalCartItems}টি ক্যারেট • অটো-সেভড`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="w-9 h-9 rounded bg-[#F3EFE6] hover:bg-[#143F2B] hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Dhaka Delivery Progress Bar */}
            {cart.length > 0 && (
              <div className="px-5 py-3 bg-emerald-50 border-b border-[#111827]/80 space-y-1.5">
                <p className="text-xs font-extrabold text-emerald-950">
                  {unlockedFreeDelivery
                    ? isEn
                      ? '🎉 FREE Dhaka Delivery Unlocked!'
                      : '🎉 আপনি ফ্রি ঢাকা ডেলিভারি আনলক করেছেন!'
                    : isEn
                    ? `Add ৳${amountToFreeDelivery.toLocaleString()} more for FREE Dhaka Delivery!`
                    : `আরও ৳${amountToFreeDelivery.toLocaleString()} যোগ করলেই ফ্রি ঢাকা ডেলিভারি!`}
                </p>
                <div className="h-2 rounded bg-emerald-200 overflow-hidden">
                  <div
                    className="h-full rounded bg-emerald-700 transition-all duration-300"
                    style={{ width: `${Math.min(100, (cartSubtotal / freeDeliveryThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="p-5 flex-1 overflow-y-auto space-y-4 thin-scroll">
              {cart.length === 0 ? (
                <div className="text-center py-16 space-y-2 text-[#596F62]">
                  <Package className="w-12 h-12 mx-auto opacity-30" />
                  <p className="font-extrabold text-[#0C1C13]">{isEn ? 'Your crate is empty' : 'আপনার ঝুড়ি খালি'}</p>
                  <p className="text-xs">{isEn ? 'Pick a 10 kg or 20 kg crate to start.' : 'অর্ডার করতে যেকোনো ক্যারেট যুক্ত করুন।'}</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="flex items-center gap-3.5 pb-4 border-b border-[#111827]">
                    <img src={item.image_url} alt={item.variety_name_en} className="w-16 h-16 rounded object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold text-sm text-[#0C1C13] truncate">
                        {isEn ? item.variety_name_en : item.variety_name_bn}
                      </p>
                      <p className="text-xs text-[#596F62]">{item.weight_kg} kg Crate</p>
                      <p className="font-extrabold text-sm text-amber-700 mt-0.5">
                        ৳{(item.unit_price_bdt * item.quantity).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-[#F3EFE6] p-1 rounded">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="w-7 h-7 rounded bg-white hover:bg-[#143F2B] hover:text-white flex items-center justify-center shadow-none transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-extrabold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        className="w-7 h-7 rounded bg-white hover:bg-[#143F2B] hover:text-white flex items-center justify-center shadow-none transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 border-t border-[#111827] bg-[#FAF8F3] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#596F62]">{isEn ? 'Subtotal' : 'সাবটোটাল'}</span>
                <span className="text-xl font-extrabold text-[#111827]">৳{cartSubtotal.toLocaleString()}</span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  setDrawerOpen(false);
                  setCreatedOrder(null);
                  setCheckoutOpen(true);
                }}
                className="w-full py-3.5 rounded mango-badge text-[#111827] font-extrabold text-sm shadow-none disabled:opacity-40 flex items-center justify-center gap-2 transition"
              >
                <span>{isEn ? 'Proceed to Checkout' : 'অর্ডার সম্পন্ন করুন'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Industry-Standard Dhaka Checkout Modal (Validation + Coupons + bKash/Nagad TrxID) */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-[250] bg-[#111827]/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="bg-white rounded w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 sm:p-7 shadow-none thin-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#111827]">
              <h3 className="font-extrabold text-lg text-[#111827]">
                {createdOrder
                  ? isEn
                    ? 'Order Confirmed!'
                    : 'অর্ডার সফল হয়েছে!'
                  : isEn
                  ? 'Dhaka Express Checkout'
                  : 'ঢাকা হোম ডেলিভারি চেকআউট'}
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="w-9 h-9 rounded bg-[#F3EFE6] hover:bg-[#143F2B] hover:text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createdOrder ? (
              <div className="text-center space-y-5 py-2">
                <div className="w-16 h-16 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <h4 className="text-xl font-extrabold text-[#111827]">
                    {createdOrder.order_code} • {createdOrder.tracking_code}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#596F62] mt-1">
                    {isEn
                      ? 'SMS & WhatsApp confirmation logged. Track your crate live anytime.'
                      : 'আপনার অর্ডার নিশ্চিত হয়েছে এবং এসএমএস/হোয়াটসঅ্যাপ নোটিফিকেশন পাঠানো হয়েছে।'}
                  </p>
                </div>

                <div className="bg-[#FAF8F3] rounded p-4 text-left text-xs sm:text-sm space-y-2 border border-[#111827]">
                  <div className="flex justify-between">
                    <span className="text-[#596F62]">{isEn ? 'Customer' : 'গ্রাহক'}</span>
                    <span className="font-bold">{createdOrder.customer_name} ({createdOrder.customer_phone})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#596F62]">{isEn ? 'Payment' : 'পেমেন্ট'}</span>
                    <span className="font-bold">
                      {createdOrder.payment_method}
                      {createdOrder.payment_trx_id ? ` • ${createdOrder.payment_trx_id}` : ''}
                    </span>
                  </div>
                  {createdOrder.discount_bdt > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Promo ({createdOrder.coupon_code})</span>
                      <span>−৳{createdOrder.discount_bdt}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-dashed border-black/15 text-base font-extrabold text-[#111827]">
                    <span>{isEn ? 'Total' : 'সর্বমোট'}</span>
                    <span>৳{createdOrder.total_bdt.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  <a
                    href={`/track?code=${createdOrder.tracking_code}`}
                    className="px-5 py-3 rounded mango-badge text-[#111827] text-xs sm:text-sm font-extrabold shadow-none"
                  >
                    {isEn ? 'Track Live Now' : 'লাইভ ট্র্যাক দেখুন'}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyText(createdOrder.tracking_code, 'Tracking ID')}
                    className="px-5 py-3 rounded bg-[#143F2B] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Tracking ID</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#2C4034] mb-1">
                      {isEn ? 'Full Name *' : 'আপনার নাম *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder={isEn ? 'Tanvir Ahmed' : 'তানভীর আহমেদ'}
                      className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none focus:border-emerald-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#2C4034] mb-1">
                      {isEn ? 'BD Mobile (11 digits) *' : 'মোবাইল নম্বর (১১ সংখ্যা) *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => {
                        setBuyerPhone(e.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      placeholder="01711223344"
                      className={`w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border text-sm font-semibold focus:outline-none ${
                        phoneError ? 'border-red-500' : 'border-[#111827] focus:border-emerald-800'
                      }`}
                    />
                  </div>
                </div>
                {phoneError && (
                  <p className="text-xs font-bold text-red-600 flex items-center gap-1 -mt-2">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{phoneError}</span>
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#2C4034] mb-1">
                    {isEn ? 'Dhaka Area *' : 'ঢাকার ডেলিভারি এরিয়া *'}
                  </label>
                  <select
                    value={buyerZone}
                    onChange={(e) => setBuyerZone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none focus:border-emerald-800"
                  >
                    {dhakaZones.map((z) => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                    <option value="Dhaka Suburb (Savar / Gazipur)">Dhaka Suburb (Savar / Gazipur)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2C4034] mb-1">
                    {isEn ? 'Full Address *' : 'বাসার সম্পূর্ণ ঠিকানা *'}
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    placeholder={isEn ? 'House, Road, Flat...' : 'বাড়ি নং, রোড নং, ফ্ল্যাট...'}
                    className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none focus:border-emerald-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#2C4034] mb-1">
                      {isEn ? 'Email (PDF Invoice)' : 'ইমেইল (ইনভয়েস)'}
                    </label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="name@email.com"
                      className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#2C4034] mb-1">
                      {isEn ? 'Gift Note (Optional)' : 'গিফট নোট (ঐচ্ছিক)'}
                    </label>
                    <input
                      type="text"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder={isEn ? 'Happy Summer!' : 'শুভেচ্ছা বার্তা...'}
                      className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Promo / Coupon Code Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#2C4034]">
                    {isEn ? 'Promo / Coupon Code' : 'প্রোমো / কুপন কোড'}
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#879C8F] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="BARENDRA100"
                        className="w-full pl-9 pr-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-extrabold uppercase tracking-wider"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold"
                    >
                      {isEn ? 'Apply' : 'প্রয়োগ'}
                    </button>
                  </div>
                  {couponError && <p className="text-[11px] font-bold text-red-600">{couponError}</p>}
                  {activeCoupons.length > 0 && !appliedCoupon && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {activeCoupons.slice(0, 3).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className="px-2 py-0.5 rounded bg-amber-50 border border-[#111827] text-[10px] font-extrabold text-amber-900 hover:bg-amber-100"
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Payment Method + bKash/Nagad Merchant Proof */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#2C4034]">
                    {isEn ? 'Payment Method' : 'পেমেন্ট পদ্ধতি'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['COD', 'bKash', 'Nagad'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`py-2.5 rounded text-xs font-extrabold border transition ${
                          paymentMethod === m
                            ? 'bg-emerald-50 border-emerald-800 text-emerald-950'
                            : 'bg-white border-[#111827] text-[#596F62]'
                        }`}
                      >
                        {m === 'COD' ? (isEn ? 'Cash on Delivery' : 'ক্যাশ অন ডেলিভারি') : m}
                      </button>
                    ))}
                  </div>

                  {paymentMethod !== 'COD' && (
                    <div className="p-3.5 rounded bg-pink-50/70 border border-[#111827] space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-pink-950">
                            Send Money ({paymentMethod} Merchant)
                          </p>
                          <p className="font-mono font-extrabold text-sm text-pink-900">
                            {paymentMethod === 'bKash'
                              ? settings.bkash_merchant_number || '01711-009988'
                              : settings.nagad_merchant_number || '01819-009988'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              paymentMethod === 'bKash'
                                ? settings.bkash_merchant_number || '01711-009988'
                                : settings.nagad_merchant_number || '01819-009988',
                              paymentMethod
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-white border border-[#111827] font-extrabold text-pink-900"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={paymentTrxId}
                        onChange={(e) => setPaymentTrxId(e.target.value)}
                        placeholder={isEn ? `Enter ${paymentMethod} TrxID (e.g. BKH8921X)` : `${paymentMethod} TrxID লিখুন (উদা: BKH8921X)`}
                        className="w-full px-3 py-2 rounded bg-white border border-[#111827] text-xs font-mono font-bold uppercase focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="bg-[#FAF8F3] rounded p-4 border border-[#111827] space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#596F62]">
                    <span>{isEn ? 'Crates Subtotal' : 'আমের মূল্য'}</span>
                    <span className="font-bold">৳{cartSubtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[#596F62]">
                    <span>{isEn ? 'Dhaka Delivery' : 'ডেলিভারি ফি'}</span>
                    <span className="font-bold">
                      {effectiveDeliveryFee === 0 ? (
                        <span className="text-emerald-700 font-extrabold">FREE</span>
                      ) : (
                        `৳${effectiveDeliveryFee}`
                      )}
                    </span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Promo ({appliedCoupon.code})</span>
                      <span>−৳{appliedCoupon.discount_bdt}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-dashed border-black/15 text-base font-extrabold text-[#111827]">
                    <span>{isEn ? 'Total Payable' : 'সর্বমোট প্রদেয়'}</span>
                    <span>৳{grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded mango-badge text-[#111827] font-extrabold text-sm shadow-none hover:opacity-95 transition"
                >
                  {isEn ? `Confirm Order (৳${grandTotal.toLocaleString()})` : `অর্ডার নিশ্চিত করুন (৳${grandTotal.toLocaleString()})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Desktop WhatsApp Button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden lg:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2 px-4 py-2.5 rounded bg-[#25D366] hover:bg-[#20BA59] border border-[#111827] text-[#111827] font-extrabold text-xs transition"
      >
        <MessageCircle className="w-4 h-4" />
        <span>{isEn ? 'WhatsApp Order' : 'হোয়াটসঅ্যাপ অর্ডার'}</span>
      </a>

      {/* Clean Full-Width Mobile Sticky Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex items-center gap-2 p-2.5 bg-[#FAF8F3] border-t border-[#111827]">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="w-11 h-10 rounded bg-[#25D366] border border-[#111827] text-[#111827] flex items-center justify-center shrink-0"
          aria-label="WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex-1 py-2.5 px-4 rounded mango-badge border border-[#111827] text-[#111827] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>
            {isEn ? 'View Crate' : 'অর্ডার সম্পন্ন করুন'} (৳{cartSubtotal.toLocaleString()})
          </span>
        </button>
      </div>
    </div>
  );
}
