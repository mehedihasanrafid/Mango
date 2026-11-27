import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .toLowerCase();
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // up to 25MB for photos or short MP4 reels
});

router.post('/login', (req, res) => {
  const { password } = req.body || {};
  const row = db.prepare('SELECT value FROM store_config WHERE key = ?').get('adminPassword');
  const expected = row ? row.value : 'padma2026';
  if (password === expected) {
    return res.json({ ok: true, token: 'padma-admin-session-2026' });
  }
  return res.status(401).json({ error: 'Invalid admin password' });
});

router.put('/config', (req, res) => {
  const updates = req.body || {};
  const upsert = db.prepare(`
    INSERT INTO store_config (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);

  const tx = db.transaction(() => {
    for (const [key, value] of Object.entries(updates)) {
      if (typeof value === 'string' && value.trim() !== '') {
        upsert.run(key, value.trim());
      }
    }
  });
  tx();

  res.json({ ok: true });
});

router.put('/varieties/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM varieties WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Variety not found' });
  }

  const {
    name = existing.name,
    nameEn = existing.nameEn,
    subtitle = existing.subtitle,
    phase = existing.phase,
    harvestDate = existing.harvestDate,
    harvestDateEn = existing.harvestDateEn,
    img = existing.img,
    giTag = existing.giTag,
    notes = existing.notes,
    notesEn = existing.notesEn,
    price10kg = existing.price10kg,
    price20kg = existing.price20kg,
    inStock = existing.inStock,
  } = req.body || {};

  db.prepare(`
    UPDATE varieties
    SET name = ?, nameEn = ?, subtitle = ?, phase = ?, harvestDate = ?, harvestDateEn = ?,
        img = ?, giTag = ?, notes = ?, notesEn = ?, price10kg = ?, price20kg = ?, inStock = ?
    WHERE id = ?
  `).run(
    name,
    nameEn,
    subtitle,
    phase,
    harvestDate,
    harvestDateEn,
    img,
    giTag || null,
    notes,
    notesEn,
    Number(price10kg) || 0,
    Number(price20kg) || 0,
    inStock ? 1 : 0,
    id
  );

  res.json({ ok: true });
});

router.post('/varieties', (req, res) => {
  const {
    id,
    name,
    nameEn,
    subtitle = '',
    phase = 'peak',
    harvestDate = '১০ জুন থেকে',
    harvestDateEn = 'From June 10',
    img = '/images/orchard-basket-mangoes.jpg',
    giTag = null,
    notes = '',
    notesEn = '',
    price10kg = 1500,
    price20kg = 2900,
    inStock = true,
  } = req.body || {};

  const cleanId = (id || nameEn || `variety-${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  const maxSort = db.prepare('SELECT MAX(sortOrder) as maxOrder FROM varieties').get().maxOrder || 0;

  db.prepare(`
    INSERT INTO varieties (
      id, name, nameEn, subtitle, phase, harvestDate, harvestDateEn,
      img, giTag, notes, notesEn, price10kg, price20kg, inStock, crateOptions, sortOrder
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[10,20]', ?)
  `).run(
    cleanId,
    name || nameEn,
    nameEn || name,
    subtitle || `${nameEn || name} • Rajshahi`,
    phase,
    harvestDate,
    harvestDateEn,
    img,
    giTag || null,
    notes,
    notesEn,
    Number(price10kg) || 1500,
    Number(price20kg) || 2900,
    inStock ? 1 : 0,
    maxSort + 1
  );

  res.status(201).json({ ok: true, id: cleanId });
});

router.delete('/varieties/:id', (req, res) => {
  db.prepare('DELETE FROM varieties WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.post('/upload', upload.single('media'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  const url = `http://localhost:4000/uploads/${req.file.filename}`;
  res.json({ ok: true, url, filename: req.file.filename });
});

export default router;
