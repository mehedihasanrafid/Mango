import express from 'express';
import db from '../db.js';

const router = express.Router();

const HERO_SLIDES = [
  {
    src: '/images/orchard-basket-mangoes.jpg',
    thumbLabel: 'বাগানের ঝুড়ি',
    thumbLabelEn: 'Orchard Basket',
    tag: 'ধাপ ১: ভোরের তাজা সংগ্রহ',
    tagEn: 'Step 1: Dawn Harvest',
    caption: 'ভোরের শিশিরভেজা তাজা আম বাঁশের ঝুড়িতে বাছাই করা হচ্ছে',
    captionEn: 'Fresh morning-harvested mangoes sorted into traditional bamboo baskets',
  },
  {
    src: '/images/orchard-tree-mangoes.jpg',
    thumbLabel: 'গাছপাকা আম',
    thumbLabelEn: 'Tree-Matured',
    tag: 'ধাপ ২: গাছে পরিপক্ব',
    tagEn: 'Step 2: Matured on Tree',
    caption: 'রাজশাহীর রোদে গাছে থেকেই প্রাকৃতিকভাবে পরিপক্ব হওয়া আম',
    captionEn: 'Naturally sun-matured on Rajshahi orchard trees without chemicals',
  },
  {
    src: '/images/sliced-himsagar-mango.jpg',
    thumbLabel: 'রসালো স্লাইস',
    thumbLabelEn: 'Fiberless Slices',
    tag: 'ধাপ ৩: আঁশমুক্ত স্বাদ',
    tagEn: 'Step 3: Fiberless Pulp',
    caption: 'গাঢ় সোনালি শাঁস ও প্রাকৃতিক মিষ্টি রসে ভরপুর খাঁটি হিমসাগর',
    captionEn: 'Deep golden flesh and honey-sweet aroma of authentic GI Himsagar',
  },
  {
    src: '/images/packed-mango-crate.jpg',
    thumbLabel: 'নিরাপদ ক্যারেট',
    thumbLabelEn: 'Breathable Crate',
    tag: 'ধাপ ৪: ঢাকা ডেলিভারি প্যাক',
    tagEn: 'Step 4: Dhaka Crate Pack',
    caption: 'কাগজে মোড়ানো বাতাস চলাচলযোগ্য ক্যারেটে ১০ ও ২০ কেজির প্যাকিং',
    captionEn: 'Paper-cushioned breathable 10 kg and 20 kg crates for 24–48h Dhaka delivery',
  },
];

const CALENDAR_ROWS = [
  { id: 'guti', variety: 'গুটি আম (স্থানীয় আগাম)', varietyEn: 'Guti Mango (Local Early)', phase: 'আগাম', phaseEn: 'Early', dateLabel: '১৫ মে, ২০২৬', dateLabelEn: 'May 15, 2026', orderId: 'gopalbhog', dayScore: 15, trait: 'মৌসুমের প্রথম আগাম আম', traitEn: 'First local early harvest of the season' },
  { id: 'gopalbhog', variety: 'গোপালভোগ', varietyEn: 'Gopalbhog', phase: 'আগাম', phaseEn: 'Early', dateLabel: '২২ মে, ২০২৬', dateLabelEn: 'May 22, 2026', orderId: 'gopalbhog', dayScore: 22, trait: 'সুগন্ধি ও আঁশমুক্ত', traitEn: 'Aromatic and fiber-free pulp' },
  { id: 'ranipasand', variety: 'রানীপছন্দ ও লক্ষ্মণভোগ', varietyEn: 'Ranipasand & Lakshmanbhog', phase: 'আগাম', phaseEn: 'Early', dateLabel: '২৫ মে, ২০২৬', dateLabelEn: 'May 25, 2026', orderId: 'gopalbhog', dayScore: 25, trait: 'আগাম মিষ্টি জাত', traitEn: 'Popular early sweet varieties' },
  { id: 'himsagar', variety: 'হিমসাগর / ক্ষীরশাপাতি', varietyEn: 'Himsagar / Khirsapat (GI)', phase: 'আগাম-ভরা', phaseEn: 'Early-Peak', dateLabel: '৩০ মে, ২০২৬', dateLabelEn: 'May 30, 2026', orderId: 'himsagar', dayScore: 30, trait: 'GI স্বীকৃত ক্ষীরশাপাতি', traitEn: 'GI-Certified flagship Rajshahi variety' },
  { id: 'langra', variety: 'ল্যাংড়া ও ব্যানানা ম্যাঙ্গো', varietyEn: 'Langra & Banana Mango', phase: 'ভরা মৌসুম', phaseEn: 'Peak Season', dateLabel: '১০ জুন, ২০২৬', dateLabelEn: 'June 10, 2026', orderId: 'langra', dayScore: 41, trait: 'ক্লাসিক রসালো স্বাদ', traitEn: 'Classic rich aromatic flavor' },
  { id: 'amrapali', variety: 'আম্রপালি ও ফজলি', varietyEn: 'Amrapali & Fazli (GI)', phase: 'ভরা মৌসুম', phaseEn: 'Peak Season', dateLabel: '১৫ জুন, ২০২৬', dateLabelEn: 'June 15, 2026', orderId: 'amrapali', dayScore: 46, trait: 'GI স্বীকৃত ফজলি ও মিষ্টি আম্রপালি', traitEn: 'GI-Certified Fazli & deep-sweet Amrapali' },
  { id: 'bari4', variety: 'বারি আম-৪', varietyEn: 'BARI Mango-4', phase: 'নাবি', phaseEn: 'Late Season', dateLabel: '৫ জুলাই, ২০২৬', dateLabelEn: 'July 5, 2026', orderId: 'gourmati', dayScore: 66, trait: 'উচ্চ ফলনশীল নাবি আম', traitEn: 'Fleshy late-season sweet mango' },
  { id: 'ashwina', variety: 'আশ্বিনা', varietyEn: 'Ashwina', phase: 'নাবি', phaseEn: 'Late Season', dateLabel: '১০ জুলাই, ২০২৬', dateLabelEn: 'July 10, 2026', orderId: 'gourmati', dayScore: 71, trait: 'ঐতিহ্যবাহী নাবি জাত', traitEn: 'Traditional late-summer cultivar' },
  { id: 'gourmati', variety: 'গৌরমতি', varietyEn: 'Gourmati', phase: 'নাবি', phaseEn: 'Late Season', dateLabel: '১৫ জুলাই, ২০২৬', dateLabelEn: 'July 15, 2026', orderId: 'gourmati', dayScore: 76, trait: 'জুলাইয়ের মিষ্টি ডেজার্ট আম', traitEn: 'Prized late-July dessert mango' },
  { id: 'katimon', variety: 'কাটিমন ও বারি আম-১১', varietyEn: 'Katimon & BARI-11', phase: 'বারোমাসি', phaseEn: 'Year-Round', dateLabel: 'সারা বছর', dateLabelEn: 'Year-Round', orderId: 'gourmati', dayScore: 0, trait: 'বছরের যেকোনো সময় পাওয়া যায়', traitEn: 'Available across off-peak months' },
];

const DATE_CHECKPOINTS = [
  { key: 'all', label: 'সব তারিখ', labelEn: 'All Dates', score: null },
  { key: 'may22', label: '২২ মে', labelEn: 'May 22', score: 22 },
  { key: 'may30', label: '৩০ মে (হিমসাগর)', labelEn: 'May 30 (Himsagar)', score: 30 },
  { key: 'jun15', label: '১৫ জুন (ল্যাংড়া/আম্রপালি)', labelEn: 'June 15 (Langra/Amrapali)', score: 46 },
  { key: 'jul15', label: '১৫ জুলাই (গৌরমতি)', labelEn: 'July 15 (Gourmati)', score: 76 },
];

const DHAKA_ZONES = [
  'ধানমন্ডি / মোহাম্মদপুর (Dhanmondi / Mohammadpur)',
  'গুলশান / বনানী / বারিধারা (Gulshan / Banani / Baridhara)',
  'উত্তরা (Uttara)',
  'মিরপুর (Mirpur)',
  'মতিঝিল / পল্টন / পুরান ঢাকা (Motijheel / Old Dhaka)',
  'বসুন্ধরা আবাসিক / বাড্ডা (Bashundhara R/A / Badda)',
];

router.get('/', (_req, res) => {
  const configRows = db.prepare('SELECT key, value FROM store_config WHERE key != ?').all('adminPassword');
  const config = {};
  for (const row of configRows) {
    config[row.key] = row.value;
  }

  const rawVarieties = db.prepare('SELECT * FROM varieties ORDER BY sortOrder ASC').all();
  const varieties = rawVarieties.map((v) => ({
    ...v,
    inStock: Boolean(v.inStock),
    crateOptions: JSON.parse(v.crateOptions || '[10,20]'),
  }));

  res.json({
    config,
    varieties,
    heroSlides: HERO_SLIDES,
    calendarRows: CALENDAR_ROWS,
    dateCheckpoints: DATE_CHECKPOINTS,
    dhakaZones: DHAKA_ZONES,
  });
});

export default router;
