import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const orders = rows.map((r) => ({
    ...r,
    items: JSON.parse(r.itemsJson || '[]'),
  }));
  res.json({ orders });
});

router.post('/', (req, res) => {
  const {
    buyerName,
    buyerPhone,
    buyerZone,
    buyerAddress,
    paymentMethod,
    items = [],
    totalCrates = 0,
    totalKg = 0,
    totalAmount = 0,
    utmSource = '',
  } = req.body || {};

  if (!buyerName || !buyerPhone || !buyerAddress || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name, phone, address, and at least one crate are required.' });
  }

  const stmt = db.prepare(`
    INSERT INTO orders (
      buyerName, buyerPhone, buyerZone, buyerAddress, paymentMethod,
      itemsJson, totalCrates, totalKg, totalAmount, utmSource, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
  `);

  const info = stmt.run(
    String(buyerName).trim(),
    String(buyerPhone).trim(),
    String(buyerZone || '').trim(),
    String(buyerAddress).trim(),
    String(paymentMethod || 'Cash on Delivery').trim(),
    JSON.stringify(items),
    Number(totalCrates) || 0,
    Number(totalKg) || 0,
    Number(totalAmount) || 0,
    String(utmSource || '').trim()
  );

  res.status(201).json({ ok: true, orderId: info.lastInsertRowid });
});

router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

export default router;
