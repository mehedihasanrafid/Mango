# Barendra Aam (বরেন্দ্র আম) — Rajshahi-to-Dhaka Mango Frontend

**Live Demo:** [https://mango-sandy-nine.vercel.app/](https://mango-sandy-nine.vercel.app/)

Unified, mobile-first **Astro + React + Tailwind CSS** frontend for **Barendra Aam (বরেন্দ্র আম)**, built with a clean relational SQL-style REST API contract (`API_CONTRACT.md`) and local mock database (`src/services/api.js`) so you can design and connect a PostgreSQL / Supabase / MySQL backend later with zero UI rewrites.

## Routes (`frontend/`)

- **`/` & `/bn`** — Bangla-first Storefront (Interactive 4-photo orchard slider, 10 kg / 20 kg crate builder with live BDT pricing & stock, interactive 2026 Rajshahi Mango Calendar, 3-pillar Barind trust promise, WhatsApp Harvest Alert lead magnet, Dhaka delivery form, sticky mobile action bar)
- **`/en`** — Full English Storefront
- **`/track`** — Customer Live 4-Step Delivery Tracker (Search by Tracking ID `TRK-98041`, Order Code `BA-8512`, or Phone)
- **`/admin`** — Sharp-Edged Enterprise Admin Command Center (matching all 6 UI mockups):
  - **Dashboard** (KPIs, Orders/Pre-Orders table, WA/Messenger CRM widget, Integrations status)
  - **Storefront Editor + Instant Invoice Generator** (Live brand/hero/WhatsApp/delivery fee settings, block visibility toggles, 10kg/20kg pricing & stock editor, side-by-side Invoice with PAID stamp & WhatsApp/Print)
  - **Pre-Orders & 4-Step Delivery Tracking** (Harvest batch filters, Dhaka area & courier filters, clickable 4-node progress line, printable 4x6 crate shipping labels)
  - **CRM & Leads** (Harvest alert leads, status updates, WhatsApp broadcast, CSV export)
  - **FB Commerce & Ads** (Meta Catalog Sync, Pixel/CAPI indicators, Ad Spend/Leads/Cost-per-Order KPIs, active Meta Ad Campaign toggles)
  - **Billing & Payments** (Invoice generator, Paid/Pending toggle, print bill, WhatsApp dispatch)
  - **Unified Inbox (WA & Messenger)** (3-column layout with chat search, quick-reply chips, and live Order & Payment Builder)

## Quick Start

```bash
cd frontend
npm install
npm run dev
```

Open:
- Storefront (Bangla): `http://localhost:4321/`
- Storefront (English): `http://localhost:4321/en`
- Live Order Tracker: `http://localhost:4321/track`
- Enterprise Admin: `http://localhost:4321/admin`

## Connecting Your Future Backend (PostgreSQL / Supabase / MySQL)
See [`frontend/API_CONTRACT.md`](./frontend/API_CONTRACT.md). Implement the listed REST endpoints against your chosen SQL database, then set `USE_MOCK_API = false` and `API_BASE_URL` in `frontend/src/services/api.js`.
