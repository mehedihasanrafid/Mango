import React, { useState, useEffect, useCallback } from 'react';
import {
  Sprout,
  Tag,
  ShoppingBag,
  BellRing,
  Settings as SettingsIcon,
  ExternalLink,
  LogOut,
} from 'lucide-react';
import Login from './pages/Login.jsx';
import VarietiesPricing from './pages/VarietiesPricing.jsx';
import Orders from './pages/Orders.jsx';
import Leads from './pages/Leads.jsx';
import Settings from './pages/Settings.jsx';

const API_BASE = 'http://localhost:4000/api';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('padma_admin_token') || '');
  const [activeTab, setActiveTab] = useState('varieties');
  const [storefrontData, setStorefrontData] = useState({ config: {}, varieties: [] });
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(window.__adminToast);
    window.__adminToast = setTimeout(() => setToast(''), 3000);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [sfRes, ordRes, leadRes] = await Promise.all([
        fetch(`${API_BASE}/storefront`),
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/leads`),
      ]);
      if (sfRes.ok) setStorefrontData(await sfRes.json());
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (leadRes.ok) {
        const d = await leadRes.json();
        setLeads(d.leads || []);
      }
    } catch {
      showToast('Failed to load from Express API on port 4000');
    }
  }, []);

  useEffect(() => {
    if (token) fetchAll();
  }, [token, fetchAll]);

  if (!token) {
    return (
      <Login
        apiBase={API_BASE}
        onLoginSuccess={(tok) => {
          localStorage.setItem('padma_admin_token', tok);
          setToken(tok);
        }}
      />
    );
  }

  const navItems = [
    { id: 'varieties', label: 'Varieties & Pricing', icon: Tag, badge: storefrontData.varieties?.length || 0 },
    { id: 'orders', label: 'Dhaka Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'leads', label: 'Harvest Alerts', icon: BellRing, badge: leads.length },
    { id: 'settings', label: 'Settings & Copy', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 orchard-gradient text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-amber-400 text-[#1B4332] flex items-center justify-center font-bold shadow-sm">
              <Sprout className="w-5 h-5" />
            </span>
            <div>
              <span className="font-extrabold tracking-tight block leading-none">
                Padma Orchard Admin
              </span>
              <span className="text-[11px] text-amber-300 font-medium">
                পদ্মা অরচার্ড • রাজশাহী → ঢাকা ড্যাশবোর্ড
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="http://localhost:4321"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-amber-200 transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('padma_admin_token');
                setToken('');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Sub-navigation Tabs */}
      <div className="bg-white border-b border-amber-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap gap-2 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#1B4332] text-white shadow-sm'
                    : 'bg-amber-50/70 text-[#1B4332] hover:bg-amber-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      active ? 'bg-amber-400 text-[#1B4332]' : 'bg-amber-200/80 text-[#1B4332]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'varieties' && (
          <VarietiesPricing
            apiBase={API_BASE}
            varieties={storefrontData.varieties || []}
            onRefresh={fetchAll}
            showToast={showToast}
          />
        )}
        {activeTab === 'orders' && (
          <Orders apiBase={API_BASE} orders={orders} onRefresh={fetchAll} showToast={showToast} />
        )}
        {activeTab === 'leads' && (
          <Leads apiBase={API_BASE} leads={leads} onRefresh={fetchAll} showToast={showToast} />
        )}
        {activeTab === 'settings' && (
          <Settings
            apiBase={API_BASE}
            config={storefrontData.config}
            onRefresh={fetchAll}
            showToast={showToast}
          />
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#1B4332] text-white text-xs font-bold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
