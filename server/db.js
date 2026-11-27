import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'padma-orchard.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS store_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS varieties (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    nameEn TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    phase TEXT NOT NULL,
    harvestDate TEXT NOT NULL,
    harvestDateEn TEXT NOT NULL,
    img TEXT NOT NULL,
    giTag TEXT,
    notes TEXT NOT NULL,
    notesEn TEXT NOT NULL,
    price10kg INTEGER NOT NULL DEFAULT 1500,
    price20kg INTEGER NOT NULL DEFAULT 2900,
    inStock INTEGER NOT NULL DEFAULT 1,
    crateOptions TEXT NOT NULL DEFAULT '[10,20]',
    sortOrder INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    buyerName TEXT NOT NULL,
    buyerPhone TEXT NOT NULL,
    buyerZone TEXT NOT NULL,
    buyerAddress TEXT NOT NULL,
    paymentMethod TEXT NOT NULL,
    itemsJson TEXT NOT NULL,
    totalCrates INTEGER NOT NULL,
    totalKg INTEGER NOT NULL,
    totalAmount INTEGER NOT NULL DEFAULT 0,
    utmSource TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    createdAt TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    variety TEXT NOT NULL,
    utmSource TEXT DEFAULT '',
    createdAt TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);

// Seed store_config if empty
const configCount = db.prepare('SELECT COUNT(*) as count FROM store_config').get().count;
if (configCount === 0) {
  const insertConfig = db.prepare('INSERT INTO store_config (key, value) VALUES (?, ?)');
  const defaultConfigs = [
    ['brandName', 'পদ্মা অরচার্ড'],
    ['brandNameEn', 'Padma Orchard'],
    ['routeTag', 'রাজশাহী → ঢাকা ডেলিভারি'],
    ['routeTagEn', 'Rajshahi → Dhaka Delivery'],
    ['whatsappNumber', '8801700000000'],
    ['bannerAnnouncementBn', '১০০% কার্বাইড ও ফরমালিন মুক্ত • ২০২৬ সরকারি সূচি অনুযায়ী'],
    ['bannerAnnouncementEn', '100% Carbide & Formalin Free • Official 2026 Harvest Schedule'],
    ['heroTitleBn', 'গাছপাকা রাজশাহীর খাঁটি আম, সরাসরি আপনার ঢাকার বাসায়।'],
    ['heroTitleEn', 'Tree-Ripened Authentic Rajshahi Mangoes, Delivered Direct to Your Dhaka Home.'],
    ['heroSubtitleBn', 'রাজশাহী জেলা প্রশাসনের নির্ধারিত সময়সূচি মেনে পরিপক্ব হওয়ার পরই বাগান থেকে আম সংগ্রহ করা হয়। কোনো কৃত্রিম রাসায়নিক ছাড়াই ১০ কেজি ও ২০ কেজির নিরাপদ ক্যারেটে ২৪–৪৮ ঘণ্টার মধ্যে ঢাকায় হোম ডেলিভারি।'],
    ['heroSubtitleEn', 'Harvested strictly after maturity following the Rajshahi District Administration schedule. Zero artificial chemicals—delivered to Dhaka within 24–48 hours in breathable 10 kg & 20 kg crates.'],
    ['adminPassword', 'padma2026'],
  ];
  const tx = db.transaction(() => {
    for (const [k, v] of defaultConfigs) insertConfig.run(k, v);
  });
  tx();
}

// Seed varieties if empty
const varietyCount = db.prepare('SELECT COUNT(*) as count FROM varieties').get().count;
if (varietyCount === 0) {
  const insertVariety = db.prepare(`
    INSERT INTO varieties (
      id, name, nameEn, subtitle, phase, harvestDate, harvestDateEn,
      img, giTag, notes, notesEn, price10kg, price20kg, inStock, crateOptions, sortOrder
    ) VALUES (
      @id, @name, @nameEn, @subtitle, @phase, @harvestDate, @harvestDateEn,
      @img, @giTag, @notes, @notesEn, @price10kg, @price20kg, @inStock, @crateOptions, @sortOrder
    )
  `);

  const seedVarieties = [
    {
      id: 'gopalbhog',
      name: 'গোপালভোগ',
      nameEn: 'Gopalbhog',
      subtitle: 'Gopalbhog • আগাম মৌসুম',
      phase: 'early',
      harvestDate: '২২ মে থেকে',
      harvestDateEn: 'From May 22',
      img: '/images/orchard-tree-mangoes.jpg',
      giTag: null,
      notes: 'মৌসুমের শুরুর সবচেয়ে জনপ্রিয় ও সুগন্ধি আম; আঁশবিহীন মিষ্টি শাঁস।',
      notesEn: 'Most popular early-season aromatic mango with fiberless deep-sweet pulp.',
      price10kg: 1500,
      price20kg: 2900,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 1,
    },
    {
      id: 'himsagar',
      name: 'হিমসাগর (ক্ষীরশাপাতি)',
      nameEn: 'Himsagar (Khirsapat)',
      subtitle: 'Himsagar / Khirsapat',
      phase: 'early',
      harvestDate: '৩০ মে থেকে',
      harvestDateEn: 'From May 30',
      img: '/images/sliced-himsagar-mango.jpg',
      giTag: 'GI স্বীকৃত',
      notes: 'মধুর মতো মিষ্টি স্বাদ, গাঢ় কমলা শাঁস এবং একদমই আঁশ নেই।',
      notesEn: 'GI-certified Khirsapat—honey-sweet flavor, rich orange pulp, and 100% fiber-free.',
      price10kg: 1650,
      price20kg: 3200,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 2,
    },
    {
      id: 'langra',
      name: 'ল্যাংড়া',
      nameEn: 'Langra',
      subtitle: 'Langra • ভরা মৌসুম',
      phase: 'peak',
      harvestDate: '১০ জুন থেকে',
      harvestDateEn: 'From June 10',
      img: '/images/orchard-basket-mangoes.jpg',
      giTag: null,
      notes: 'পাতলা খোসা ও টক-মিষ্টি রসালো স্বাদের জন্য আমের জগতে অনন্য।',
      notesEn: 'Thin skin and unmistakable juicy sweet-tangy aroma prized across Bengal.',
      price10kg: 1550,
      price20kg: 3000,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 3,
    },
    {
      id: 'amrapali',
      name: 'আম্রপালি',
      nameEn: 'Amrapali',
      subtitle: 'Amrapali • ভরা মৌসুম',
      phase: 'peak',
      harvestDate: '১৫ জুন থেকে',
      harvestDateEn: 'From June 15',
      img: '/images/packed-mango-crate.jpg',
      giTag: null,
      notes: 'গাঢ় কমলা রঙের শাঁস, অত্যন্ত মিষ্টি এবং ছোট পরিবারের জন্য দারুণ।',
      notesEn: 'Deep orange flesh with high natural Brix sweetness, ideal for Dhaka families.',
      price10kg: 1500,
      price20kg: 2900,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 4,
    },
    {
      id: 'fazli',
      name: 'ফজলি',
      nameEn: 'Fazli',
      subtitle: 'Fazli • ভরা মৌসুম',
      phase: 'peak',
      harvestDate: '১৫ জুন থেকে',
      harvestDateEn: 'From June 15',
      img: '/images/orchard-tree-mangoes.jpg',
      giTag: 'GI স্বীকৃত',
      notes: 'বড় আকারের ঐতিহ্যবাহী রাজশাহীর আম, পারিবারিক ভোজের জন্য সেরা।',
      notesEn: 'GI-certified classic large Rajshahi mango, great for family feasts and slicing.',
      price10kg: 1400,
      price20kg: 2700,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 5,
    },
    {
      id: 'gourmati',
      name: 'গৌরমতি ও বারি-৪',
      nameEn: 'Gourmati & BARI-4',
      subtitle: 'Gourmati & BARI-4 • নাবি',
      phase: 'late',
      harvestDate: '৫ – ১৫ জুলাই',
      harvestDateEn: 'July 5 – 15',
      img: '/images/sliced-himsagar-mango.jpg',
      giTag: null,
      notes: 'মৌসুমের শেষ দিকের মিষ্টি ও রসালো আম, জুলাইয়েও তাজা স্বাদ।',
      notesEn: 'Premium late-season sweet dessert mangoes keeping the harvest alive in July.',
      price10kg: 1800,
      price20kg: 3500,
      inStock: 1,
      crateOptions: '[10,20]',
      sortOrder: 6,
    },
  ];

  const tx = db.transaction(() => {
    for (const v of seedVarieties) insertVariety.run(v);
  });
  tx();
}

// Seed sample orders & leads if empty so Admin dashboard is immediately useful
const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
if (orderCount === 0) {
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      buyerName, buyerPhone, buyerZone, buyerAddress, paymentMethod,
      itemsJson, totalCrates, totalKg, totalAmount, utmSource, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertOrder.run(
    'তানভীর আহমেদ',
    '01711223344',
    'ধানমন্ডি / মোহাম্মদপুর',
    'বাসা ১৪, রোড ৭/এ, ধানমন্ডি, ঢাকা',
    'ক্যাশ অন ডেলিভারি (ঢাকা)',
    JSON.stringify([{ id: 'himsagar', name: 'হিমসাগর (ক্ষীরশাপাতি)', weight: 20, qty: 1, price: 3200 }]),
    1,
    20,
    3200,
    'facebook_ad',
    'confirmed'
  );
  insertOrder.run(
    'Nusrat Jahan',
    '01819556677',
    'গুলশান / বনানী / বারিধারা',
    'House 22, Road 11, Banani, Dhaka',
    'বিকাশ / নগদ',
    JSON.stringify([
      { id: 'gopalbhog', name: 'গোপালভোগ', weight: 10, qty: 1, price: 1500 },
      { id: 'himsagar', name: 'হিমসাগর (ক্ষীরশাপাতি)', weight: 10, qty: 1, price: 1650 },
    ]),
    2,
    20,
    3150,
    'whatsapp_share',
    'pending'
  );
}

const leadCount = db.prepare('SELECT COUNT(*) as count FROM leads').get().count;
if (leadCount === 0) {
  const insertLead = db.prepare('INSERT INTO leads (phone, variety, utmSource) VALUES (?, ?, ?)');
  insertLead.run('01712345678', 'হিমসাগর (৩০ মে)', 'fb_reel');
  insertLead.run('01911889900', 'ল্যাংড়া (১০ জুন)', 'direct');
}

export default db;
