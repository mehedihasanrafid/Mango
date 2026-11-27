import React, { useState, useEffect } from 'react';
import {
  Sprout,
  Search,
  Truck,
  CheckCircle2,
  Package,
  ArrowLeft,
  MessageCircle,
  ShieldAlert,
  Bell,
  Upload,
  X,
} from 'lucide-react';
import { DELIVERY_STAGES, INITIAL_STORE_SETTINGS } from '../data/seedData.js';
import { api } from '../services/api.js';

export default function OrderTrackerApp() {
  const [query, setQuery] = useState('TRK-98041');
  const [order, setOrder] = useState(null);
  const [claims, setClaims] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [searched, setSearched] = useState(false);
  const [settings, setSettings] = useState(INITIAL_STORE_SETTINGS);

  const [claimOpen, setClaimOpen] = useState(false);
  const [issueType, setIssueType] = useState('Bruised Fruit (2–3 pcs)');
  const [affectedKg, setAffectedKg] = useState(1);
  const [claimNotes, setClaimNotes] = useState('');
  const [photoPreview, setPhotoPreview] = useState('/images/orchard-basket-mangoes.jpg');
  const [claimToast, setClaimToast] = useState('');

  const runSearch = async (codeToSearch) => {
    const q = (codeToSearch ?? query).trim();
    if (!q) return;
    const res = await api.trackOrder(q);
    setOrder(res.order || null);
    setClaims(res.claims || []);
    setNotifications(res.notifications || []);
    setSearched(true);
  };

  useEffect(() => {
    api.getStorefront().then((d) => {
      if (d.settings) setSettings(d.settings);
    });
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code') || 'TRK-98041';
    setQuery(code);
    runSearch(code);

    const onSync = () => runSearch(code);
    window.addEventListener('storage', onSync);
    return () => window.removeEventListener('storage', onSync);
  }, []);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    if (!order) return;
    await api.createClaim({
      order_code: order.order_code,
      tracking_code: order.tracking_code,
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      issue_type: issueType,
      affected_kg: affectedKg,
      notes: claimNotes.trim(),
      photo_preview: photoPreview,
    });
    setClaimOpen(false);
    setClaimNotes('');
    setClaimToast('Guarantee claim submitted! Our team will review within 2 hours.');
    setTimeout(() => setClaimToast(''), 4000);
    await runSearch(order.tracking_code);
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF8F3] text-[#111827]">
      {claimToast && (
        <div className="fixed top-5 right-5 z-50 bg-[#143F2B] text-white border border-[#111827] px-4 py-3 rounded font-extrabold text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{claimToast}</span>
        </div>
      )}

      {/* Clean Sharp Sticky Header */}
      <header className="sticky top-0 z-20 bg-[#FAF8F3] border-b border-[#111827]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded bg-[#143F2B] border border-[#111827] flex items-center justify-center text-amber-300">
              <Sprout className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <span className="block font-extrabold text-[#111827] text-sm sm:text-base">
                {settings.brand_name_bn} ({settings.brand_name_en})
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#143F2B]">
                Live Crate Tracker & Guarantee
              </span>
            </div>
          </a>

          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white hover:bg-[#F3EFE6] border border-[#111827] text-xs font-bold text-[#111827] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#F3EFE6] border border-[#111827] text-[#143F2B] text-xs font-extrabold">
            <Truck className="w-3.5 h-3.5" />
            <span>Rajshahi Barind Orchard → Dhaka Metro</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
            Track Your Mango Crate Live
          </h1>
          <p className="text-sm text-[#4B5563]">
            Enter your Tracking ID (<code>TRK-98041</code>), Order Code (<code>BA-8512</code>), or Phone Number.
          </p>
        </div>

        <div className="rounded bg-white border border-[#111827] p-5 sm:p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#4B5563] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="TRK-98041, BA-8512, or 01711000001"
                className="w-full pl-10 pr-4 py-3 rounded bg-[#FAF8F3] border border-[#111827] text-[#111827] text-sm font-semibold focus:outline-none focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded mango-badge border border-[#111827] text-[#111827] text-sm font-extrabold hover:bg-[#D98B16] transition"
            >
              Track Crate
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
            <span className="font-semibold">Demo IDs:</span>
            {['TRK-98041', 'TRK-98039', 'TRK-98035', 'BA-8509'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  runSearch(sample);
                }}
                className="px-2.5 py-1 rounded bg-[#FAF8F3] hover:bg-[#F3EFE6] border border-[#111827] text-[#111827] font-mono font-bold transition"
              >
                {sample}
              </button>
            ))}
          </div>

          {searched && !order && (
            <div className="rounded bg-red-50 border border-[#111827] p-4 text-center text-sm text-red-900 font-semibold">
              No crate found for <strong>{query}</strong>. Try <code>TRK-98041</code> or <code>TRK-98035</code>.
            </div>
          )}

          {order && (
            <div className="rounded bg-[#FAF8F3] border border-[#111827] p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#111827]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xl font-extrabold text-[#111827]">{order.order_code}</span>
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-white border border-[#111827] text-[#143F2B]">
                      {order.tracking_code}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                    {order.customer_name} • {order.dhaka_zone}
                  </p>
                </div>
                <span className="px-3 py-1 rounded bg-[#143F2B] border border-[#111827] text-xs font-extrabold text-amber-300">
                  {order.courier_partner}
                </span>
              </div>

              {/* 4-Step Progress Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DELIVERY_STAGES.map((st) => {
                  const done = st.code < order.delivery_stage;
                  const active = st.code === order.delivery_stage;
                  return (
                    <div
                      key={st.code}
                      className={`p-3 rounded border text-center transition ${
                        active
                          ? 'bg-[#143F2B] border-[#111827] text-white'
                          : done
                          ? 'bg-emerald-50 border-[#111827] text-[#143F2B]'
                          : 'bg-white border-[#111827]/40 text-[#6B7280]'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded mx-auto mb-2 flex items-center justify-center text-xs font-extrabold border border-[#111827] ${
                          active
                            ? 'bg-[#E89B25] text-[#111827]'
                            : done
                            ? 'bg-[#143F2B] text-white'
                            : 'bg-[#FAF8F3] text-[#4B5563]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-4 h-4" /> : st.code + 1}
                      </div>
                      <p className="text-xs font-extrabold">{st.label_en}</p>
                      <p className="text-[10px] opacity-80 mt-0.5">{st.label_bn}</p>
                    </div>
                  );
                })}
              </div>

              {/* Crate Summary */}
              <div className="rounded bg-white border border-[#111827] p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5">
                  <Package className="w-5 h-5 text-[#143F2B] shrink-0" />
                  <div>
                    <p className="font-bold text-[#111827]">
                      {order.items?.map((i) => `${i.quantity}× ${i.weight_kg}kg ${i.variety_name_en}`).join(', ') || `${order.total_kg}kg Crate`}
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      {order.delivery_address} • {order.payment_method} ({order.payment_status.toUpperCase()})
                    </p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-[#111827]">৳{order.total_bdt.toLocaleString()}</span>
              </div>

              {claims.length > 0 && (
                <div className="rounded bg-amber-50 border border-[#111827] p-4 space-y-2">
                  <p className="text-xs font-extrabold text-[#111827] uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <span>Freshness Guarantee Claim</span>
                  </p>
                  {claims.map((cl) => (
                    <div key={cl.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#111827] font-semibold">
                        {cl.issue_type} ({cl.affected_kg}kg) — {cl.notes}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-[#143F2B] text-amber-300 border border-[#111827] font-extrabold uppercase text-[10px]">
                        {cl.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {notifications.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4B5563] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" />
                    <span>Notifications Sent for This Crate</span>
                  </p>
                  <div className="space-y-1.5">
                    {notifications.slice(0, 3).map((n) => (
                      <div key={n.id} className="rounded bg-white border border-[#111827] px-3.5 py-2.5 text-xs flex items-start justify-between gap-2">
                        <div>
                          <span className="font-extrabold text-[#143F2B] mr-2">[{n.channel}]</span>
                          <span className="text-[#111827]">{n.message}</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-emerald-800 shrink-0">{n.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#111827]">
                <button
                  type="button"
                  onClick={() => setClaimOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white hover:bg-amber-50 border border-[#111827] text-[#111827] text-xs font-extrabold transition"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
                  <span>Report Damage / Claim Replacement</span>
                </button>
                <a
                  href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
                    `Hello Barendra Aam, checking delivery status for ${order.order_code} (${order.tracking_code}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#25D366] border border-[#111827] text-[#111827] text-xs font-extrabold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </main>

      {claimOpen && order && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setClaimOpen(false)}
        >
          <form
            onSubmit={handleSubmitClaim}
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-[#111827] rounded border-2 border-[#111827] max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#111827] pb-3">
              <div>
                <h3 className="font-extrabold text-base text-[#111827]">100% Guarantee Claim</h3>
                <p className="text-xs text-[#4B5563]">Order {order.order_code} • Instant review by our team</p>
              </div>
              <button type="button" onClick={() => setClaimOpen(false)} className="p-1.5 rounded bg-[#FAF8F3] border border-[#111827]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Issue Type</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold"
              >
                <option>Bruised Fruit (2–3 pcs)</option>
                <option>Spoiled / Overripe Mangoes</option>
                <option>Crate Damaged in Transit</option>
                <option>Weight Shortfall</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Affected Weight (kg)</label>
              <input
                type="number"
                min="0.5"
                max={order.total_kg || 20}
                step="0.5"
                value={affectedKg}
                onChange={(e) => setAffectedKg(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Photo Proof</label>
              <label className="flex items-center gap-3 p-3 rounded bg-[#FAF8F3] border border-dashed border-[#111827] cursor-pointer hover:bg-[#F3EFE6]">
                <img src={photoPreview} alt="Preview" className="w-12 h-12 rounded-sm object-cover border border-[#111827] shrink-0" />
                <div className="text-xs">
                  <span className="font-extrabold text-[#143F2B] flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> Upload Crate Photo
                  </span>
                  <span className="text-[#4B5563]">JPG/PNG photo of affected fruit</span>
                </div>
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Details *</label>
              <textarea
                rows={2}
                required
                value={claimNotes}
                onChange={(e) => setClaimNotes(e.target.value)}
                placeholder="Describe what happened so we can refund or replace quickly..."
                className="w-full px-3 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm"
              />
            </div>

            <button type="submit" className="w-full py-3 rounded mango-badge border border-[#111827] text-[#111827] text-sm font-extrabold">
              Submit Guarantee Claim
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
