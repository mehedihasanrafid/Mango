import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const leads = db.prepare('SELECT * FROM leads ORDER BY id DESC').all();
  res.json({ leads });
});

router.post('/', (req, res) => {
  const { phone, variety, utmSource = '' } = req.body || {};
  if (!phone || !String(phone).trim()) {
    return res.status(400).json({ error: 'Phone number is required.' });
  }

  const info = db
    .prepare('INSERT INTO leads (phone, variety, utmSource) VALUES (?, ?, ?)')
    .run(String(phone).trim(), String(variety || 'Himsagar').trim(), String(utmSource || '').trim());

  res.status(201).json({ ok: true, leadId: info.lastInsertRowid });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

export default router;
