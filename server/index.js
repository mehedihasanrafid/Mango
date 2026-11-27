import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import storefrontRouter from './routes/storefront.js';
import ordersRouter from './routes/orders.js';
import leadsRouter from './routes/leads.js';
import adminRouter from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Serve uploaded photos & short MP4 reels
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'padma-orchard-api', timestamp: new Date().toISOString() });
});

app.use('/api/storefront', storefrontRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/admin', adminRouter);

app.listen(PORT, () => {
  console.log(`Padma Orchard Express + SQLite API running at http://localhost:${PORT}`);
});
