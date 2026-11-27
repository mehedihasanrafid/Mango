import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  ShoppingBasket,
  ShieldCheck,
  ArrowRight,
  Calendar,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Plus,
  MessageCircle,
  Copy,
  CheckCircle2,
  X,
  BellRing,
  Globe,
} from 'lucide-react';
import {
  API_BASE_URL,
  STORE_CONFIG,
  HERO_SLIDES,
  VARIETIES,
  CALENDAR_ROWS,
  DATE_CHECKPOINTS,
  DHAKA_ZONES,
} from '../data/storeData.js';

export default function StorefrontApp({ children, initialLang = 'bn' }) {
  const [lang, setLang] = useState(initialLang);
  const isEn = lang === 'en';

  // Live API-backed Storefront State (falls back to static storeData.js immediately)
  const [storeConfig, setStoreConfig] = useState(STORE_CONFIG);
  const [varieties, setVarieties] = useState(VARIETIES);
  const [heroSlides, setHeroSlides] = useState(HERO_SLIDES);
  const [calendarRows, setCalendarRows] = useState(CALENDAR_ROWS);
  const [dateCheckpoints, setDateCheckpoints] = useState(DATE_CHECKPOINTS);
  const [dhakaZones, setDhakaZones] = useState(DHAKA_ZONES);

  // Interactive Hero State
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroAutoplay, setHeroAutoplay] = useState(true);

  // Catalog & Calendar State
  const [activeFilter, setActiveFilter] = useState('all');
  const [calendarDateKey, setCalendarDateKey] = useState('all');
  const [selectedWeights, setSelectedWeights] = useState({
    gopalbhog: 10,
    himsagar: 10,
    langra: 10,
    amrapali: 10,
    fazli: 20,
    gourmati: 10,
  });

  // Cart & Modals State
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [savedOrderId, setSavedOrderId] = useState(null);

  // Dhaka Order Form State
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerZone, setBuyerZone] = useState(DHAKA_ZONES[0]);
  const [paymentMethod, setPaymentMethod] = useState('ক্যাশ অন ডেলিভারি (ঢাকা)');
  const [buyerAddress, setBuyerAddress] = useState('');

  // Lead Magnet State (Harvest Alert)
  const [leadPhone, setLeadPhone] = useState('');
  const [leadVariety, setLeadVariety] = useState('হিমসাগর (৩০ মে)');
  const [leadSaved, setLeadSaved] = useState(false);

  // UTM Source Capture
  const [utmSource, setUtmSource] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const src = params.get('utm_source') || params.get('ref') || '';
    if (src) setUtmSource(src);

    // Fetch live data from Express + SQLite backend
    fetch(`${API_BASE_URL}/storefront`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.config) setStoreConfig((prev) => ({ ...prev, ...data.config }));
        if (Array.isArray(data.varieties) && data.varieties.length > 0) setVarieties(data.varieties);
        if (Array.isArray(data.heroSlides) && data.heroSlides.length > 0) setHeroSlides(data.heroSlides);
        if (Array.isArray(data.calendarRows) && data.calendarRows.length > 0) setCalendarRows(data.calendarRows);
        if (Array.isArray(data.dateCheckpoints) && data.dateCheckpoints.length > 0) setDateCheckpoints(data.dateCheckpoints);
        if (Array.isArray(data.dhakaZones) && data.dhakaZones.length > 0) {
          setDhakaZones(data.dhakaZones);
          setBuyerZone(data.dhakaZones[0]);
        }
      })
      .catch(() => {
        // Offline or Express not running: seamless fallback to storeData.js
      });
  }, []);

  useEffect(() => {
    if (!heroAutoplay) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [heroAutoplay, heroSlides.length]);

  const triggerToast = (msg) => {
    setToast(msg);
    clearTimeout(window.__poToastTimer);
    window.__poToastTimer = setTimeout(() => setToast(''), 2800);
  };

  const filteredVarieties = useMemo(() => {
    if (activeFilter === 'all') return varieties;
    return varieties.filter((v) => v.phase === activeFilter);
  }, [activeFilter, varieties]);

  const activeCheckpoint = useMemo(
    () => dateCheckpoints.find((c) => c.key === calendarDateKey) || dateCheckpoints[0],
    [calendarDateKey, dateCheckpoints]
  );

  const readyCalendarRows = useMemo(() => {
    if (activeCheckpoint.score === null) return [];
    return calendarRows.filter((r) => r.dayScore === 0 || r.dayScore <= activeCheckpoint.score);
  }, [activeCheckpoint, calendarRows]);

  const getPriceForWeight = (variety, weight) => {
    if (weight === 20) return Number(variety.price20kg) || 2900;
    return Number(variety.price10kg) || 1500;
  };

  const totalCrates = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const totalKg = useMemo(() => cart.reduce((s, i) => s + i.qty * i.weight, 0), [cart]);
  const totalAmount = useMemo(() => cart.reduce((s, i) => s + i.qty * (i.price || 0), 0), [cart]);

  const addToCart = (id) => {
    const variety = varieties.find((v) => v.id === id);
    if (!variety) return;
    if (variety.inStock === false) {
      triggerToast(isEn ? 'This variety is currently out of stock.' : 'এই জাতটি বর্তমানে স্টকে নেই।');
      return;
    }
    const weight = selectedWeights[id] || 10;
    const price = getPriceForWeight(variety, weight);
    const key = `${id}-${weight}`;
    const displayName = isEn ? variety.nameEn || variety.name : variety.name;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1, price } : i));
      }
      return [...prev, { key, id, name: variety.name, nameEn: variety.nameEn || variety.name, weight, qty: 1, price }];
    });
    triggerToast(
      isEn
        ? `Added: ${displayName} (${weight} kg crate — ৳${price.toLocaleString()})`
        : `যোগ হয়েছে: ${variety.name} (${weight} কেজি ক্যারেট — ৳${price.toLocaleString()})`
    );
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const buildOrderSummary = () => {
    const itemsText =
      cart.length > 0
        ? cart
            .map(
              (i) =>
                `- ${isEn ? i.nameEn || i.name : i.name}: ${i.qty} x ${i.weight} kg (৳${(
                  i.qty * (i.price || 0)
                ).toLocaleString()})`
            )
            .join('\n')
        : isEn
        ? '- [Select mango variety & 10/20 kg crate]'
        : '- [আমের জাত ও ১০/২০ কেজি ক্যারেট নির্বাচন করুন]';

    const lines = isEn
      ? [
          `Rajshahi Mango Order (Dhaka Home Delivery)${savedOrderId ? ` #${savedOrderId}` : ''}`,
          '----------------------------------',
          `Customer: ${buyerName.trim() || '[Customer Name]'}`,
          `Mobile/WhatsApp: ${buyerPhone.trim() || '[Phone Number]'}`,
          `Dhaka Zone: ${buyerZone}`,
          `Address: ${buyerAddress.trim() || '[Dhaka Address]'}`,
          `Payment: ${paymentMethod}`,
          '',
          'Selected Crates:',
          itemsText,
          `Total Weight: ${totalKg} kg`,
          `Estimated Total: ৳${totalAmount.toLocaleString()}`,
        ]
      : [
          `রাজশাহীর আম অর্ডার (ঢাকা হোম ডেলিভারি)${savedOrderId ? ` #${savedOrderId}` : ''}`,
          '----------------------------------',
          `ক্রেতা: ${buyerName.trim() || '[ক্রেতার নাম]'}`,
          `মোবাইল/WhatsApp: ${buyerPhone.trim() || '[মোবাইল নম্বর]'}`,
          `ঢাকা এলাকা: ${buyerZone}`,
          `ঠিকানা: ${buyerAddress.trim() || '[ঢাকার ঠিকানা]'}`,
          `পেমেন্ট: ${paymentMethod}`,
          '',
          'আমের তালিকা:',
          itemsText,
          `মোট ওজন: ${totalKg} কেজি`,
          `মোট আনুমানিক মূল্য: ৳${totalAmount.toLocaleString()}`,
        ];
    if (utmSource) lines.push(`Campaign Source: ${utmSource}`);
    return lines.join('\n');
  };

  const orderSummaryText = buildOrderSummary();
  const whatsappUrl = `https://wa.me/${storeConfig.whatsappNumber}?text=${encodeURIComponent(orderSummaryText)}`;

  const copyText = (text) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => triggerToast(isEn ? 'Order text copied!' : 'অর্ডার টেক্সট কপি হয়েছে!'))
        .catch(() => triggerToast(isEn ? 'Select and copy the text.' : 'টেক্সট সিলেক্ট করে কপি করুন।'));
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      triggerToast(isEn ? 'Please add at least one mango crate first.' : 'অনুগ্রহ করে অন্তত একটি আমের ক্যারেট যোগ করুন।');
      document.getElementById('varieties')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          buyerPhone,
          buyerZone,
          buyerAddress,
          paymentMethod,
          items: cart,
          totalCrates,
          totalKg,
          totalAmount,
          utmSource,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.orderId) setSavedOrderId(data.orderId);
      }
    } catch {
      // Continues to WhatsApp modal even if backend is offline
    }

    setModalOpen(true);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadPhone.trim()) return;
    try {
      await fetch(`${API_BASE_URL}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: leadPhone,
          variety: leadVariety,
          utmSource,
        }),
      });
    } catch {
      // Fallback safely
    }
    setLeadSaved(true);
    triggerToast(isEn ? 'Subscribed to harvest alerts!' : 'সফলভাবে মৌসুম অ্যালার্ট তালিকায় যুক্ত হয়েছেন!');
  };

  const currentSlide = heroSlides[heroIndex] || heroSlides[0];

  return (
    <>
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-[#FDFBF7]/95 backdrop-blur border-b border-amber-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl orchard-gradient flex items-center justify-center text-amber-300 shadow-sm">
              <Sprout className="w-5 h-5" />
            </span>
            <div>
              <span className="font-bold text-emerald-950 tracking-tight block leading-none">
                {isEn ? storeConfig.brandNameEn || 'Padma Orchard' : storeConfig.brandName}
              </span>
              <span className="text-[11px] font-medium text-amber-700 tracking-wide">
                {isEn ? storeConfig.routeTagEn || 'Rajshahi → Dhaka Delivery' : storeConfig.routeTag}
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-emerald-900">
            <a href="#varieties" className="hover:text-amber-600 transition-colors">
              {isEn ? 'Varieties' : 'আমের জাত'}
            </a>
            <a href="#calendar" className="hover:text-amber-600 transition-colors">
              {isEn ? '2026 Calendar' : '২০২৬ ক্যালেন্ডার'}
            </a>
            <a href="#promise" className="hover:text-amber-600 transition-colors">
              {isEn ? 'Our Promise' : 'আমাদের নিশ্চয়তা'}
            </a>
            <a href="#poster" className="hover:text-amber-600 transition-colors">
              {isEn ? 'Campaign Poster' : 'প্রচারণা পোস্টার'}
            </a>
            <a href="#order" className="hover:text-amber-600 transition-colors">
              {isEn ? 'Dhaka Order' : 'ঢাকায় অর্ডার'}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Bilingual Switcher (/bn/ & /en/) */}
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-emerald-950 text-xs font-bold transition-colors"
              title="Switch Language (Bangla / English)"
            >
              <Globe className="w-3.5 h-3.5 text-amber-600" />
              <span>{isEn ? 'বাংলা' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <ShoppingBasket className="w-4 h-4 text-amber-300" />
              <span>{isEn ? 'Crate' : 'ক্যারেট'}</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-amber-400 text-emerald-950 text-xs font-bold">
                {totalCrates}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Hero Section */}
      <section id="top" className="relative overflow-hidden py-8 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300/70 text-amber-900 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>
                {isEn
                  ? storeConfig.bannerAnnouncementEn || '100% Carbide & Formalin Free • Official 2026 Harvest Schedule'
                  : storeConfig.bannerAnnouncementBn || '১০০% কার্বাইড ও ফরমালিন মুক্ত • ২০২৬ সরকারি সূচি অনুযায়ী'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-emerald-950 tracking-tight leading-[1.18]">
              {isEn ? (
                storeConfig.heroTitleEn || 'Tree-Ripened Authentic Rajshahi Mangoes, Delivered Direct to Your Dhaka Home.'
              ) : (
                <>
                  গাছপাকা <span className="text-amber-600">রাজশাহীর খাঁটি আম</span>, সরাসরি আপনার ঢাকার বাসায়।
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              {isEn ? storeConfig.heroSubtitleEn : storeConfig.heroSubtitleBn}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#varieties"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl mango-badge text-white font-bold shadow-md hover:opacity-95 transition-opacity"
              >
                <span>{isEn ? 'Order 10 / 20 kg Crate' : '১০ / ২০ কেজি ক্যারেট অর্ডার করুন'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#calendar"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-emerald-200 text-emerald-900 font-bold hover:bg-emerald-50 transition-colors"
              >
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>{isEn ? '2026 Mango Calendar' : 'ম্যাঙ্গো ক্যালেন্ডার দেখুন'}</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-amber-200/70">
              <div>
                <p className="text-xs text-gray-500 font-medium">{isEn ? 'Origin' : 'উৎস'}</p>
                <p className="text-sm font-bold text-emerald-950">{isEn ? 'Rajshahi Orchards' : 'রাজশাহীর বাগান'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{isEn ? 'Delivery Speed' : 'ডেলিভারি সময়'}</p>
                <p className="text-sm font-bold text-emerald-950">{isEn ? '24–48h in Dhaka' : '২৪–৪৮ ঘণ্টায় ঢাকায়'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{isEn ? 'Crate Sizes' : 'ক্যারেট সাইজ'}</p>
                <p className="text-sm font-bold text-emerald-950">{isEn ? '10 kg & 20 kg' : '১০ কেজি ও ২০ কেজি'}</p>
              </div>
            </div>
          </div>

          {/* Interactive 4-Slide Orchard Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-emerald-950">
              <img
                src={currentSlide.src}
                alt={isEn ? currentSlide.thumbLabelEn || currentSlide.thumbLabel : currentSlide.thumbLabel}
                className="w-full h-auto object-cover transition-opacity duration-300"
              />

              <button
                type="button"
                aria-label="Previous Slide"
                onClick={() => setHeroIndex((heroIndex - 1 + heroSlides.length) % heroSlides.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-emerald-950/70 hover:bg-emerald-950 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next Slide"
                onClick={() => setHeroIndex((heroIndex + 1) % heroSlides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-emerald-950/70 hover:bg-emerald-950 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 left-3 right-3 bg-emerald-950/85 backdrop-blur-sm text-white px-4 py-3 rounded-2xl flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-amber-300 font-bold">
                    {isEn ? currentSlide.tagEn || currentSlide.tag : currentSlide.tag}
                  </p>
                  <p className="text-sm font-medium">
                    {isEn ? currentSlide.captionEn || currentSlide.caption : currentSlide.caption}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHeroAutoplay((v) => !v)}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg bg-amber-400 text-emerald-950 text-xs font-bold hover:bg-amber-300 transition-colors"
                >
                  {isEn
                    ? heroAutoplay
                      ? 'Auto: ON'
                      : 'Auto: OFF'
                    : heroAutoplay
                    ? 'অটো-প্লে: চালু'
                    : 'অটো-প্লে: বন্ধ'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`relative rounded-xl overflow-hidden border-2 transition-all text-left ${
                    idx === heroIndex
                      ? 'border-amber-500 ring-2 ring-amber-300'
                      : 'border-white/80 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={slide.src}
                    alt={isEn ? slide.thumbLabelEn || slide.thumbLabel : slide.thumbLabel}
                    className="w-full h-14 object-cover"
                  />
                  <span className="block bg-emerald-950/85 text-white text-[10px] font-bold px-1.5 py-0.5 truncate">
                    {isEn ? slide.thumbLabelEn || slide.thumbLabel : slide.thumbLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Varieties & Crate Builder (10 kg / 20 kg) */}
      <section id="varieties" className="py-12 sm:py-16 bg-white border-y border-amber-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                {isEn ? 'Direct From Orchard' : 'বাগান থেকে সরাসরি'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {isEn ? 'Finest Rajshahi Mango Varieties' : 'রাজশাহীর সেরা আমের জাতসমূহ'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {isEn ? (
                  <>
                    Choose a <strong>10 kg</strong> or <strong>20 kg</strong> breathable crate for each variety and add
                    to your order.
                  </>
                ) : (
                  <>
                    প্রতিটি জাতের জন্য <strong>১০ কেজি</strong> অথবা <strong>২০ কেজির</strong> ক্যারেট বেছে নিয়ে অর্ডার
                    তালিকায় যোগ করুন।
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: isEn ? 'All Varieties' : 'সব জাত' },
                { id: 'early', label: isEn ? 'Early (May)' : 'আগাম (মে)' },
                { id: 'peak', label: isEn ? 'Peak (June)' : 'ভরা মৌসুম (জুন)' },
                { id: 'late', label: isEn ? 'Late (July)' : 'নাবি ও বারোমাসি' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    activeFilter === tab.id
                      ? 'bg-emerald-900 text-white'
                      : 'bg-amber-50 text-emerald-900 hover:bg-amber-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVarieties.map((v) => {
              const weight = selectedWeights[v.id] || 10;
              const price = getPriceForWeight(v, weight);
              const outOfStock = v.inStock === false;
              const crateOpts = Array.isArray(v.crateOptions) ? v.crateOptions : [10, 20];

              return (
                <div
                  key={v.id}
                  className="rounded-2xl border border-amber-200/80 bg-[#FDFBF7] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-emerald-950">
                      <img
                        src={v.img}
                        alt={isEn ? v.nameEn || v.name : v.name}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                      {v.giTag && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-950/90 text-amber-300 text-[11px] font-bold">
                          {v.giTag}
                        </span>
                      )}
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-emerald-950 text-[11px] font-bold">
                        {isEn ? `Harvest: ${v.harvestDateEn || v.harvestDate}` : `সংগ্রহ: ${v.harvestDate}`}
                      </span>
                    </div>

                    <div className="p-5 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-extrabold text-lg text-emerald-950">
                          {isEn ? v.nameEn || v.name : v.name}
                        </h3>
                        <span className="text-base font-extrabold text-emerald-900 bg-amber-100 px-2.5 py-0.5 rounded-lg">
                          ৳{price.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-amber-700 font-semibold mb-2">{v.subtitle}</p>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {isEn ? v.notesEn || v.notes : v.notes}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-amber-200/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gray-600">
                        {isEn ? 'Crate Weight:' : 'ক্যারেট ওজন:'}
                      </span>
                      <div className="flex gap-1.5">
                        {crateOpts.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedWeights((prev) => ({ ...prev, [v.id]: opt }))}
                            className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                              weight === opt
                                ? 'bg-emerald-900 text-white border-emerald-900'
                                : 'bg-white text-emerald-900 border-amber-300 hover:bg-amber-50'
                            }`}
                          >
                            {opt} {isEn ? 'kg' : 'কেজি'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-amber-800">
                        {outOfStock
                          ? isEn
                            ? 'Out of Stock'
                            : 'স্টক শেষ'
                          : isEn
                          ? `৳${Math.round(price / weight)}/kg incl. crate`
                          : `৳${Math.round(price / weight)}/কেজি (ক্যারেটসহ)`}
                      </span>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => addToCart(v.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-colors ${
                          outOfStock
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-amber-500 hover:bg-amber-600'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Add Crate' : 'ক্যারেটে যোগ করুন'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 2026 Rajshahi Mango Calendar */}
      <section id="calendar" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              {isEn ? 'Interactive Harvest Explorer' : 'ইন্টারঅ্যাক্টিভ মৌসুম খুঁজুন'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
              {isEn ? '2026 Rajshahi Mango Calendar' : '২০২৬ রাজশাহী ম্যাঙ্গো ক্যালেন্ডার'}
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              {isEn
                ? 'To prevent premature harvesting, we strictly follow the official 2026 schedule announced by the Rajshahi District Administration ('
                : 'অপরিপক্ব আম বাজারজাত রোধে আমরা রাজশাহী জেলা প্রশাসনের ২০২৬ সালের নির্ধারিত সময়সূচি অনুসরণ করি ('}
              <a
                href="https://www.tbsnews.net/bangladesh/rajshahi-administration-announces-mango-harvesting-schedule-2026-1435226"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 underline hover:text-amber-600"
              >
                {isEn ? 'The Business Standard' : 'দ্য বিজনেস স্ট্যান্ডার্ড'}
              </a>
              ,{' '}
              <a
                href="https://www.thedailystar.net/news/bangladesh/news/mango-harvest-begins-may-15-4172576"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 underline hover:text-amber-600"
              >
                {isEn ? 'The Daily Star' : 'দ্য ডেইলি স্টার'}
              </a>
              )।
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-amber-200 p-5 mb-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-emerald-950 text-sm sm:text-base">
                  {isEn
                    ? 'Select a date checkpoint to see which varieties are ready to pick:'
                    : 'তারিখ বেছে দেখুন কোন আম তখন গাছ থেকে পাড়া যাবে:'}
                </h3>
                <p className="text-xs text-gray-500">
                  {isEn
                    ? 'Click any date below to highlight varieties naturally matured by that date.'
                    : 'নিচের যেকোনো তারিখে ক্লিক করলে সেই সময়ের উপযোগী আমগুলো হাইলাইট হবে।'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold shrink-0">
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>
                  {activeCheckpoint.score === null
                    ? isEn
                      ? 'Showing full 2026 schedule'
                      : 'সব সময়সূচি দেখানো হচ্ছে'
                    : isEn
                    ? `Harvestable by ${activeCheckpoint.labelEn || activeCheckpoint.label}`
                    : `${activeCheckpoint.label} পর্যন্ত সংগ্রহযোগ্য আম`}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {dateCheckpoints.map((cp) => (
                <button
                  key={cp.key}
                  type="button"
                  onClick={() => setCalendarDateKey(cp.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    calendarDateKey === cp.key
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-amber-50 text-emerald-900 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {isEn ? cp.labelEn || cp.label : cp.label}
                </button>
              ))}
            </div>

            {activeCheckpoint.score !== null && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <p className="text-xs font-bold text-emerald-950">
                  {isEn
                    ? `${readyCalendarRows.length} harvest tiers ready by ${activeCheckpoint.labelEn || activeCheckpoint.label}:`
                    : `${activeCheckpoint.label}-এ বাগান থেকে পাড়ার উপযোগী ${readyCalendarRows.length}টি ধাপ:`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {readyCalendarRows.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => addToCart(r.orderId)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-emerald-950 hover:bg-amber-100 transition-colors"
                    >
                      <span>{isEn ? r.varietyEn || r.variety : r.variety}</span>
                      <span className="text-amber-600">{isEn ? '+ 10 kg' : '+ ১০ কেজি'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-amber-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-emerald-950 text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5 font-semibold">{isEn ? 'Mango Variety' : 'আমের জাত'}</th>
                    <th className="py-3.5 px-5 font-semibold">{isEn ? 'Season Phase' : 'মৌসুম'}</th>
                    <th className="py-3.5 px-5 font-semibold">{isEn ? '2026 Harvest Start' : '২০২৬ সংগ্রহ শুরু'}</th>
                    <th className="py-3.5 px-5 font-semibold">{isEn ? 'Status & Order' : 'অবস্থা ও অর্ডার'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 text-sm">
                  {calendarRows.map((row, idx) => {
                    const isReady =
                      activeCheckpoint.score === null ||
                      row.dayScore === 0 ||
                      row.dayScore <= activeCheckpoint.score;
                    return (
                      <tr
                        key={row.id}
                        className={`${
                          isReady ? (idx % 2 === 0 ? 'bg-white' : 'bg-amber-50/40') : 'bg-gray-50 opacity-50'
                        } transition-opacity`}
                      >
                        <td className="py-3.5 px-5 font-bold text-emerald-950">
                          <div>{isEn ? row.varietyEn || row.variety : row.variety}</div>
                          <div className="text-xs font-normal text-gray-500">
                            {isEn ? row.traitEn || row.trait : row.trait}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-gray-700 font-medium">
                          {isEn ? row.phaseEn || row.phase : row.phase}
                        </td>
                        <td className="py-3.5 px-5 font-bold text-amber-700">
                          {isEn ? row.dateLabelEn || row.dateLabel : row.dateLabel}
                        </td>
                        <td className="py-3.5 px-5">
                          {isReady ? (
                            <button
                              type="button"
                              onClick={() => addToCart(row.orderId)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-bold transition-colors"
                            >
                              {isEn ? '+ Order Crate' : '+ অর্ডার করুন'}
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-gray-400">
                              {isEn ? 'Upcoming' : 'অপেক্ষমাণ'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Static Astro Quality Promise Slot */}
      {children}

      {/* Lead Magnet Banner: Harvest Alert Signup */}
      <section className="py-10 bg-amber-50 border-y border-amber-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <BellRing className="w-4 h-4" />
              <span>{isEn ? 'Harvest Alert & Pre-Booking' : 'মৌসুম অ্যালার্ট ও প্রি-বুকিং'}</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950">
              {isEn
                ? 'Get an instant WhatsApp alert the day Himsagar or Langra picking starts'
                : 'হিমসাগর বা ল্যাংড়া পাড়া শুরু হলেই সবার আগে WhatsApp অ্যালার্ট পান'}
            </h2>
            <p className="text-sm text-gray-600">
              {isEn
                ? 'Leave your WhatsApp number to receive first-batch orchard harvest notifications.'
                : 'আপনার নম্বর দিন—প্রথম ব্যাচের বাছাইকৃত আম ও মৌসুমি অফার সরাসরি আপনার ফোনে পাঠানো হবে।'}
            </p>
          </div>

          {leadSaved ? (
            <div className="px-5 py-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-sm font-bold">
              {isEn
                ? `Thank you! Your number is registered for ${leadVariety} harvest alerts.`
                : `ধন্যবাদ! ${leadVariety}-এর অ্যালার্ট তালিকায় আপনার নম্বর যুক্ত হয়েছে।`}
            </div>
          ) : (
            <form onSubmit={handleLeadSubmit} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
              <select
                value={leadVariety}
                onChange={(e) => setLeadVariety(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-sm font-semibold text-emerald-950"
              >
                <option value="গোপালভোগ (২২ মে)">{isEn ? 'Gopalbhog (May 22)' : 'গোপালভোগ (২২ মে)'}</option>
                <option value="হিমসাগর (৩০ মে)">{isEn ? 'Himsagar (May 30)' : 'হিমসাগর (৩০ মে)'}</option>
                <option value="ল্যাংড়া (১০ জুন)">{isEn ? 'Langra (June 10)' : 'ল্যাংড়া (১০ জুন)'}</option>
                <option value="আম্রপালি (১৫ জুন)">{isEn ? 'Amrapali (June 15)' : 'আম্রপালি (১৫ জুন)'}</option>
              </select>
              <input
                type="tel"
                required
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder={isEn ? 'WhatsApp Number (017...)' : 'WhatsApp নম্বর (017...)'}
                className="px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-bold shrink-0 transition-colors"
              >
                {isEn ? 'Notify Me' : 'অ্যালার্ট চালু করুন'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Poster Showcase + Direct Dhaka Order & WhatsApp Form */}
      <section id="order" className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 items-start">
          <div id="poster" className="lg:col-span-5 bg-white rounded-3xl p-5 border border-amber-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                {isEn ? 'Campaign Infographic' : 'প্রচারণা ইনফোগ্রাফিক'}
              </span>
              <span className="text-xs text-gray-500">
                {isEn ? 'Facebook & Print Poster' : 'ফেসবুক ও প্রিন্ট পোস্টার'}
              </span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-amber-100">
              <img
                src="/images/rajshahi-dhaka-promotional-poster.jpg"
                alt="রাজশাহী থেকে ঢাকা আম ডেলিভারি প্রচারণা পোস্টার"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              {isEn
                ? 'Manage WhatsApp contact numbers, prices, and stock directly from the React Admin Panel.'
                : 'টিপস: অ্যাডমিন প্যানেল থেকে WhatsApp নম্বর, দাম এবং স্টক সরাসরি আপডেট করা যাবে।'}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                {isEn ? 'Dhaka Home Delivery Form' : 'ঢাকা হোম ডেলিভারি ফর্ম'}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isEn ? 'Direct WhatsApp + Database Order' : 'সরাসরি WhatsApp ও ডাটাবেস অর্ডার'}</span>
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-emerald-950 mt-1">
              {isEn ? 'Order Your Rajshahi Mango Crate' : 'আপনার আমের ক্যারেট অর্ডার করুন'}
            </h2>
            <p className="text-sm text-gray-600 mt-1 mb-6">
              {isEn
                ? 'Select 10 kg or 20 kg crates above, fill in your Dhaka delivery details, and send via WhatsApp.'
                : 'উপরের তালিকা থেকে ১০ কেজি বা ২০ কেজির ক্যারেট বেছে নিন, তারপর নিচের তথ্য পূরণ করে সরাসরি WhatsApp-এ অর্ডার পাঠান।'}
            </p>

            {/* Inline Cart Summary */}
            <div className="mb-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
              {cart.length === 0 ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-900">
                    {isEn ? 'Selected Crates: None added yet' : 'নির্বাচিত ক্যারেট: এখনো কোনোটি যোগ হয়নি'}
                  </span>
                  <a href="#varieties" className="text-xs font-bold text-emerald-800 underline">
                    {isEn ? 'Choose varieties above' : 'উপরে থেকে আম বাছুন'}
                  </a>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-950">
                    <span>
                      {isEn ? `Selected Crates (${totalCrates})` : `নির্বাচিত ক্যারেট (${totalCrates}টি)`}
                    </span>
                    <span>
                      {isEn
                        ? `${totalKg} kg • Total: ৳${totalAmount.toLocaleString()}`
                        : `মোট ওজন: ${totalKg} কেজি • মোট: ৳${totalAmount.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-amber-200/70"
                      >
                        <div>
                          <p className="text-sm font-bold text-emerald-950">
                            {isEn ? item.nameEn || item.name : item.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.weight} {isEn ? 'kg crate' : 'কেজি ক্যারেট'} • ৳{(item.price || 0).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, -1)}
                            className="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 text-emerald-950 font-bold text-sm"
                          >
                            -
                          </button>
                          <span className="text-sm font-bold w-5 text-center">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, 1)}
                            className="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 text-emerald-950 font-bold text-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="buyer-name" className="block text-xs font-bold text-emerald-950 mb-1.5">
                    {isEn ? 'Your Name *' : 'আপনার নাম *'}
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder={isEn ? 'e.g. Tanvir Ahmed' : 'যেমন: তানভীর আহমেদ'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label htmlFor="buyer-phone" className="block text-xs font-bold text-emerald-950 mb-1.5">
                    {isEn ? 'Mobile / WhatsApp Number *' : 'মোবাইল / WhatsApp নম্বর *'}
                  </label>
                  <input
                    id="buyer-phone"
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="buyer-zone" className="block text-xs font-bold text-emerald-950 mb-1.5">
                    {isEn ? 'Dhaka Delivery Area *' : 'ঢাকার ডেলিভারি এলাকা *'}
                  </label>
                  <select
                    id="buyer-zone"
                    value={buyerZone}
                    onChange={(e) => setBuyerZone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {dhakaZones.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="payment-method" className="block text-xs font-bold text-emerald-950 mb-1.5">
                    {isEn ? 'Payment Method' : 'পেমেন্ট মাধ্যম'}
                  </label>
                  <select
                    id="payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    <option value="ক্যাশ অন ডেলিভারি (ঢাকা)">
                      {isEn ? 'Cash on Delivery (Dhaka)' : 'ক্যাশ অন ডেলিভারি (ঢাকা)'}
                    </option>
                    <option value="বিকাশ / নগদ">{isEn ? 'bKash / Nagad' : 'বিকাশ / নগদ'}</option>
                    <option value="ব্যাংক ট্রান্সফার (কর্পোরেট/পাইকারি)">
                      {isEn ? 'Bank Transfer (Corporate / Bulk)' : 'ব্যাংক ট্রান্সফার (কর্পোরেট/পাইকারি)'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="buyer-address" className="block text-xs font-bold text-emerald-950 mb-1.5">
                  {isEn ? 'Full Dhaka Delivery Address *' : 'ঢাকার পূর্ণাঙ্গ ডেলিভারি ঠিকানা *'}
                </label>
                <textarea
                  id="buyer-address"
                  rows="2"
                  required
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder={
                    isEn ? 'House No, Road, Block/Sector, Flat No' : 'বাসা নং, রোড, ব্লক/সেক্টর, ফ্ল্যাট নং'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{isEn ? 'Place Order & Open WhatsApp' : 'WhatsApp-এ অর্ডার পাঠান'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => copyText(orderSummaryText)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-emerald-950 text-sm font-bold transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  <span>{isEn ? 'Copy Order Summary' : 'অর্ডার টেক্সট কপি করুন'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Mobile-First Sticky Bottom Action Bar (Thumb-Friendly) */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur border-t border-amber-200 px-3 py-2.5 shadow-lg">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-900 text-white text-xs font-bold"
          >
            <ShoppingBasket className="w-4 h-4 text-amber-300" />
            <span>
              {isEn
                ? `Crate (${totalCrates} • ৳${totalAmount.toLocaleString()})`
                : `ক্যারেট (${totalCrates}টি • ৳${totalAmount.toLocaleString()})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isEn ? 'WhatsApp Order' : 'WhatsApp অর্ডার'}</span>
          </button>
        </div>
      </div>

      {/* Desktop Floating WhatsApp Button */}
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="hidden md:inline-flex fixed bottom-5 left-5 z-40 items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" />
        <span>{isEn ? 'WhatsApp Order' : 'WhatsApp অর্ডার'}</span>
      </button>

      {/* Slide-over Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/40" />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl flex flex-col">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-lg text-emerald-950">
                {isEn ? 'Your Mango Crates' : 'আপনার আমের ক্যারেট'}
              </h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {cart.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  {isEn
                    ? 'Your crate is empty. Add 10 kg or 20 kg crates from the variety catalog.'
                    : 'আপনার ক্যারেট খালি আছে। পছন্দের আম ১০ কেজি বা ২০ কেজি হিসেবে যোগ করুন।'}
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/40 border border-amber-200/70"
                  >
                    <div>
                      <p className="text-sm font-bold text-emerald-950">
                        {isEn ? item.nameEn || item.name : item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.weight} {isEn ? 'kg crate' : 'কেজি ক্যারেট'} • ৳{(item.price || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, -1)}
                        className="w-7 h-7 rounded-lg bg-amber-100 text-emerald-950 font-bold text-sm"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold w-5 text-center">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 1)}
                        className="w-7 h-7 rounded-lg bg-amber-100 text-emerald-950 font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-6 border-t border-gray-200 bg-amber-50/50 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-emerald-950">
                <span>{isEn ? 'Total Weight' : 'মোট ওজন'}</span>
                <span>
                  {totalKg} {isEn ? 'kg' : 'কেজি'}
                </span>
              </div>
              <div className="flex items-center justify-between text-base font-extrabold text-emerald-900">
                <span>{isEn ? 'Estimated Total' : 'মোট মূল্য'}</span>
                <span>৳{totalAmount.toLocaleString()}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-bold text-sm transition-colors"
              >
                {isEn ? 'Proceed to Dhaka Delivery Form' : 'ঢাকা ডেলিভারি ফর্মে যান'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmation & WhatsApp Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-emerald-800 font-bold text-lg">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span>{isEn ? 'Order Summary Ready' : 'অর্ডার সারসংক্ষেপ প্রস্তুত'}</span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              {isEn
                ? 'Your order has been logged. Click below to send directly on WhatsApp or copy the summary:'
                : 'নিচের বোতামে ক্লিক করে সরাসরি WhatsApp-এ অর্ডারটি পাঠিয়ে দিন অথবা টেক্সট কপি করে মেসেঞ্জারে পাঠান:'}
            </p>
            <pre className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-emerald-950 whitespace-pre-wrap font-mono">
              {orderSummaryText}
            </pre>
            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => copyText(orderSummaryText)}
                className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-emerald-950 text-sm font-bold transition-colors"
              >
                {isEn ? 'Copy Text' : 'কপি করুন'}
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isEn ? 'Open WhatsApp' : 'WhatsApp খুলুন'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-950 text-white text-sm font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}
