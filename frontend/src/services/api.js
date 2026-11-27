// ============================================================================
// Barendra Aam (বরেন্দ্র আম) — Swappable Industry-Standard API Client
// Flip USE_MOCK_API = false & set API_BASE_URL when connecting Express/Supabase
// ============================================================================

import {
  INITIAL_STORE_SETTINGS,
  INITIAL_HERO_SLIDES,
  INITIAL_VARIETIES,
  INITIAL_CALENDAR_ROWS,
  INITIAL_DATE_CHECKPOINTS,
  INITIAL_DHAKA_ZONES,
  INITIAL_ORDERS,
  INITIAL_LEADS,
  INITIAL_INBOX_THREADS,
  INITIAL_AD_CAMPAIGNS,
  INITIAL_COUPONS,
  INITIAL_CLAIMS,
  INITIAL_NOTIFICATIONS,
  VARIETY_META,
  DELIVERY_STAGES,
} from '../data/seedData.js';

export const USE_MOCK_API = true;
export const API_BASE_URL = 'http://localhost:4000/api';
const STORAGE_KEY = 'barendra_aam_db_v1';

function buildInitialDb() {
  return {
    settings: structuredClone(INITIAL_STORE_SETTINGS),
    hero_slides: structuredClone(INITIAL_HERO_SLIDES),
    varieties: structuredClone(INITIAL_VARIETIES),
    calendar_rows: structuredClone(INITIAL_CALENDAR_ROWS),
    date_checkpoints: structuredClone(INITIAL_DATE_CHECKPOINTS),
    dhaka_zones: structuredClone(INITIAL_DHAKA_ZONES),
    orders: structuredClone(INITIAL_ORDERS),
    leads: structuredClone(INITIAL_LEADS),
    inbox_threads: structuredClone(INITIAL_INBOX_THREADS),
    ad_campaigns: structuredClone(INITIAL_AD_CAMPAIGNS),
    coupons: structuredClone(INITIAL_COUPONS),
    claims: structuredClone(INITIAL_CLAIMS),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    audit_logs: [
      {
        id: 'aud-1',
        actor: 'System',
        action: 'Initialized 2026 Barind Harvest Catalog',
        at: '2026-05-30T08:00:00+06:00',
      },
    ],
  };
}

function readDb() {
  if (typeof window === 'undefined') return buildInitialDb();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildInitialDb();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    const defaults = buildInitialDb();
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : defaults.coupons,
      claims: Array.isArray(parsed.claims) ? parsed.claims : defaults.claims,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : defaults.notifications,
      audit_logs: Array.isArray(parsed.audit_logs) ? parsed.audit_logs : defaults.audit_logs,
    };
  } catch {
    return buildInitialDb();
  }
}

function writeDb(db) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

async function httpRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API error ${res.status}`);
  }
  return res.json();
}

function estimateOrderCogs(items) {
  return (items || []).reduce((sum, item) => {
    const meta = VARIETY_META[item.variety_id] || { cost_10kg: 950 };
    const crateMultiplier = (Number(item.weight_kg) || 10) / 10;
    const packagingPerCrate = 110;
    return sum + (meta.cost_10kg * crateMultiplier + packagingPerCrate) * (Number(item.quantity) || 1);
  }, 0);
}

function computeRiskLevel(db, phone, paymentMethod, totalBdt) {
  const clean = String(phone || '').replace(/[^0-9]/g, '');
  const pastOrders = db.orders.filter((o) => String(o.customer_phone || '').replace(/[^0-9]/g, '') === clean);
  if (pastOrders.some((o) => o.payment_status === 'paid' || o.delivery_stage === 3)) return 'Low';
  if (paymentMethod !== 'COD') return 'Low';
  if (totalBdt >= 4500 && pastOrders.length === 0) return 'Medium';
  return 'Low';
}

export const api = {
  async getStorefront() {
    if (!USE_MOCK_API) return httpRequest('/storefront');
    const db = readDb();
    return {
      settings: db.settings,
      hero_slides: db.hero_slides,
      varieties: db.varieties,
      calendar_rows: db.calendar_rows,
      date_checkpoints: db.date_checkpoints,
      dhaka_zones: db.dhaka_zones,
      coupons: db.coupons.filter((c) => c.is_active),
    };
  },

  async getOrders() {
    if (!USE_MOCK_API) return httpRequest('/orders');
    const db = readDb();
    return { orders: db.orders };
  },

  async trackOrder(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!USE_MOCK_API) return httpRequest(`/orders/track/${encodeURIComponent(q)}`);
    const db = readDb();
    const cleanDigits = q.replace(/[^0-9]/g, '');
    const match = db.orders.find((o) => {
      const phoneDigits = String(o.customer_phone || '').replace(/[^0-9]/g, '');
      return (
        o.tracking_code.toLowerCase() === q ||
        o.order_code.toLowerCase() === q ||
        (cleanDigits.length >= 6 && phoneDigits.endsWith(cleanDigits))
      );
    });
    const orderClaims = match ? db.claims.filter((c) => c.order_code === match.order_code) : [];
    const orderNotifs = match ? db.notifications.filter((n) => n.order_code === match.order_code) : [];
    return { order: match || null, claims: orderClaims, notifications: orderNotifs };
  },

  async validateCoupon(code, subtotalBdt, deliveryFeeBdt = 120) {
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) return { valid: false, error: 'Enter a promo code.' };
    if (!USE_MOCK_API) return httpRequest(`/coupons/validate?code=${encodeURIComponent(normalized)}&subtotal=${subtotalBdt}`);
    const db = readDb();
    const cpn = db.coupons.find((c) => c.code.toUpperCase() === normalized && c.is_active);
    if (!cpn) return { valid: false, error: 'Invalid or expired promo code.' };
    if (subtotalBdt < cpn.min_order_bdt) {
      return { valid: false, error: `Minimum order ৳${cpn.min_order_bdt.toLocaleString()} required for ${cpn.code}.` };
    }
    let discount = 0;
    if (cpn.type === 'flat') discount = cpn.value;
    else if (cpn.type === 'percent') discount = Math.round((subtotalBdt * cpn.value) / 100);
    else if (cpn.type === 'free_shipping') discount = deliveryFeeBdt;
    return { valid: true, coupon: cpn, discount_bdt: discount };
  },

  async createOrder(payload) {
    if (!USE_MOCK_API) {
      return httpRequest('/orders', { method: 'POST', body: JSON.stringify(payload) });
    }
    const db = readDb();
    const nextNum = 8513 + db.orders.length;
    const orderCode = `BA-${nextNum}`;
    const trackingCode = `TRK-${98042 + db.orders.length}`;
    const items = (payload.items || []).map((item, idx) => ({
      id: `oi-${Date.now()}-${idx}`,
      variety_id: item.variety_id || item.id,
      variety_name_bn: item.variety_name_bn || item.name_bn || item.name,
      variety_name_en: item.variety_name_en || item.name_en || item.name,
      weight_kg: Number(item.weight_kg || item.weight) || 10,
      quantity: Number(item.quantity || item.qty) || 1,
      unit_price_bdt: Number(item.unit_price_bdt || item.price) || 1500,
      line_total_bdt:
        (Number(item.quantity || item.qty) || 1) * (Number(item.unit_price_bdt || item.price) || 1500),
    }));

    const subtotal = items.reduce((sum, i) => sum + i.line_total_bdt, 0);
    const totalKg = items.reduce((sum, i) => sum + i.weight_kg * i.quantity, 0);
    const deliveryFee =
      payload.delivery_fee_bdt !== undefined
        ? Number(payload.delivery_fee_bdt)
        : db.settings.dhaka_delivery_fee_inside || 120;
    const discountBdt = Number(payload.discount_bdt || 0);
    const finalTotal = Math.max(0, subtotal + deliveryFee - discountBdt);

    const firstVariety = db.varieties.find((v) => v.id === items[0]?.variety_id);
    const newOrder = {
      id: `ord-${Date.now()}`,
      order_code: orderCode,
      tracking_code: trackingCode,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      customer_email: payload.customer_email || '',
      dhaka_zone: payload.dhaka_zone || db.dhaka_zones[0],
      delivery_address: payload.delivery_address || '',
      harvest_batch: payload.harvest_batch || firstVariety?.harvest_batch || 'Himsagar (May 30)',
      courier_partner: payload.courier_partner || 'Steadfast',
      payment_method: payload.payment_method || 'COD',
      payment_trx_id: payload.payment_trx_id || '',
      payment_status:
        payload.payment_status || (payload.payment_trx_id ? 'paid' : 'pending'),
      delivery_stage: Number(payload.delivery_stage || 0),
      subtotal_bdt: subtotal,
      delivery_fee_bdt: deliveryFee,
      coupon_code: payload.coupon_code || '',
      discount_bdt: discountBdt,
      total_bdt: finalTotal,
      cogs_bdt: estimateOrderCogs(items),
      risk_level: computeRiskLevel(db, payload.customer_phone, payload.payment_method || 'COD', finalTotal),
      total_kg: totalKg,
      utm_source: payload.utm_source || '',
      notes: payload.notes || '',
      created_at: new Date().toISOString(),
      items,
    };

    // Decrement variety stock
    for (const item of items) {
      const v = db.varieties.find((vr) => vr.id === item.variety_id);
      if (v && typeof v.stock_crates === 'number') {
        v.stock_crates = Math.max(0, v.stock_crates - item.quantity);
      }
    }

    // Increment coupon usage
    if (payload.coupon_code) {
      db.coupons = db.coupons.map((c) =>
        c.code.toUpperCase() === payload.coupon_code.toUpperCase()
          ? { ...c, uses_count: (c.uses_count || 0) + 1 }
          : c
      );
    }

    db.orders.unshift(newOrder);

    // Log automatic SMS + WhatsApp confirmation notifications
    db.notifications.unshift(
      {
        id: `ntf-${Date.now()}-sms`,
        order_code: orderCode,
        customer_name: newOrder.customer_name,
        customer_phone: newOrder.customer_phone,
        channel: 'SMS',
        event: 'Order Confirmed',
        message: `Barendra Aam: Order ${orderCode} confirmed (৳${finalTotal.toLocaleString()}). Track: ${trackingCode}`,
        status: 'Delivered',
        sent_at: new Date().toISOString(),
      },
      {
        id: `ntf-${Date.now()}-wa`,
        order_code: orderCode,
        customer_name: newOrder.customer_name,
        customer_phone: newOrder.customer_phone,
        channel: 'WhatsApp',
        event: 'Interactive Receipt',
        message: `Hi ${newOrder.customer_name}! Your ${totalKg}kg Rajshahi mango crate (${orderCode}) is confirmed. Track live: /track?code=${trackingCode}`,
        status: 'Delivered',
        sent_at: new Date().toISOString(),
      }
    );

    if (newOrder.customer_email) {
      db.notifications.unshift({
        id: `ntf-${Date.now()}-email`,
        order_code: orderCode,
        customer_name: newOrder.customer_name,
        customer_phone: newOrder.customer_phone,
        channel: 'Email',
        event: 'PDF Invoice Receipt',
        message: `Branded PDF Invoice #${orderCode} emailed to ${newOrder.customer_email}.`,
        status: 'Delivered',
        sent_at: new Date().toISOString(),
      });
    }

    writeDb(db);
    return { ok: true, order: newOrder };
  },

  async updateOrder(id, patch, actor = 'Admin') {
    if (!USE_MOCK_API) {
      return httpRequest(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    }
    const db = readDb();
    let updatedOrder = null;
    db.orders = db.orders.map((o) => {
      if (o.id === id) {
        updatedOrder = { ...o, ...patch, updated_at: new Date().toISOString() };
        return updatedOrder;
      }
      return o;
    });

    if (updatedOrder && patch.delivery_stage !== undefined) {
      const st = DELIVERY_STAGES[patch.delivery_stage] || DELIVERY_STAGES[0];
      db.notifications.unshift({
        id: `ntf-${Date.now()}`,
        order_code: updatedOrder.order_code,
        customer_name: updatedOrder.customer_name,
        customer_phone: updatedOrder.customer_phone,
        channel: 'WhatsApp',
        event: `Stage: ${st.label_en}`,
        message: `Update for ${updatedOrder.order_code}: Your mango crate is now "${st.label_en}" (${updatedOrder.courier_partner}).`,
        status: 'Delivered',
        sent_at: new Date().toISOString(),
      });
      db.audit_logs.unshift({
        id: `aud-${Date.now()}`,
        actor,
        action: `Moved ${updatedOrder.order_code} → ${st.label_en}`,
        at: new Date().toISOString(),
      });
    }

    writeDb(db);
    return { ok: true, order: updatedOrder };
  },

  async bulkUpdateOrders(ids, patch, actor = 'Admin') {
    if (!USE_MOCK_API) {
      return httpRequest('/orders/bulk', { method: 'PATCH', body: JSON.stringify({ ids, patch }) });
    }
    const db = readDb();
    const idSet = new Set(ids);
    db.orders = db.orders.map((o) =>
      idSet.has(o.id) ? { ...o, ...patch, updated_at: new Date().toISOString() } : o
    );
    db.audit_logs.unshift({
      id: `aud-${Date.now()}`,
      actor,
      action: `Bulk updated ${ids.length} orders`,
      at: new Date().toISOString(),
    });
    writeDb(db);
    return { ok: true, count: ids.length };
  },

  async deleteOrder(id) {
    if (!USE_MOCK_API) return httpRequest(`/orders/${id}`, { method: 'DELETE' });
    const db = readDb();
    db.orders = db.orders.filter((o) => o.id !== id);
    writeDb(db);
    return { ok: true };
  },

  // Coupons CRUD
  async getCoupons() {
    if (!USE_MOCK_API) return httpRequest('/coupons');
    const db = readDb();
    return { coupons: db.coupons };
  },

  async saveCoupon(coupon) {
    if (!USE_MOCK_API) return httpRequest('/coupons', { method: 'POST', body: JSON.stringify(coupon) });
    const db = readDb();
    const created = {
      id: `cpn-${Date.now()}`,
      code: String(coupon.code || '').trim().toUpperCase(),
      type: coupon.type || 'flat',
      value: Number(coupon.value) || 100,
      min_order_bdt: Number(coupon.min_order_bdt) || 1500,
      label_en: coupon.label_en || `${coupon.code} Promo`,
      label_bn: coupon.label_bn || `${coupon.code} ডিসকাউন্ট`,
      uses_count: 0,
      is_active: true,
    };
    db.coupons.unshift(created);
    writeDb(db);
    return { ok: true, coupon: created };
  },

  async toggleCoupon(id) {
    if (!USE_MOCK_API) return httpRequest(`/coupons/${id}`, { method: 'PATCH' });
    const db = readDb();
    db.coupons = db.coupons.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c));
    writeDb(db);
    return { ok: true };
  },

  async deleteCoupon(id) {
    if (!USE_MOCK_API) return httpRequest(`/coupons/${id}`, { method: 'DELETE' });
    const db = readDb();
    db.coupons = db.coupons.filter((c) => c.id !== id);
    writeDb(db);
    return { ok: true };
  },

  // Damage Claims (Customer -> Admin Guarantee Loop)
  async getClaims() {
    if (!USE_MOCK_API) return httpRequest('/claims');
    const db = readDb();
    return { claims: db.claims };
  },

  async createClaim(payload) {
    if (!USE_MOCK_API) return httpRequest('/claims', { method: 'POST', body: JSON.stringify(payload) });
    const db = readDb();
    const claim = {
      id: `clm-${Date.now()}`,
      order_code: payload.order_code,
      tracking_code: payload.tracking_code || '',
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      issue_type: payload.issue_type || 'Bruised Fruit',
      affected_kg: Number(payload.affected_kg) || 1,
      notes: payload.notes || '',
      photo_preview: payload.photo_preview || '/images/orchard-basket-mangoes.jpg',
      status: 'pending',
      resolution_note: '',
      created_at: new Date().toISOString(),
    };
    db.claims.unshift(claim);
    writeDb(db);
    return { ok: true, claim };
  },

  async updateClaim(id, patch) {
    if (!USE_MOCK_API) return httpRequest(`/claims/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const db = readDb();
    db.claims = db.claims.map((c) => (c.id === id ? { ...c, ...patch } : c));
    writeDb(db);
    return { ok: true };
  },

  // Notifications & Audit
  async getNotifications() {
    if (!USE_MOCK_API) return httpRequest('/notifications');
    const db = readDb();
    return { notifications: db.notifications, audit_logs: db.audit_logs };
  },

  async sendManualNotification(payload) {
    if (!USE_MOCK_API) return httpRequest('/notifications', { method: 'POST', body: JSON.stringify(payload) });
    const db = readDb();
    const ntf = {
      id: `ntf-${Date.now()}`,
      order_code: payload.order_code,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      channel: payload.channel || 'WhatsApp',
      event: payload.event || 'Manual Resend',
      message: payload.message,
      status: 'Delivered',
      sent_at: new Date().toISOString(),
    };
    db.notifications.unshift(ntf);
    writeDb(db);
    return { ok: true, notification: ntf };
  },

  // Leads
  async getLeads() {
    if (!USE_MOCK_API) return httpRequest('/leads');
    const db = readDb();
    return { leads: db.leads };
  },

  async createLead(payload) {
    if (!USE_MOCK_API) return httpRequest('/leads', { method: 'POST', body: JSON.stringify(payload) });
    const db = readDb();
    const newLead = {
      id: `lead-${Date.now()}`,
      customer_name: payload.customer_name || 'Dhaka Buyer',
      phone: payload.phone,
      email: payload.email || '',
      dhaka_zone: payload.dhaka_zone || 'Dhaka Metro',
      preferred_variety: payload.preferred_variety || 'Himsagar (May 30)',
      preferred_weight_kg: Number(payload.preferred_weight_kg) || 10,
      source: payload.source || (payload.utm_source ? 'FB Ad' : 'Website'),
      status: 'Hot Lead',
      utm_source: payload.utm_source || '',
      created_at: new Date().toISOString(),
    };
    db.leads.unshift(newLead);
    writeDb(db);
    return { ok: true, lead: newLead };
  },

  async updateLead(id, patch) {
    if (!USE_MOCK_API) return httpRequest(`/leads/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const db = readDb();
    db.leads = db.leads.map((l) => (l.id === id ? { ...l, ...patch } : l));
    writeDb(db);
    return { ok: true };
  },

  async deleteLead(id) {
    if (!USE_MOCK_API) return httpRequest(`/leads/${id}`, { method: 'DELETE' });
    const db = readDb();
    db.leads = db.leads.filter((l) => l.id !== id);
    writeDb(db);
    return { ok: true };
  },

  // Inbox
  async getInboxThreads() {
    if (!USE_MOCK_API) return httpRequest('/inbox/threads');
    const db = readDb();
    return { threads: db.inbox_threads };
  },

  async sendInboxMessage(threadId, body, sender = 'admin') {
    if (!USE_MOCK_API) {
      return httpRequest(`/inbox/threads/${threadId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body, sender }),
      });
    }
    const db = readDb();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = { id: `m-${Date.now()}`, sender, body, sent_at: nowTime };
    db.inbox_threads = db.inbox_threads.map((t) =>
      t.id === threadId
        ? { ...t, unread_count: 0, last_message_at: 'Just now', messages: [...t.messages, msg] }
        : t
    );
    writeDb(db);
    return { ok: true, message: msg };
  },

  async updateInboxThread(threadId, patch) {
    if (!USE_MOCK_API) {
      return httpRequest(`/inbox/threads/${threadId}`, { method: 'PATCH', body: JSON.stringify(patch) });
    }
    const db = readDb();
    db.inbox_threads = db.inbox_threads.map((t) => (t.id === threadId ? { ...t, ...patch } : t));
    writeDb(db);
    return { ok: true };
  },

  // Campaigns
  async getCampaigns() {
    if (!USE_MOCK_API) return httpRequest('/campaigns');
    const db = readDb();
    return {
      campaigns: db.ad_campaigns,
      meta_pixel_id: db.settings.meta_pixel_id,
      meta_capi_connected: db.settings.meta_capi_connected,
      last_catalog_sync_at: db.settings.last_catalog_sync_at,
      synced_products_count: db.varieties.length,
    };
  },

  async toggleCampaign(id) {
    if (!USE_MOCK_API) return httpRequest(`/campaigns/${id}`, { method: 'PATCH' });
    const db = readDb();
    db.ad_campaigns = db.ad_campaigns.map((c) =>
      c.id === id ? { ...c, is_active: !c.is_active, updated_at: new Date().toISOString() } : c
    );
    writeDb(db);
    return { ok: true, campaigns: db.ad_campaigns };
  },

  async syncMetaCatalog() {
    if (!USE_MOCK_API) return httpRequest('/campaigns/sync', { method: 'POST' });
    const db = readDb();
    db.settings.last_catalog_sync_at = new Date().toISOString();
    writeDb(db);
    return { ok: true, synced_at: db.settings.last_catalog_sync_at, count: db.varieties.length };
  },

  // Store Settings & Varieties
  async saveSettings(settingsPatch) {
    if (!USE_MOCK_API) return httpRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(settingsPatch) });
    const db = readDb();
    db.settings = { ...db.settings, ...settingsPatch, updated_at: new Date().toISOString() };
    writeDb(db);
    return { ok: true, settings: db.settings };
  },

  async saveVarieties(varieties) {
    if (!USE_MOCK_API) return httpRequest('/admin/varieties', { method: 'PUT', body: JSON.stringify({ varieties }) });
    const db = readDb();
    db.varieties = varieties;
    writeDb(db);
    return { ok: true, varieties: db.varieties };
  },

  async addVariety(variety) {
    if (!USE_MOCK_API) return httpRequest('/admin/varieties', { method: 'POST', body: JSON.stringify(variety) });
    const db = readDb();
    const id = (variety.id || variety.name_en || `variety-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created = { ...variety, id, crate_options: [10, 20], sort_order: db.varieties.length + 1 };
    db.varieties.push(created);
    writeDb(db);
    return { ok: true, variety: created };
  },

  async resetSeedData() {
    const fresh = buildInitialDb();
    writeDb(fresh);
    return { ok: true };
  },
};
