import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  LayoutDashboard,
  ShoppingBag,
  MessageSquare,
  Store,
  Megaphone,
  ExternalLink,
  Printer,
  Send,
  Plus,
  RefreshCw,
  Search,
  Save,
  Download,
  RotateCcw,
  CheckCircle2,
  X,
  Truck,
  Users,
  Receipt,
  Trash2,
  Smartphone,
  Mail,
  MessageCircle,
  Zap,
  ChevronLeft,
  ShieldCheck,
  ShieldAlert,
  Tag,
  Bell,
  Lock,
  LogOut,
  TrendingUp,
  CheckSquare,
  Square,
  FileSpreadsheet,
} from 'lucide-react';
import {
  DELIVERY_STAGES,
  COURIER_PARTNERS,
  INITIAL_STORE_SETTINGS,
  INITIAL_VARIETIES,
  INITIAL_ORDERS,
  INITIAL_LEADS,
  INITIAL_INBOX_THREADS,
  INITIAL_AD_CAMPAIGNS,
  INITIAL_COUPONS,
  INITIAL_CLAIMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_DHAKA_ZONES,
  STAFF_ROLES,
  VARIETY_META,
} from '../data/seedData.js';
import { api } from '../services/api.js';

const QUICK_REPLIES = [
  'ঠিকানা কনফার্ম করুন 🏠',
  '20kg Himsagar ৳3,200 🥭',
  'bKash/Nagad Send Money 💸',
  'Dhaka Delivery ৳120 🚚',
];

const SEVEN_DAY_SERIES = [
  { day: 'May 24', rev: 18400, crates: 11 },
  { day: 'May 25', rev: 24900, crates: 15 },
  { day: 'May 26', rev: 21200, crates: 13 },
  { day: 'May 27', rev: 31800, crates: 19 },
  { day: 'May 28', rev: 38500, crates: 23 },
  { day: 'May 29', rev: 46200, crates: 28 },
  { day: 'Today', rev: 52400, crates: 32 },
];

export default function AdminApp() {
  // Staff RBAC Session
  const [currentStaff, setCurrentStaff] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [ordersSubView, setOrdersSubView] = useState('orders'); // 'orders' | 'claims'
  const [inboxMode, setInboxMode] = useState('chat'); // 'chat' | 'leads'
  const [toast, setToast] = useState('');

  // Synced State
  const [settings, setSettings] = useState(INITIAL_STORE_SETTINGS);
  const [varieties, setVarieties] = useState(INITIAL_VARIETIES);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [threads, setThreads] = useState(INITIAL_INBOX_THREADS);
  const [campaigns, setCampaigns] = useState(INITIAL_AD_CAMPAIGNS);
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [claims, setClaims] = useState(INITIAL_CLAIMS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState([]);

  // Orders Filters, Bulk Selection & Drawers
  const [orderSearch, setOrderSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [detailOrderId, setDetailOrderId] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [labelOrder, setLabelOrder] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);

  // Manual Phone Order Modal
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [manualOrder, setManualOrder] = useState({
    customer_name: '',
    customer_phone: '',
    dhaka_zone: INITIAL_DHAKA_ZONES[0],
    delivery_address: '',
    variety_id: 'himsagar',
    weight_kg: 10,
    quantity: 1,
    payment_method: 'COD',
    payment_trx_id: '',
    notes: 'Phone order',
  });

  // Inbox & Broadcast State
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_INBOX_THREADS[0].id);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showOrderBuilder, setShowOrderBuilder] = useState(false);
  const [broadcastChannel, setBroadcastChannel] = useState('WhatsApp');
  const [broadcastMsg, setBroadcastMsg] = useState(
    'আসসালামু আলাইকুম! বরেন্দ্র আমে তাজা গাছপাকা হিমসাগর ব্যাচ #০৪ প্রি-বুকিং চলছে। কুপন BARENDRA100 ব্যবহার করুন।'
  );

  // Add Variety & Coupon State
  const [showAddVariety, setShowAddVariety] = useState(false);
  const [newVariety, setNewVariety] = useState({
    name_bn: '',
    name_en: '',
    phase: 'peak',
    harvest_date_bn: '১০ জুন থেকে',
    harvest_date_en: 'From June 10',
    harvest_batch: 'Custom Batch',
    image_url: '/images/orchard-basket-mangoes.jpg',
    notes_bn: 'রাজশাহীর খাঁটি বাগানের তাজা আম।',
    notes_en: 'Fresh Barind orchard harvest.',
    price_10kg: 1550,
    price_20kg: 3000,
    stock_crates: 30,
    in_stock: true,
  });
  const [newCoupon, setNewCoupon] = useState({ code: '', type: 'flat', value: 150, min_order_bdt: 1500 });

  // Omnichannel Automation Toggles
  const [automations, setAutomations] = useState({
    sms_order: true,
    wa_tracking: true,
    email_invoice: true,
    fb_comment_dm: true,
    meta_capi: true,
  });

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(window.__baAdminToast);
    window.__baAdminToast = setTimeout(() => setToast(''), 3200);
  };

  const loadAll = async () => {
    const [sf, ord, ld, thr, cmp, cpn, clm, ntf] = await Promise.all([
      api.getStorefront(),
      api.getOrders(),
      api.getLeads(),
      api.getInboxThreads(),
      api.getCampaigns(),
      api.getCoupons(),
      api.getClaims(),
      api.getNotifications(),
    ]);
    if (sf.settings) setSettings(sf.settings);
    if (sf.varieties) setVarieties(sf.varieties);
    if (ord.orders) setOrders(ord.orders);
    if (ld.leads) setLeads(ld.leads);
    if (thr.threads) setThreads(thr.threads);
    if (cmp.campaigns) setCampaigns(cmp.campaigns);
    if (cpn.coupons) setCoupons(cpn.coupons);
    if (clm.claims) setClaims(clm.claims);
    if (ntf.notifications) setNotifications(ntf.notifications);
    if (ntf.audit_logs) setAuditLogs(ntf.audit_logs);
  };

  useEffect(() => {
    // Restore demo staff session if stored
    try {
      const savedRole = window.sessionStorage.getItem('ba_staff_role');
      if (savedRole) {
        const found = STAFF_ROLES.find((r) => r.id === savedRole);
        if (found) {
          setCurrentStaff(found);
          setActiveTab(found.tabs[0]);
        }
      }
    } catch {
      // Ignore
    }
    loadAll();
    window.addEventListener('storage', loadAll);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDetailOrderId(null);
        setInvoiceOrder(null);
        setLabelOrder(null);
        setConfirmModal(null);
        setShowNewOrderModal(false);
        setShowAddVariety(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('storage', loadAll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const signInRole = (role) => {
    setCurrentStaff(role);
    setActiveTab(role.tabs[0]);
    try {
      window.sessionStorage.setItem('ba_staff_role', role.id);
    } catch {
      // Ignore
    }
    notify(`Signed in as ${role.name} (${role.title})`);
  };

  const signOut = () => {
    setCurrentStaff(null);
    try {
      window.sessionStorage.removeItem('ba_staff_role');
    } catch {
      // Ignore
    }
  };

  // Actions
  const handleSetStage = async (order, stageCode) => {
    await api.updateOrder(order.id, { delivery_stage: stageCode }, currentStaff?.name || 'Admin');
    await loadAll();
    const label = DELIVERY_STAGES[stageCode]?.label_en || 'Updated';
    notify(`${order.order_code} → ${label} • Customer notified`);
  };

  const handleTogglePayment = async (order) => {
    const next = order.payment_status === 'paid' ? 'pending' : 'paid';
    await api.updateOrder(order.id, { payment_status: next }, currentStaff?.name || 'Admin');
    await loadAll();
    notify(`${order.order_code} marked ${next.toUpperCase()}`);
  };

  const handleChangeCourier = async (orderId, courier) => {
    await api.updateOrder(orderId, { courier_partner: courier }, currentStaff?.name || 'Admin');
    await loadAll();
    notify(`Courier updated → ${courier}`);
  };

  const handleBulkStage = async (stageCode) => {
    if (selectedOrderIds.length === 0) return;
    await api.bulkUpdateOrders(selectedOrderIds, { delivery_stage: stageCode }, currentStaff?.name || 'Admin');
    setSelectedOrderIds([]);
    await loadAll();
    notify(`Moved ${selectedOrderIds.length} orders to ${DELIVERY_STAGES[stageCode].label_en}`);
  };

  const handleBulkMarkPaid = async () => {
    if (selectedOrderIds.length === 0) return;
    await api.bulkUpdateOrders(selectedOrderIds, { payment_status: 'paid' }, currentStaff?.name || 'Admin');
    setSelectedOrderIds([]);
    await loadAll();
    notify(`Marked ${selectedOrderIds.length} orders as PAID`);
  };

  const exportCourierCsv = () => {
    const list = selectedOrderIds.length > 0 ? orders.filter((o) => selectedOrderIds.includes(o.id)) : filteredOrders;
    const header = 'Invoice,Recipient_Name,Recipient_Phone,Recipient_Address,Zone,COD_Amount,Courier,Weight_KG,Note\n';
    const rows = list
      .map(
        (o) =>
          `"${o.order_code}","${o.customer_name}","${o.customer_phone}","${o.delivery_address}","${o.dhaka_zone}",${
            o.payment_status === 'paid' ? 0 : o.total_bdt
          },"${o.courier_partner}",${o.total_kg},"${o.notes || ''}"`
      )
      .join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([header + rows], { type: 'text/csv;charset=utf-8;' }));
    a.download = `barendra-courier-dispatch-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    notify(`Exported ${list.length} orders in Steadfast/Pathao CSV format.`);
  };

  const handleCreateManualOrder = async (e) => {
    e.preventDefault();
    const v = varieties.find((x) => x.id === manualOrder.variety_id) || varieties[0];
    const unit = manualOrder.weight_kg === 20 ? v.price_20kg : v.price_10kg;
    const res = await api.createOrder({
      customer_name: manualOrder.customer_name,
      customer_phone: manualOrder.customer_phone,
      dhaka_zone: manualOrder.dhaka_zone,
      delivery_address: manualOrder.delivery_address,
      payment_method: manualOrder.payment_method,
      payment_trx_id: manualOrder.payment_trx_id,
      delivery_fee_bdt: settings.dhaka_delivery_fee_inside || 120,
      utm_source: 'manual_phone_order',
      notes: manualOrder.notes,
      items: [
        {
          variety_id: v.id,
          variety_name_bn: v.name_bn,
          variety_name_en: v.name_en,
          weight_kg: Number(manualOrder.weight_kg),
          quantity: Number(manualOrder.quantity),
          unit_price_bdt: unit,
        },
      ],
    });
    if (res.order) {
      setShowNewOrderModal(false);
      setManualOrder({ ...manualOrder, customer_name: '', customer_phone: '', delivery_address: '', payment_trx_id: '' });
      await loadAll();
      notify(`Created phone order ${res.order.order_code} (${res.order.tracking_code})`);
    }
  };

  const handleSaveStore = async () => {
    await Promise.all([api.saveSettings(settings), api.saveVarieties(varieties)]);
    notify('Published live to Storefront (/)!');
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    await api.saveCoupon(newCoupon);
    setNewCoupon({ code: '', type: 'flat', value: 150, min_order_bdt: 1500 });
    await loadAll();
    notify(`Created promo code ${newCoupon.code.toUpperCase()}`);
  };

  const handleCreateVariety = async (e) => {
    e.preventDefault();
    await api.addVariety(newVariety);
    setShowAddVariety(false);
    await loadAll();
    notify('Added new variety to live catalog!');
  };

  const handleSendReply = async (override) => {
    const txt = (override ?? replyText).trim();
    if (!txt) return;
    await api.sendInboxMessage(activeThreadId, txt, 'admin');
    setReplyText('');
    await loadAll();
  };

  const handleCreateOrderFromChat = async (thread) => {
    const variety = varieties.find((v) => v.id === thread.draft_variety_id) || varieties[0];
    const weight = thread.draft_weight_kg || 20;
    const qty = thread.draft_qty || 1;
    const unitPrice = weight === 20 ? variety.price_20kg : variety.price_10kg;

    const res = await api.createOrder({
      customer_name: thread.customer_name,
      customer_phone: thread.customer_phone,
      dhaka_zone: thread.dhaka_zone,
      delivery_address: `${thread.dhaka_zone} (Confirmed via ${thread.channel.toUpperCase()})`,
      payment_method: 'bKash',
      delivery_fee_bdt: thread.draft_delivery_fee ?? 120,
      utm_source: `${thread.channel}_inbox`,
      items: [
        {
          variety_id: variety.id,
          variety_name_bn: variety.name_bn,
          variety_name_en: variety.name_en,
          weight_kg: weight,
          quantity: qty,
          unit_price_bdt: unitPrice,
        },
      ],
    });

    if (res.order) {
      await api.updateInboxThread(thread.id, { linked_order_code: res.order.order_code });
      await api.sendInboxMessage(
        thread.id,
        `Order ${res.order.order_code} (${res.order.tracking_code}) confirmed! Total: ৳${res.order.total_bdt.toLocaleString()}.`,
        'admin'
      );
      setShowOrderBuilder(false);
      await loadAll();
      notify(`Created ${res.order.order_code} from ${thread.channel.toUpperCase()} chat!`);
    }
  };

  // Financial & Operational Analytics
  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + Number(o.total_bdt || 0), 0), [orders]);
  const totalCogs = useMemo(
    () =>
      orders.reduce((s, o) => {
        if (o.cogs_bdt) return s + Number(o.cogs_bdt);
        const kg = Number(o.total_kg || 10);
        return s + kg * 98 + 110;
      }, 0),
    [orders]
  );
  const estimatedNetProfit = Math.max(0, totalRevenue - totalCogs);
  const codPendingAmount = useMemo(
    () => orders.filter((o) => o.payment_status !== 'paid').reduce((s, o) => s + Number(o.total_bdt || 0), 0),
    [orders]
  );
  const paidCollectedAmount = totalRevenue - codPendingAmount;
  const pendingClaimsCount = useMemo(() => claims.filter((c) => c.status === 'pending').length, [claims]);
  const unreadChats = useMemo(() => threads.reduce((s, t) => s + (t.unread_count || 0), 0), [threads]);
  const totalAdSpend = useMemo(() => campaigns.reduce((s, c) => s + Number(c.spend_bdt || 0), 0), [campaigns]);
  const totalAdOrders = useMemo(() => campaigns.reduce((s, c) => s + Number(c.orders_count || 0), 0), [campaigns]);
  const costPerCrate = totalAdOrders > 0 ? Math.round(totalAdSpend / totalAdOrders) : 0;

  // Dhaka Zone Demand Breakdown
  const zoneDemand = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      const z = (o.dhaka_zone || 'Other').split('/')[0].trim();
      map[z] = (map[z] || 0) + Number(o.total_bdt || 0);
    });
    return Object.entries(map)
      .map(([zone, rev]) => ({ zone, rev }))
      .sort((a, b) => b.rev - a.rev)
      .slice(0, 5);
  }, [orders]);

  // Customer 360 Aggregation (by Phone)
  const customers360 = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = String(o.customer_phone || o.customer_name).replace(/[^0-9]/g, '') || o.customer_name;
      const existing = map.get(key) || {
        phone: o.customer_phone,
        name: o.customer_name,
        zone: o.dhaka_zone,
        ordersCount: 0,
        totalKg: 0,
        ltv: 0,
        paidCount: 0,
        risk: o.risk_level || 'Low',
      };
      existing.ordersCount += 1;
      existing.totalKg += Number(o.total_kg || 0);
      existing.ltv += Number(o.total_bdt || 0);
      if (o.payment_status === 'paid') existing.paidCount += 1;
      map.set(key, existing);
    });
    return Array.from(map.values()).sort((a, b) => b.ltv - a.ltv);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = orderSearch.toLowerCase();
      const matchText =
        !q ||
        `${o.order_code} ${o.tracking_code} ${o.customer_name} ${o.customer_phone} ${o.dhaka_zone}`
          .toLowerCase()
          .includes(q);
      const matchStage = stageFilter === 'ALL' || String(o.delivery_stage) === stageFilter;
      return matchText && matchStage;
    });
  }, [orders, orderSearch, stageFilter]);

  const detailOrder = orders.find((o) => o.id === detailOrderId) || null;
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const draftVariety = varieties.find((v) => v.id === activeThread?.draft_variety_id) || varieties[0];
  const draftUnit = activeThread?.draft_weight_kg === 20 ? draftVariety?.price_20kg || 3000 : draftVariety?.price_10kg || 1500;
  const draftTotal = (activeThread?.draft_qty || 1) * draftUnit + (activeThread?.draft_delivery_fee ?? 120);

  const allNavTabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length + pendingClaimsCount },
    { id: 'customers', label: 'Customers', icon: Users, badge: customers360.length },
    { id: 'inbox', label: 'Inbox & CRM', icon: MessageSquare, badge: unreadChats || undefined },
    { id: 'store', label: 'Store & Promos', icon: Store },
    { id: 'growth', label: 'Growth & Sync', icon: Megaphone },
  ];

  const allowedTabs = currentStaff ? allNavTabs.filter((t) => currentStaff.tabs.includes(t.id)) : allNavTabs;

  const getOrderItemsSummary = (o) =>
    o.items?.length ? o.items.map((i) => `${i.quantity}× ${i.weight_kg}kg ${i.variety_name_en.split(' ')[0]}`).join(', ') : `${o.total_kg}kg Crate`;

  // ================= RBAC LOCK / SIGN-IN SCREEN =================
  if (!currentStaff) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] text-[#111827] flex items-center justify-center p-4">
        <div className="max-w-lg w-full rounded bg-white border-2 border-[#111827] p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-2 pb-4 border-b border-[#111827]">
            <span className="w-11 h-11 rounded bg-[#143F2B] border border-[#111827] text-amber-300 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">{settings.brand_name_en} Admin</h1>
            <p className="text-xs sm:text-sm text-[#4B5563]">
              Role-Based Access Control (RBAC) — Choose a staff profile to preview role permissions.
            </p>
          </div>

          <div className="space-y-2.5">
            {STAFF_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => signInRole(role)}
                className="w-full p-4 rounded bg-[#FAF8F3] hover:bg-[#F3EFE6] border border-[#111827] flex items-center justify-between gap-3 text-left transition"
              >
                <div>
                  <p className="font-extrabold text-sm sm:text-base text-[#111827]">{role.name}</p>
                  <p className="text-xs text-[#4B5563]">{role.title}</p>
                </div>
                <span className="px-3 py-1 rounded bg-[#143F2B] border border-[#111827] text-amber-300 text-[11px] font-extrabold shrink-0">
                  {role.badge} →
                </span>
              </button>
            ))}
          </div>

          <div className="text-center pt-3 border-t border-[#111827]">
            <a href="/" className="text-xs font-bold text-[#143F2B] hover:underline">
              ← Return to Customer Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0C1C13] flex flex-col lg:flex-row pb-20 lg:pb-0">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[400] flex items-center gap-2 bg-[#123B28] text-white border border-[#111827] px-4 py-3 rounded shadow-none text-xs sm:text-sm font-bold no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Desktop Obsidian Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#123B28] text-white border-r border-[#111827] p-4 justify-between no-print">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <span className="w-9 h-9 rounded mango-badge flex items-center justify-center text-[#111827] shadow">
              <Sprout className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <span className="block font-extrabold text-sm tracking-tight">{settings.brand_name_en}</span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-300">
                {currentStaff.badge}
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {allowedTabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded text-sm font-bold transition ${
                    active
                      ? 'bg-amber-400/15 text-amber-300 border border-[#111827]'
                      : 'text-emerald-100/70 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </span>
                  {t.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded bg-white/10 text-[11px] font-extrabold text-white">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-[#111827]">
          <div className="px-3 py-2 rounded bg-white/6 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-white truncate">{currentStaff.name}</p>
              <p className="text-[10px] text-amber-300 font-semibold truncate">{currentStaff.title}</p>
            </div>
            <button type="button" onClick={signOut} className="p-1.5 rounded-sm hover:bg-white/10 text-emerald-200" title="Switch Role">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          <a
            href="/"
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
            <span>Open Storefront</span>
          </a>
          {currentStaff.id === 'owner' && (
            <button
              type="button"
              onClick={() =>
                setConfirmModal({
                  title: 'Reset Demo Database?',
                  desc: 'This restores all default orders, varieties, coupons, and claims.',
                  confirmLabel: 'Reset Data',
                  onConfirm: async () => {
                    await api.resetSeedData();
                    await loadAll();
                    notify('Demo database restored.');
                  },
                })
              }
              className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold text-emerald-200/60 hover:text-white transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Demo Data</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#111827] px-4 sm:px-6 h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5">
            <span className="lg:hidden w-8 h-8 rounded mango-badge flex items-center justify-center text-[#111827]">
              <Sprout className="w-4 h-4" />
            </span>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg text-[#111827] leading-tight">
                {allowedTabs.find((n) => n.id === activeTab)?.label || 'Operations'}
              </h1>
              <p className="text-[11px] font-semibold text-[#596F62] hidden sm:block">
                Signed in as {currentStaff.name} ({currentStaff.title})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNewOrderModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded mango-badge text-[#111827] text-xs font-extrabold shadow-none"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Phone Order</span>
              <span className="sm:hidden">New</span>
            </button>
            <button
              type="button"
              onClick={signOut}
              className="lg:hidden p-2 rounded bg-[#F3EFE6] text-[#111827]"
              title="Switch Role"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <a
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold"
            >
              <span>Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6 no-print">
          {/* ======================= 1. EXECUTIVE OVERVIEW & PROFIT CHARTS ======================= */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded p-4 sm:p-5 border border-[#111827] shadow-none">
                  <p className="text-[11px] font-bold text-[#596F62] uppercase">Gross Revenue</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">৳{totalRevenue.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-1">{orders.length} active orders</p>
                </div>
                <div className="bg-white rounded p-4 sm:p-5 border border-[#111827] shadow-none">
                  <p className="text-[11px] font-bold text-[#596F62] uppercase">Est. Net Profit</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">৳{estimatedNetProfit.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold text-[#596F62] mt-1">After mango COGS & crates</p>
                </div>
                <div className="bg-white rounded p-4 sm:p-5 border border-[#111827] shadow-none">
                  <p className="text-[11px] font-bold text-[#596F62] uppercase">Paid vs COD Due</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">৳{codPendingAmount.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold text-[#596F62] mt-1">Collected: ৳{paidCollectedAmount.toLocaleString()}</p>
                </div>
                <div className="bg-white rounded p-4 sm:p-5 border border-[#111827] shadow-none">
                  <p className="text-[11px] font-bold text-[#596F62] uppercase">Attention Needed</p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-orange-700 mt-1">{pendingClaimsCount + unreadChats}</p>
                  <p className="text-[11px] font-semibold text-[#596F62] mt-1">
                    {pendingClaimsCount} claim(s) • {unreadChats} unread chat
                  </p>
                </div>
              </div>

              {/* 7-Day Revenue Chart + Dhaka Zone Demand */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 bg-white rounded p-5 border border-[#111827] shadow-none space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-extrabold text-sm sm:text-base text-[#111827] flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-emerald-700" />
                        <span>7-Day Harvest Revenue Trend</span>
                      </h2>
                      <p className="text-xs text-[#596F62]">Daily BDT sales across Rajshahi → Dhaka batches</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-[11px] font-extrabold">
                      +28% wk/wk
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                    {SEVEN_DAY_SERIES.map((d) => {
                      const pct = Math.round((d.rev / 55000) * 100);
                      return (
                        <div key={d.day} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                          <span className="text-[10px] font-extrabold text-[#111827] opacity-70 group-hover:opacity-100">
                            ৳{Math.round(d.rev / 1000)}k
                          </span>
                          <div
                            className="w-full rounded-t-sm bg-gradient-to-t from-[#051F13] to-emerald-600 group-hover:from-amber-500 group-hover:to-amber-400 transition-all"
                            style={{ height: `${pct}%` }}
                            title={`${d.day}: ৳${d.rev.toLocaleString()} (${d.crates} crates)`}
                          />
                          <span className="text-[10px] font-bold text-[#596F62] truncate">{d.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded p-5 border border-[#111827] shadow-none space-y-4">
                  <h2 className="font-extrabold text-sm sm:text-base text-[#111827]">Top Dhaka Demand Zones</h2>
                  <div className="space-y-3">
                    {zoneDemand.map((z) => {
                      const maxRev = zoneDemand[0]?.rev || 1;
                      return (
                        <div key={z.zone} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-[#0C1C13]">{z.zone}</span>
                            <span className="text-emerald-800">৳{z.rev.toLocaleString()}</span>
                          </div>
                          <div className="h-2 rounded bg-[#F3EFE6] overflow-hidden">
                            <div
                              className="h-full rounded mango-badge"
                              style={{ width: `${Math.max(12, Math.round((z.rev / maxRev) * 100))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {auditLogs.length > 0 && (
                    <div className="pt-3 border-t border-[#111827] space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#879C8F]">Staff Audit Trail</p>
                      {auditLogs.slice(0, 2).map((log) => (
                        <p key={log.id} className="text-[11px] text-[#596F62] truncate">
                          <strong className="text-[#111827]">{log.actor}:</strong> {log.action}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* ======================= 2. ORDERS, BULK DISPATCH & CLAIMS ======================= */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Sub-switch: Orders vs Damage Claims */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded bg-white border border-[#111827] shadow-none">
                  <button
                    type="button"
                    onClick={() => setOrdersSubView('orders')}
                    className={`px-4 py-1.5 rounded text-xs font-extrabold transition ${
                      ordersSubView === 'orders' ? 'bg-[#143F2B] text-amber-300' : 'text-[#596F62]'
                    }`}
                  >
                    Orders & Dispatch ({orders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrdersSubView('claims')}
                    className={`px-4 py-1.5 rounded text-xs font-extrabold transition flex items-center gap-1.5 ${
                      ordersSubView === 'claims' ? 'bg-[#143F2B] text-amber-300' : 'text-[#596F62]'
                    }`}
                  >
                    <span>Damage Claims</span>
                    {pendingClaimsCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500 text-[#111827] text-[10px]">
                        {pendingClaimsCount}
                      </span>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={exportCourierCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white border border-[#111827] hover:border-emerald-700 text-xs font-extrabold text-[#111827] shadow-none"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Export Courier CSV ({selectedOrderIds.length || filteredOrders.length})</span>
                </button>
              </div>

              {ordersSubView === 'orders' ? (
                <>
                  {/* Search + Filters */}
                  <div className="bg-white rounded p-4 border border-[#111827] shadow-none space-y-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#879C8F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search Order ID, Phone, Customer, or Dhaka Zone..."
                        className="w-full pl-10 pr-4 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold focus:outline-none focus:border-emerald-800"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setStageFilter('ALL')}
                          className={`px-3 py-1.5 rounded text-xs font-bold ${
                            stageFilter === 'ALL' ? 'bg-[#143F2B] text-amber-300' : 'bg-[#F3EFE6] text-[#2C4034]'
                          }`}
                        >
                          All ({orders.length})
                        </button>
                        {DELIVERY_STAGES.map((st) => (
                          <button
                            key={st.code}
                            type="button"
                            onClick={() => setStageFilter(String(st.code))}
                            className={`px-3 py-1.5 rounded text-xs font-bold ${
                              stageFilter === String(st.code) ? 'bg-[#143F2B] text-amber-300' : 'bg-[#F3EFE6] text-[#2C4034]'
                            }`}
                          >
                            {st.label_en} ({orders.filter((o) => o.delivery_stage === st.code).length})
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedOrderIds((prev) =>
                            prev.length === filteredOrders.length ? [] : filteredOrders.map((o) => o.id)
                          )
                        }
                        className="text-xs font-extrabold text-emerald-800 hover:underline"
                      >
                        {selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0
                          ? 'Clear Selection'
                          : 'Select All Visible'}
                      </button>
                    </div>
                  </div>

                  {/* Bulk Operations Toolbar */}
                  {selectedOrderIds.length > 0 && (
                    <div className="bg-[#143F2B] text-white rounded p-3.5 flex flex-wrap items-center justify-between gap-2.5 shadow-none">
                      <span className="text-xs font-extrabold text-amber-300 px-2">
                        {selectedOrderIds.length} order(s) selected
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleBulkStage(1)}
                          className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                        >
                          → Packed
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkStage(2)}
                          className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                        >
                          → In Transit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkStage(3)}
                          className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-bold"
                        >
                          → Delivered
                        </button>
                        <button
                          type="button"
                          onClick={handleBulkMarkPaid}
                          className="px-3 py-1.5 rounded bg-emerald-500 text-[#111827] text-[11px] font-extrabold"
                        >
                          Mark Paid
                        </button>
                        <button
                          type="button"
                          onClick={exportCourierCsv}
                          className="px-3 py-1.5 rounded mango-badge text-[#111827] text-[11px] font-extrabold"
                        >
                          Export CSV
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Order Cards */}
                  <div className="space-y-3.5">
                    {filteredOrders.map((o) => {
                      const isPaid = o.payment_status === 'paid';
                      const checked = selectedOrderIds.includes(o.id);
                      return (
                        <div
                          key={o.id}
                          className={`bg-white rounded p-4 sm:p-5 border shadow-none space-y-4 transition ${
                            checked ? 'border-emerald-700 ring-2 ring-emerald-700/15' : 'border-[#111827]'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedOrderIds((prev) =>
                                    prev.includes(o.id) ? prev.filter((id) => id !== o.id) : [...prev, o.id]
                                  )
                                }
                                className="mt-0.5 text-emerald-800"
                              >
                                {checked ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5 text-black/25" />}
                              </button>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => setDetailOrderId(o.id)}
                                    className="font-extrabold text-base text-[#111827] hover:underline"
                                  >
                                    {o.order_code}
                                  </button>
                                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F3EFE6] text-[#2C4034]">
                                    {o.tracking_code}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleTogglePayment(o)}
                                    className={`px-2.5 py-0.5 rounded text-[11px] font-extrabold ${
                                      isPaid ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                                    }`}
                                  >
                                    {isPaid ? `PAID (${o.payment_method})` : `${o.payment_method} PENDING`}
                                  </button>
                                  {o.payment_trx_id && (
                                    <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-pink-50 text-pink-900 border border-[#111827]">
                                      Trx: {o.payment_trx_id}
                                    </span>
                                  )}
                                  {o.risk_level === 'Medium' && (
                                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-orange-100 text-orange-900">
                                      ⚠ Verify COD
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm font-bold text-[#0C1C13] mt-1">
                                  {o.customer_name} • <span className="text-[#596F62] font-semibold">{o.customer_phone}</span>
                                </p>
                                <p className="text-xs text-[#596F62] mt-0.5">
                                  {getOrderItemsSummary(o)} — {o.delivery_address || o.dhaka_zone}
                                </p>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="block text-xl font-extrabold text-[#111827]">৳{o.total_bdt.toLocaleString()}</span>
                              <select
                                value={o.courier_partner}
                                onChange={(e) => handleChangeCourier(o.id, e.target.value)}
                                className="mt-1 px-2.5 py-1 rounded-sm bg-[#FAF8F3] border border-[#111827] text-xs font-bold text-[#2C4034]"
                              >
                                {COURIER_PARTNERS.map((c) => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* 1-Tap 4-Step Delivery Stepper */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {DELIVERY_STAGES.map((st) => {
                              const done = st.code <= o.delivery_stage;
                              const current = st.code === o.delivery_stage;
                              return (
                                <button
                                  key={st.code}
                                  type="button"
                                  onClick={() => handleSetStage(o, st.code)}
                                  className={`py-2 px-2.5 rounded text-[11px] font-extrabold border text-left flex items-center gap-1.5 transition ${
                                    current
                                      ? 'bg-[#143F2B] text-amber-300 border-[#111827] shadow-none'
                                      : done
                                      ? 'bg-emerald-50 text-emerald-900 border-[#111827]'
                                      : 'bg-[#FAF8F3] text-[#596F62] border-[#111827] hover:border-emerald-700'
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded bg-white/20 flex items-center justify-center text-[10px] shrink-0">
                                    {done ? '✓' : st.code + 1}
                                  </span>
                                  <span className="truncate">{st.label_en}</span>
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#111827]/25">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setDetailOrderId(o.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-xs font-extrabold text-emerald-950"
                              >
                                <Bell className="w-3.5 h-3.5" />
                                <span>Details & Alerts</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setInvoiceOrder(o)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold text-[#111827]"
                              >
                                <Receipt className="w-3.5 h-3.5 text-amber-700" />
                                <span>Invoice</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setLabelOrder(o)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold text-[#111827]"
                              >
                                <Printer className="w-3.5 h-3.5 text-emerald-800" />
                                <span>4×6 Label</span>
                              </button>
                            </div>
                            {currentStaff.id === 'owner' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmModal({
                                    title: `Delete ${o.order_code}?`,
                                    desc: `This permanently removes ${o.customer_name}'s order from records.`,
                                    confirmLabel: 'Delete Order',
                                    onConfirm: async () => {
                                      await api.deleteOrder(o.id);
                                      await loadAll();
                                      notify(`Deleted ${o.order_code}`);
                                    },
                                  })
                                }
                                className="p-2 rounded text-red-500 hover:bg-red-50 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Damage Replacement Claims Queue */
                <div className="space-y-3">
                  {claims.length === 0 ? (
                    <div className="bg-white rounded p-10 text-center text-sm text-[#596F62] border border-[#111827]">
                      No damage claims submitted yet. Customers can report issues directly from <code>/track</code>.
                    </div>
                  ) : (
                    claims.map((cl) => (
                      <div key={cl.id} className="bg-white rounded p-5 border border-[#111827] shadow-none flex flex-col sm:flex-row gap-4 justify-between">
                        <div className="flex gap-4">
                          <img src={cl.photo_preview} alt="Claim proof" className="w-20 h-20 rounded object-cover border border-[#111827] shrink-0" />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-sm text-[#111827]">{cl.order_code}</span>
                              <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase">
                                {cl.status.replace('_', ' ')}
                              </span>
                            </div>
                            <p className="text-sm font-bold">{cl.customer_name} ({cl.customer_phone})</p>
                            <p className="text-xs font-semibold text-red-700">{cl.issue_type} • {cl.affected_kg} kg affected</p>
                            <p className="text-xs text-[#596F62]">{cl.notes}</p>
                          </div>
                        </div>
                        <div className="flex sm:flex-col gap-2 justify-end shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.updateClaim(cl.id, { status: 'approved_refund' });
                              await loadAll();
                              notify(`Approved bKash cashback for ${cl.order_code}`);
                            }}
                            className="px-3.5 py-2 rounded bg-emerald-700 text-white text-xs font-extrabold"
                          >
                            Approve Refund
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.updateClaim(cl.id, { status: 'replacement_sent' });
                              await loadAll();
                              notify(`Queued replacement crate for ${cl.order_code}`);
                            }}
                            className="px-3.5 py-2 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold"
                          >
                            Send Replacement
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================= 3. CUSTOMERS 360 DIRECTORY ======================= */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {customers360.map((c) => (
                  <div key={c.phone} className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-base text-[#111827]">{c.name}</p>
                        <p className="text-xs font-semibold text-[#596F62]">{c.phone} • {c.zone}</p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${
                          c.ordersCount > 1
                            ? 'bg-amber-100 text-amber-900'
                            : c.risk === 'Medium'
                            ? 'bg-orange-100 text-orange-900'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {c.ordersCount > 1 ? 'VIP Repeat' : `COD Risk: ${c.risk}`}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#111827]/25 text-center">
                      <div className="p-2 rounded bg-[#FAF8F3]">
                        <span className="block text-[10px] font-bold text-[#596F62]">LTV</span>
                        <span className="text-xs font-extrabold text-[#111827]">৳{c.ltv.toLocaleString()}</span>
                      </div>
                      <div className="p-2 rounded bg-[#FAF8F3]">
                        <span className="block text-[10px] font-bold text-[#596F62]">Orders</span>
                        <span className="text-xs font-extrabold text-[#111827]">{c.ordersCount}</span>
                      </div>
                      <div className="p-2 rounded bg-[#FAF8F3]">
                        <span className="block text-[10px] font-bold text-[#596F62]">Volume</span>
                        <span className="text-xs font-extrabold text-[#111827]">{c.totalKg} kg</span>
                      </div>
                    </div>
                    <a
                      href={`https://wa.me/88${String(c.phone).replace(/[^0-9]/g, '').replace(/^88/, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Message on WhatsApp</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ======================= 4. INBOX & CRM ======================= */}
          {activeTab === 'inbox' && (
            <div className="space-y-4">
              <div className="inline-flex p-1 rounded bg-white border border-[#111827] shadow-none">
                <button
                  type="button"
                  onClick={() => setInboxMode('chat')}
                  className={`px-4 py-2 rounded text-xs sm:text-sm font-extrabold transition ${
                    inboxMode === 'chat' ? 'bg-[#143F2B] text-amber-300' : 'text-[#596F62]'
                  }`}
                >
                  Unified Inbox (WA & Messenger)
                </button>
                <button
                  type="button"
                  onClick={() => setInboxMode('leads')}
                  className={`px-4 py-2 rounded text-xs sm:text-sm font-extrabold transition ${
                    inboxMode === 'leads' ? 'bg-[#143F2B] text-amber-300' : 'text-[#596F62]'
                  }`}
                >
                  Harvest Leads & Broadcast ({leads.length})
                </button>
              </div>

              {inboxMode === 'chat' ? (
                <div className="bg-white rounded border border-[#111827] shadow-none overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
                  <div className={`md:col-span-4 border-r border-[#111827] flex flex-col ${mobileChatOpen ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b border-[#111827] font-extrabold text-sm text-[#111827]">
                      Conversations ({threads.length})
                    </div>
                    <div className="divide-y divide-black/6 overflow-y-auto flex-1 thin-scroll">
                      {threads.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setActiveThreadId(t.id);
                            setMobileChatOpen(true);
                          }}
                          className={`w-full text-left p-4 transition flex items-start justify-between gap-2 ${
                            t.id === activeThread?.id ? 'bg-amber-50/80' : 'hover:bg-[#FAF8F3]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                  t.channel === 'whatsapp' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {t.channel === 'whatsapp' ? 'WA' : 'FB'}
                              </span>
                              <span className="font-extrabold text-sm text-[#0C1C13] truncate">{t.customer_name}</span>
                            </div>
                            <p className="text-xs text-[#596F62] truncate mt-1">{t.messages[t.messages.length - 1]?.body}</p>
                          </div>
                          {t.unread_count > 0 && (
                            <span className="w-5 h-5 rounded bg-amber-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {t.unread_count}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeThread && (
                    <div className={`md:col-span-8 flex flex-col ${mobileChatOpen ? 'flex' : 'hidden md:flex'}`}>
                      <div className="p-4 border-b border-[#111827] flex items-center justify-between gap-2 bg-[#FAF8F3]">
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => setMobileChatOpen(false)} className="md:hidden p-1.5 rounded-sm bg-white border border-[#111827]">
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <div>
                            <p className="font-extrabold text-sm text-[#111827]">{activeThread.customer_name}</p>
                            <p className="text-[11px] font-semibold text-[#596F62]">{activeThread.customer_phone} • {activeThread.dhaka_zone}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowOrderBuilder((v) => !v)}
                          className="px-3.5 py-2 rounded mango-badge text-[#111827] text-xs font-extrabold shadow-none"
                        >
                          {showOrderBuilder ? 'Hide Builder' : '+ Create Order'}
                        </button>
                      </div>

                      {showOrderBuilder && (
                        <div className="p-4 bg-emerald-50/70 border-b border-[#111827] grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={activeThread.draft_variety_id}
                            onChange={async (e) => {
                              await api.updateInboxThread(activeThread.id, { draft_variety_id: e.target.value });
                              await loadAll();
                            }}
                            className="px-3 py-2 rounded bg-white border border-[#111827] text-xs font-bold"
                          >
                            {varieties.map((v) => (
                              <option key={v.id} value={v.id}>{v.name_en}</option>
                            ))}
                          </select>
                          <select
                            value={activeThread.draft_weight_kg || 20}
                            onChange={async (e) => {
                              await api.updateInboxThread(activeThread.id, { draft_weight_kg: Number(e.target.value) });
                              await loadAll();
                            }}
                            className="px-3 py-2 rounded bg-white border border-[#111827] text-xs font-bold"
                          >
                            <option value={10}>10 KG Crate</option>
                            <option value={20}>20 KG Crate</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleCreateOrderFromChat(activeThread)}
                            className="px-4 py-2 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold"
                          >
                            Confirm Order (৳{draftTotal.toLocaleString()})
                          </button>
                        </div>
                      )}

                      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[340px] thin-scroll">
                        {activeThread.messages.map((m) => (
                          <div key={m.id} className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[82%] px-4 py-2.5 rounded text-xs sm:text-sm ${
                                m.sender === 'admin' ? 'bg-[#143F2B] text-white rounded-br-sm' : 'bg-[#F3EFE6] text-[#0C1C13] rounded-bl-sm'
                              }`}
                            >
                              <p>{m.body}</p>
                              <span className="block text-[10px] opacity-60 mt-1 text-right">{m.sent_at}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="p-3.5 border-t border-[#111827] space-y-2.5 bg-[#FAF8F3]">
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_REPLIES.map((qr) => (
                            <button
                              key={qr}
                              type="button"
                              onClick={() => handleSendReply(qr)}
                              className="px-2.5 py-1 rounded bg-white border border-[#111827] hover:border-emerald-700 text-[11px] font-bold text-[#2C4034]"
                            >
                              {qr}
                            </button>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendReply();
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder={`Reply on ${activeThread.channel.toUpperCase()}...`}
                            className="flex-1 px-4 py-2.5 rounded bg-white border border-[#111827] text-sm focus:outline-none focus:border-emerald-800"
                          />
                          <button type="submit" className="w-10 h-10 rounded bg-[#143F2B] text-amber-300 flex items-center justify-center shrink-0">
                            <Send className="w-4 h-4" />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-extrabold text-sm text-[#111827]">Omnichannel Harvest Broadcast</h3>
                      <div className="flex gap-1.5">
                        {['WhatsApp', 'SMS', 'Email'].map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => setBroadcastChannel(ch)}
                            className={`px-3 py-1 rounded text-xs font-bold ${
                              broadcastChannel === ch ? 'bg-[#143F2B] text-amber-300' : 'bg-[#F3EFE6] text-[#2C4034]'
                            }`}
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={broadcastMsg}
                      onChange={(e) => setBroadcastMsg(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-xs sm:text-sm"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => notify(`Sent ${broadcastChannel} broadcast to ${leads.length} Dhaka leads!`)}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded mango-badge text-[#111827] text-xs font-extrabold shadow"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send {broadcastChannel} to {leads.length} Leads</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {leads.map((l) => (
                      <div key={l.id} className="bg-white rounded p-4 border border-[#111827] shadow-none flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm text-[#0C1C13] truncate">{l.customer_name}</p>
                          <p className="text-xs text-[#596F62]">{l.phone} • {l.preferred_variety}</p>
                        </div>
                        <select
                          value={l.status}
                          onChange={async (e) => {
                            await api.updateLead(l.id, { status: e.target.value });
                            await loadAll();
                            notify(`Lead status → ${e.target.value}`);
                          }}
                          className="px-3 py-1.5 rounded bg-amber-50 border border-[#111827] text-xs font-extrabold text-amber-900"
                        >
                          <option value="Hot Lead">Hot Lead</option>
                          <option value="Warm">Warm</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Converted">Converted</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================= 5. STORE, CATALOG & COUPON MANAGER ======================= */}
          {activeTab === 'store' && (
            <div className="space-y-5">
              <div className="bg-[#143F2B] text-white rounded p-4 flex flex-wrap items-center justify-between gap-3 shadow-none">
                <div>
                  <p className="font-extrabold text-sm">Live Storefront Control</p>
                  <p className="text-xs text-emerald-200/75">Changes publish live to `/` and sync with coupons & bKash checkout.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddVariety(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white/10 hover:bg-white/15 text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Variety</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveStore}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded mango-badge text-[#111827] text-xs font-extrabold shadow"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save & Publish</span>
                  </button>
                </div>
              </div>

              {/* Varieties Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {varieties.map((v, idx) => (
                  <div key={v.id} className="bg-white rounded p-4 border border-[#111827] shadow-none space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={v.image_url} alt={v.name_en} className="w-11 h-11 rounded object-cover shrink-0" />
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm text-[#0C1C13] truncate">{v.name_bn}</p>
                          <p className="text-[11px] font-semibold text-[#596F62] truncate">{v.name_en}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setVarieties((prev) => prev.map((it, i) => (i === idx ? { ...it, in_stock: !it.in_stock } : it)))
                        }
                        className={`px-2.5 py-1 rounded text-[10px] font-extrabold ${
                          v.in_stock ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {v.in_stock ? 'IN STOCK' : 'PAUSED'}
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-[#596F62] mb-1">10kg (৳)</label>
                        <input
                          type="number"
                          value={v.price_10kg}
                          onChange={(e) =>
                            setVarieties((prev) => prev.map((it, i) => (i === idx ? { ...it, price_10kg: Number(e.target.value) } : it)))
                          }
                          className="w-full px-2.5 py-1.5 rounded-sm bg-[#FAF8F3] border border-[#111827] text-xs font-extrabold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#596F62] mb-1">20kg (৳)</label>
                        <input
                          type="number"
                          value={v.price_20kg}
                          onChange={(e) =>
                            setVarieties((prev) => prev.map((it, i) => (i === idx ? { ...it, price_20kg: Number(e.target.value) } : it)))
                          }
                          className="w-full px-2.5 py-1.5 rounded-sm bg-[#FAF8F3] border border-[#111827] text-xs font-extrabold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#596F62] mb-1">Crates</label>
                        <input
                          type="number"
                          value={v.stock_crates}
                          onChange={(e) =>
                            setVarieties((prev) => prev.map((it, i) => (i === idx ? { ...it, stock_crates: Number(e.target.value) } : it)))
                          }
                          className="w-full px-2.5 py-1.5 rounded-sm bg-[#FAF8F3] border border-[#111827] text-xs font-extrabold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Manager + Payment/Delivery Settings */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-4">
                  <h3 className="font-extrabold text-sm text-[#111827] flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-amber-600" />
                    <span>Promo & Coupon Codes (Live in Checkout)</span>
                  </h3>

                  <form onSubmit={handleCreateCoupon} className="grid grid-cols-4 gap-2">
                    <input
                      required
                      placeholder="CODE"
                      value={newCoupon.code}
                      onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                      className="col-span-2 px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-extrabold uppercase"
                    />
                    <input
                      type="number"
                      required
                      placeholder="৳ Off"
                      value={newCoupon.value}
                      onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })}
                      className="px-2.5 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold"
                    />
                    <button type="submit" className="px-3 py-2 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold">
                      + Add
                    </button>
                  </form>

                  <div className="space-y-2">
                    {coupons.map((c) => (
                      <div key={c.id} className="p-3 rounded bg-[#FAF8F3] border border-[#111827]/25 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-mono font-extrabold text-[#111827]">{c.code}</span>
                          <span className="text-[#596F62] ml-2">
                            {c.type === 'percent' ? `${c.value}% off` : c.type === 'free_shipping' ? 'Free Shipping' : `৳${c.value} off`} • Used {c.uses_count}×
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await api.toggleCoupon(c.id);
                              await loadAll();
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              c.is_active ? 'bg-emerald-100 text-emerald-900' : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {c.is_active ? 'ON' : 'OFF'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await api.deleteCoupon(c.id);
                              await loadAll();
                            }}
                            className="text-red-500 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-3">
                  <h3 className="font-extrabold text-sm text-[#111827]">Merchant Numbers & Free Delivery</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#596F62] mb-1">bKash Merchant</label>
                      <input
                        type="text"
                        value={settings.bkash_merchant_number || '01711-009988'}
                        onChange={(e) => setSettings({ ...settings, bkash_merchant_number: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#596F62] mb-1">Nagad Merchant</label>
                      <input
                        type="text"
                        value={settings.nagad_merchant_number || '01819-009988'}
                        onChange={(e) => setSettings({ ...settings, nagad_merchant_number: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#596F62] mb-1">Inside Dhaka Fee (৳)</label>
                      <input
                        type="number"
                        value={settings.dhaka_delivery_fee_inside}
                        onChange={(e) => setSettings({ ...settings, dhaka_delivery_fee_inside: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#596F62] mb-1">Free Delivery Min (৳)</label>
                      <input
                        type="number"
                        value={settings.free_delivery_threshold_bdt || 3000}
                        onChange={(e) => setSettings({ ...settings, free_delivery_threshold_bdt: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-bold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================= 6. GROWTH, ADS & PAGE SYNC ======================= */}
          {activeTab === 'growth' && (
            <div className="space-y-5">
              <div className="bg-[#143F2B] text-white rounded p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-none">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-400/20 text-amber-300 text-[11px] font-extrabold">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Meta Pixel ({settings.meta_pixel_id}) + CAPI Active</span>
                  </span>
                  <h2 className="text-xl font-extrabold">Facebook Page & Commerce Catalog Sync</h2>
                  <p className="text-xs text-emerald-100/75">
                    {varieties.length} varieties synced to <code className="text-amber-300">/api/meta-catalog.xml</code> • Auto-updates FB Shop & Dynamic Ads.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await api.syncMetaCatalog();
                    await loadAll();
                    notify(`Synced ${res.count} mango varieties to Facebook Shop & Catalog!`);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded mango-badge text-[#111827] text-xs font-extrabold shadow-none shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Sync FB Page Catalog</span>
                </button>
              </div>

              <div className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-3">
                <h3 className="font-extrabold text-sm text-[#111827]">Messaging & Page Automation Rules</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: 'sms_order', icon: Smartphone, title: 'BD SMS Alerts', desc: 'Auto SMS on Order Confirmed, Packed & Out for Delivery.' },
                    { key: 'wa_tracking', icon: MessageCircle, title: 'WhatsApp Cloud API', desc: 'Interactive receipt + live /track link on WhatsApp.' },
                    { key: 'email_invoice', icon: Mail, title: 'Email PDF Invoices', desc: 'Branded PDF invoice for corporate & expat orders.' },
                    { key: 'fb_comment_dm', icon: MessageSquare, title: 'FB Page Comment-to-DM Bot', desc: 'Auto-DM price & 1-tap checkout on post comments.' },
                  ].map((rule) => {
                    const Icon = rule.icon;
                    const on = automations[rule.key];
                    return (
                      <button
                        key={rule.key}
                        type="button"
                        onClick={() => {
                          setAutomations((prev) => ({ ...prev, [rule.key]: !prev[rule.key] }));
                          notify(`${rule.title} ${!on ? 'enabled' : 'paused'}.`);
                        }}
                        className={`text-left p-4 rounded border transition flex items-start justify-between gap-3 ${
                          on ? 'bg-emerald-50/60 border-[#111827]' : 'bg-[#FAF8F3] border-[#111827] opacity-75'
                        }`}
                      >
                        <div className="flex gap-3">
                          <span className="w-9 h-9 rounded bg-white border border-[#111827] flex items-center justify-center text-emerald-900 shrink-0">
                            <Icon className="w-4 h-4" />
                          </span>
                          <div>
                            <p className="font-extrabold text-xs sm:text-sm text-[#0C1C13]">{rule.title}</p>
                            <p className="text-[11px] text-[#596F62] mt-0.5">{rule.desc}</p>
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold shrink-0 ${on ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {on ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded p-5 border border-[#111827] shadow-none space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-[#111827]">Meta Ad Campaigns</h3>
                  <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded">
                    Avg Cost / Crate: ৳{costPerCrate}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {campaigns.map((c) => (
                    <div key={c.id} className="p-4 rounded bg-[#FAF8F3] border border-[#111827]/25 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-extrabold text-sm text-[#0C1C13]">{c.name}</p>
                        <p className="text-xs text-[#596F62]">
                          Spend: ৳{c.spend_bdt.toLocaleString()} • Leads: {c.leads_count} • Orders: {c.orders_count}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.toggleCampaign(c.id);
                          await loadAll();
                          notify(`Toggled campaign "${c.name}"`);
                        }}
                        className={`px-3.5 py-1.5 rounded text-xs font-extrabold ${c.is_active ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-600'}`}
                      >
                        {c.is_active ? 'Active' : 'Paused'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#123B28] backdrop-blur-xl border-t border-[#111827] px-1.5 py-2 flex justify-around no-print">
        {allowedTabs.slice(0, 5).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex flex-col items-center justify-center px-2 py-1 rounded text-[10px] font-bold transition ${
                active ? 'text-amber-300 bg-white/10' : 'text-emerald-100/65'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-[58px]">{t.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Order Detail & Notification Timeline Slide-Over Drawer */}
      {detailOrder && (
        <div
          className="fixed inset-0 z-[280] bg-black/60 backdrop-blur-sm flex justify-end no-print"
          onClick={() => setDetailOrderId(null)}
        >
          <aside className="w-full max-w-md bg-white h-full shadow-none flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-[#111827] flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-[#111827]">{detailOrder.order_code}</h3>
                <p className="text-xs font-mono text-[#596F62]">{detailOrder.tracking_code} • {detailOrder.courier_partner}</p>
              </div>
              <button type="button" onClick={() => setDetailOrderId(null)} className="p-2 rounded bg-[#F3EFE6]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-5 thin-scroll">
              <div className="p-4 rounded bg-[#FAF8F3] border border-[#111827] text-xs space-y-1.5">
                <p className="font-extrabold text-sm text-[#111827]">{detailOrder.customer_name}</p>
                <p className="text-[#596F62]">{detailOrder.customer_phone} {detailOrder.customer_email ? `• ${detailOrder.customer_email}` : ''}</p>
                <p className="text-[#596F62]">{detailOrder.delivery_address}</p>
                {detailOrder.notes && (
                  <p className="pt-1.5 text-amber-900 font-bold">Gift / Note: “{detailOrder.notes}”</p>
                )}
                {detailOrder.payment_trx_id && (
                  <p className="font-mono font-extrabold text-pink-900">TrxID: {detailOrder.payment_trx_id}</p>
                )}
              </div>

              {/* Notification Audit Log for this Order */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-[#596F62]">SMS / WA / Email Timeline</h4>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.sendManualNotification({
                        order_code: detailOrder.order_code,
                        customer_name: detailOrder.customer_name,
                        customer_phone: detailOrder.customer_phone,
                        channel: 'WhatsApp',
                        event: 'Tracking Reminder',
                        message: `Reminder: Track your Barendra Aam crate (${detailOrder.order_code}) live at /track?code=${detailOrder.tracking_code}`,
                      });
                      await loadAll();
                      notify(`Resent WhatsApp tracking link to ${detailOrder.customer_name}`);
                    }}
                    className="text-xs font-extrabold text-emerald-800 hover:underline"
                  >
                    + Resend WhatsApp
                  </button>
                </div>

                {notifications.filter((n) => n.order_code === detailOrder.order_code).length === 0 ? (
                  <p className="text-xs text-[#879C8F]">No notifications logged yet for this order.</p>
                ) : (
                  notifications
                    .filter((n) => n.order_code === detailOrder.order_code)
                    .map((n) => (
                      <div key={n.id} className="p-3 rounded bg-[#FAF8F3] border border-[#111827] text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="font-extrabold text-emerald-900">{n.channel} • {n.event}</span>
                          <span className="text-[10px] font-bold text-emerald-700">{n.status}</span>
                        </div>
                        <p className="text-[#596F62]">{n.message}</p>
                      </div>
                    ))
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Manual Phone / Corporate Order Modal */}
      {showNewOrderModal && (
        <div
          className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setShowNewOrderModal(false)}
        >
          <form
            onSubmit={handleCreateManualOrder}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded max-w-md w-full p-6 space-y-3.5 shadow-none max-h-[90vh] overflow-y-auto thin-scroll"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#111827]">
              <h3 className="font-extrabold text-base text-[#111827]">Create Phone / Corporate Order</h3>
              <button type="button" onClick={() => setShowNewOrderModal(false)} className="p-1.5 rounded bg-[#F3EFE6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                placeholder="Customer Name *"
                value={manualOrder.customer_name}
                onChange={(e) => setManualOrder({ ...manualOrder, customer_name: e.target.value })}
                className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-semibold"
              />
              <input
                required
                placeholder="BD Phone (017...) *"
                value={manualOrder.customer_phone}
                onChange={(e) => setManualOrder({ ...manualOrder, customer_phone: e.target.value })}
                className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-semibold"
              />
            </div>
            <select
              value={manualOrder.dhaka_zone}
              onChange={(e) => setManualOrder({ ...manualOrder, dhaka_zone: e.target.value })}
              className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-semibold"
            >
              {INITIAL_DHAKA_ZONES.map((z) => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
            <input
              required
              placeholder="Full Dhaka Address *"
              value={manualOrder.delivery_address}
              onChange={(e) => setManualOrder({ ...manualOrder, delivery_address: e.target.value })}
              className="w-full px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-semibold"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={manualOrder.variety_id}
                onChange={(e) => setManualOrder({ ...manualOrder, variety_id: e.target.value })}
                className="px-2.5 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold"
              >
                {varieties.map((v) => (
                  <option key={v.id} value={v.id}>{v.name_en}</option>
                ))}
              </select>
              <select
                value={manualOrder.weight_kg}
                onChange={(e) => setManualOrder({ ...manualOrder, weight_kg: Number(e.target.value) })}
                className="px-2.5 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold"
              >
                <option value={10}>10 KG</option>
                <option value={20}>20 KG</option>
              </select>
              <input
                type="number"
                min={1}
                value={manualOrder.quantity}
                onChange={(e) => setManualOrder({ ...manualOrder, quantity: Number(e.target.value) })}
                className="px-2.5 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={manualOrder.payment_method}
                onChange={(e) => setManualOrder({ ...manualOrder, payment_method: e.target.value })}
                className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold"
              >
                <option value="COD">COD</option>
                <option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option>
              </select>
              <input
                placeholder="TrxID (if paid)"
                value={manualOrder.payment_trx_id}
                onChange={(e) => setManualOrder({ ...manualOrder, payment_trx_id: e.target.value })}
                className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-mono"
              />
            </div>
            <button type="submit" className="w-full py-3 rounded mango-badge text-[#111827] text-sm font-extrabold">
              Create & Notify Customer
            </button>
          </form>
        </div>
      )}

      {/* In-App Confirmation Modal (Replaces native window.confirm) */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-[350] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setConfirmModal(null)}
        >
          <div className="bg-white rounded max-w-sm w-full p-6 space-y-4 shadow-none" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-extrabold text-base text-[#111827]">{confirmModal.title}</h3>
            <p className="text-xs sm:text-sm text-[#596F62]">{confirmModal.desc}</p>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded bg-[#F3EFE6] text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmModal.onConfirm;
                  setConfirmModal(null);
                  await fn();
                }}
                className="px-4 py-2 rounded bg-red-600 text-white text-xs font-extrabold"
              >
                {confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setInvoiceOrder(null)}>
          <div className="bg-white rounded max-w-md w-full p-6 space-y-4 shadow-none" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#111827] pb-3">
              <div>
                <p className="font-extrabold text-base text-[#111827]">{settings.brand_name_en} INVOICE</p>
                <p className="text-xs font-mono text-[#596F62]">{invoiceOrder.order_code} • {invoiceOrder.tracking_code}</p>
              </div>
              <button type="button" onClick={() => setInvoiceOrder(null)} className="no-print p-1.5 rounded bg-[#F3EFE6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-sm">{invoiceOrder.customer_name}</p>
              <p className="text-[#596F62]">{invoiceOrder.customer_phone}</p>
              <p className="text-[#596F62]">{invoiceOrder.delivery_address}</p>
            </div>
            <div className="bg-[#FAF8F3] rounded p-3.5 text-xs space-y-1.5 border border-[#111827]">
              <div className="flex justify-between">
                <span>{getOrderItemsSummary(invoiceOrder)}</span>
                <span className="font-bold">৳{invoiceOrder.subtotal_bdt.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#596F62]">
                <span>Dhaka Delivery</span>
                <span>৳{invoiceOrder.delivery_fee_bdt}</span>
              </div>
              {invoiceOrder.discount_bdt > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Promo ({invoiceOrder.coupon_code})</span>
                  <span>−৳{invoiceOrder.discount_bdt}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-dashed border-black/15 font-extrabold text-sm text-[#111827]">
                <span>Total ({invoiceOrder.payment_status.toUpperCase()})</span>
                <span>৳{invoiceOrder.total_bdt.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-2 no-print">
              <button type="button" onClick={() => window.print()} className="flex-1 py-2.5 rounded bg-[#143F2B] text-white text-xs font-extrabold">
                Print Invoice
              </button>
              <a
                href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(`Invoice ${invoiceOrder.order_code}: Total ৳${invoiceOrder.total_bdt}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded bg-[#25D366] text-white text-xs font-extrabold text-center"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 4x6 Thermal Label Modal */}
      {labelOrder && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setLabelOrder(null)}>
          <div className="bg-white rounded max-w-sm w-full p-5 border-2 border-dashed border-[#111827] space-y-3 shadow-none" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b-2 border-[#111827] pb-2">
              <span className="font-extrabold text-sm uppercase">{settings.brand_name_en} CRATE</span>
              <span className="font-mono font-extrabold text-xs">{labelOrder.courier_partner}</span>
            </div>
            <div className="text-center py-2 bg-[#FAF8F3] rounded">
              <p className="font-mono text-xl font-extrabold tracking-widest">{labelOrder.tracking_code}</p>
              <p className="text-[11px] font-bold text-[#596F62]">{labelOrder.order_code} • {labelOrder.total_kg} KG PERISHABLE FRUIT</p>
            </div>
            <div className="text-xs space-y-1">
              <p className="font-extrabold text-sm">TO: {labelOrder.customer_name}</p>
              <p className="font-bold">{labelOrder.customer_phone}</p>
              <p>{labelOrder.delivery_address}</p>
              <p className="font-extrabold text-amber-800 pt-1">
                COLLECT: {labelOrder.payment_status === 'paid' ? '৳0 (PAID)' : `৳${labelOrder.total_bdt} COD`}
              </p>
            </div>
            <div className="flex gap-2 pt-2 no-print">
              <button type="button" onClick={() => window.print()} className="flex-1 py-2.5 rounded bg-[#143F2B] text-amber-300 text-xs font-extrabold">
                Print 4×6 Sticker
              </button>
              <button type="button" onClick={() => setLabelOrder(null)} className="px-4 py-2.5 rounded bg-[#F3EFE6] text-xs font-bold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Variety Modal */}
      {showAddVariety && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 no-print" onClick={() => setShowAddVariety(false)}>
          <form onSubmit={handleCreateVariety} onClick={(e) => e.stopPropagation()} className="bg-white rounded max-w-md w-full p-6 space-y-3 shadow-none">
            <div className="flex items-center justify-between pb-2 border-b border-[#111827]">
              <h3 className="font-extrabold text-base text-[#111827]">Add Mango Variety</h3>
              <button type="button" onClick={() => setShowAddVariety(false)} className="p-1.5 rounded bg-[#F3EFE6]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input required placeholder="Bangla Name (e.g. হাঁড়িভাঙ্গা)" value={newVariety.name_bn} onChange={(e) => setNewVariety({ ...newVariety, name_bn: e.target.value })} className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold" />
            <input required placeholder="English Name (e.g. Haribhanga)" value={newVariety.name_en} onChange={(e) => setNewVariety({ ...newVariety, name_en: e.target.value })} className="w-full px-3.5 py-2.5 rounded bg-[#FAF8F3] border border-[#111827] text-sm font-semibold" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" required placeholder="10kg ৳" value={newVariety.price_10kg} onChange={(e) => setNewVariety({ ...newVariety, price_10kg: Number(e.target.value) })} className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold" />
              <input type="number" required placeholder="20kg ৳" value={newVariety.price_20kg} onChange={(e) => setNewVariety({ ...newVariety, price_20kg: Number(e.target.value) })} className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold" />
              <input type="number" required placeholder="Stock" value={newVariety.stock_crates} onChange={(e) => setNewVariety({ ...newVariety, stock_crates: Number(e.target.value) })} className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#111827] text-xs font-bold" />
            </div>
            <button type="submit" className="w-full py-3 rounded mango-badge text-[#111827] text-sm font-extrabold">
              Add to Live Storefront
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
