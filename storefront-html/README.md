# Barendra Aam (বরেন্দ্র আম) — Lightweight E-Commerce Storefront

A high-converting, ultra-fast, and modern standalone HTML/CSS storefront designed specifically for selling premium Rajshahi & Chapainawabganj mangoes directly to Dhaka customers.

## Key Features

1. **Lightweight & Zero Build Step**:
   - Pure modern HTML5 + CSS3 + Vanilla JavaScript.
   - Zero `npm install` required to run or view—simply double-click `index.html` or serve via any static server.
   - Self-contained local image assets in `images/`.

2. **Commerce & Conversion Optimization**:
   - **Interactive 10 kg / 20 kg Crate Builder**: Real-time BDT price switching and stock updates.
   - **Slide-out Cart Drawer**: Instant item adjustments, quantity controllers, subtotal calculation.
   - **Dhaka Checkout Modal**: Zone selection (Inside Dhaka ৳120 vs Suburb ৳180), Delivery address, and Payment method selection (Cash on Delivery, bKash, Nagad).
   - **Instant Order & Tracking Generator**: Generates verifiable order codes (e.g. `BA-8512`) and tracking codes with live 4-step progress animation.
   - **WhatsApp Instant Order**: Direct deep links with pre-filled order messages.
   - **Sticky Mobile Action Bar**: Fixed bottom bar on mobile devices for fast checkout & WhatsApp ordering.

3. **Official 2026 Rajshahi Mango Calendar**:
   - Interactive filter tabs (All, Early May, Peak June, Late July) displaying authorized harvest dates for Gopalbhog, Himsagar (GI), Langra, Amrapali, Fazli (GI), and Gourmati.

4. **Bilingual Support (Bangla & English)**:
   - Instant language toggle at the top navigation with zero reload delay.

## How to Run

### Option 1: Direct in Browser
Open `index.html` in Chrome, Firefox, Safari, or Edge:
```bash
# Linux
google-chrome index.html
# or xdg-open index.html
```

### Option 2: Local HTTP Server
Using Python (built into Linux/macOS):
```bash
cd /home/mehedi/Desktop/Projects/Mango/storefront-html
python3 -m http.server 3000
```
Then visit: `http://localhost:3000`
