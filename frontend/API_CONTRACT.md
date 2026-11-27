# Barendra Aam (বরেন্দ্র আম) — Relational Database & REST API Contract

This document defines the exact JSON API contract used by `src/services/api.js` and `src/data/seedData.js`.
Right now, the frontend runs seamlessly in **Mock API Mode** (`USE_MOCK_API = true` in `src/services/api.js`), persisting state in `localStorage` under `barendra_aam_db_v1`.
When you build the backend later (PostgreSQL / Supabase / MySQL + Express / Nest / Next), implement these exact endpoints and flip `USE_MOCK_API = false`.

---

## 1. Relational SQL Schema (PostgreSQL / Supabase / MySQL Ready)

### `store_settings`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `INT PK` (1) | Singleton store config row |
| `brand_name_bn` | `VARCHAR(120)` | `বরেন্দ্র আম` |
| `brand_name_en` | `VARCHAR(120)` | `Barendra Aam` |
| `tagline_bn` | `VARCHAR(200)` | `রাজশাহীর বরেন্দ্র বাগান → ঢাকা ডেলিভারি` |
| `tagline_en` | `VARCHAR(200)` | `Rajshahi Barind Orchards → Dhaka Delivery` |
| `whatsapp_number` | `VARCHAR(30)` | E.164 digits (`8801700000000`) |
| `support_email` | `VARCHAR(120)` | `orders@barendraaam.com` |
| `banner_badge_bn` | `TEXT` | Top trust badge (Bangla) |
| `banner_badge_en` | `TEXT` | Top trust badge (English) |
| `hero_title_bn` | `TEXT` | Hero headline (Bangla) |
| `hero_title_en` | `TEXT` | Hero headline (English) |
| `hero_subtitle_bn` | `TEXT` | Hero subtitle (Bangla) |
| `hero_subtitle_en` | `TEXT` | Hero subtitle (English) |
| `dhaka_delivery_fee_inside` | `INT` | Default `120` BDT |
| `dhaka_delivery_fee_suburb` | `INT` | Default `180` BDT |
| `meta_pixel_id` | `VARCHAR(64)` | Facebook Pixel ID |
| `meta_capi_connected` | `BOOLEAN` | Conversions API status |
| `storefront_blocks_json` | `JSONB` | Section visibility & order (`hero`, `varieties`, `calendar`, `promise`, `lead_magnet`, `poster`) |
| `updated_at` | `TIMESTAMP` | ISO-8601 |

### `varieties`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50) PK` | Slug (`gopalbhog`, `himsagar`, `langra`, `amrapali`, `fazli`, `gourmati`) |
| `name_bn` | `VARCHAR(120)` | Bangla name |
| `name_en` | `VARCHAR(120)` | English name |
| `subtitle_bn` | `VARCHAR(160)` | Display subtitle |
| `phase` | `ENUM('early','peak','late')` | Season filter bucket |
| `harvest_date_bn` | `VARCHAR(60)` | e.g. `৩০ মে থেকে` |
| `harvest_date_en` | `VARCHAR(60)` | e.g. `From May 30` |
| `harvest_batch` | `VARCHAR(80)` | e.g. `Himsagar (May 30)` |
| `image_url` | `TEXT` | Path or CDN URL |
| `gi_tag_bn` | `VARCHAR(40)` | Nullable (`GI স্বীকৃত`) |
| `gi_tag_en` | `VARCHAR(40)` | Nullable (`GI Certified`) |
| `notes_bn` | `TEXT` | Tasting notes (Bangla) |
| `notes_en` | `TEXT` | Tasting notes (English) |
| `price_10kg` | `INT` | BDT price for 10 kg crate |
| `price_20kg` | `INT` | BDT price for 20 kg crate |
| `stock_crates` | `INT` | Available crate count |
| `in_stock` | `BOOLEAN` | Active availability toggle |
| `sort_order` | `INT` | Display ordering |

### `orders` & `order_items`
- `orders`: `id` (UUID/serial), `order_code` (`BA-8512`), `tracking_code` (`TRK-98041`), `customer_name`, `customer_phone`, `customer_email`, `dhaka_zone`, `delivery_address`, `harvest_batch`, `courier_partner` (`Steadfast` | `Pathao` | `RedX` | `Own Van`), `payment_method` (`bKash` | `Nagad` | `COD` | `Bank Transfer`), `payment_status` (`paid` | `pending` | `partial`), `delivery_stage` (`0=Orchard Picked`, `1=Rajshahi Packed`, `2=In Transit`, `3=Dhaka Delivered`), `subtotal_bdt`, `delivery_fee_bdt`, `total_bdt`, `total_kg`, `utm_source`, `notes`, `created_at`, `updated_at`.
- `order_items`: `id`, `order_id FK`, `variety_id FK`, `variety_name_bn`, `variety_name_en`, `weight_kg` (`10` | `20`), `quantity`, `unit_price_bdt`, `line_total_bdt`.

### `leads` (CRM & Harvest Alerts)
- `id`, `customer_name`, `phone`, `email`, `dhaka_zone`, `preferred_variety`, `preferred_weight_kg`, `source` (`FB Ad` | `Instagram Reel` | `WhatsApp` | `Website`), `status` (`Hot Lead` | `Warm` | `Reserved` | `Converted`), `utm_source`, `created_at`.

### `inbox_threads` & `inbox_messages` (Unified WhatsApp + Messenger CRM)
- `inbox_threads`: `id`, `customer_name`, `customer_phone`, `dhaka_zone`, `channel` (`whatsapp` | `messenger`), `unread_count`, `draft_variety_id`, `draft_weight_kg`, `draft_qty`, `draft_delivery_fee`, `linked_order_code`, `last_message_at`.
- `inbox_messages`: `id`, `thread_id FK`, `sender` (`customer` | `admin` | `system`), `body`, `sent_at`.

### `ad_campaigns` (Meta Commerce & Ads)
- `id`, `name`, `channel` (`Meta Ads`), `reach_count`, `spend_bdt`, `leads_count`, `orders_count`, `is_active`, `updated_at`.

---

## 2. REST API Endpoints Implemented by `src/services/api.js`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/storefront` | Store config, storefront blocks, varieties, hero slides, 2026 calendar, Dhaka zones |
| `GET` | `/api/orders` | List all orders with nested `items[]` (supports `?batch=`, `?courier=`, `?q=`) |
| `GET` | `/api/orders/track/:code` | Public order lookup by `tracking_code`, `order_code`, or `customer_phone` |
| `POST` | `/api/orders` | Create a new Dhaka crate order (from Storefront checkout or Admin Inbox) |
| `PATCH` | `/api/orders/:id` | Update `delivery_stage`, `payment_status`, or `courier_partner` |
| `DELETE` | `/api/orders/:id` | Cancel/remove an order |
| `GET` | `/api/leads` | List CRM & Harvest Alert leads |
| `POST` | `/api/leads` | Capture new harvest alert lead (with `utm_source`) |
| `PATCH` | `/api/leads/:id` | Update lead CRM status |
| `DELETE` | `/api/leads/:id` | Remove lead |
| `GET` | `/api/inbox/threads` | List unified WhatsApp & Messenger chats with messages |
| `POST` | `/api/inbox/threads/:id/messages` | Send reply message (future: triggers WhatsApp Cloud API / Meta Send API) |
| `GET` | `/api/campaigns` | List Meta Ad Campaigns & Catalog sync summary |
| `PATCH` | `/api/campaigns/:id` | Toggle campaign active status |
| `POST` | `/api/campaigns/sync` | Trigger Meta Product Catalog sync |
| `PUT` | `/api/admin/settings` | Save store settings & storefront section block visibility |
| `PUT` | `/api/admin/varieties/:id` | Update 10kg/20kg prices, stock count, in_stock, harvest dates, Bangla/EN copy |
| `POST` | `/api/admin/varieties` | Add a new mango variety |
| `POST` | `/api/admin/reset-seed` | Reset local mock database back to clean relational seed state |
