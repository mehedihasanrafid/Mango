import React, { useState } from 'react';
import { Sprout, Lock, ArrowRight } from 'lucide-react';

export default function Login({ apiBase, onLoginSuccess }) {
  const [password, setPassword] = useState('padma2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onLoginSuccess(data.token);
      } else {
        setError(data.error || 'Incorrect password');
      }
    } catch {
      setError('Cannot reach Express server at http://localhost:4000');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#FDFBF7]">
      <div className="max-w-md w-full bg-white rounded-3xl border border-amber-200 shadow-xl p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl orchard-gradient flex items-center justify-center text-amber-300 shadow-sm">
            <Sprout className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-[#1B4332]">Padma Orchard Admin</h1>
            <p className="text-xs font-semibold text-amber-700">পদ্মা অরচার্ড • রাজশাহী → ঢাকা কন্ট্রোল প্যানেল</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">
          Manage 10 kg & 20 kg crate prices, stock availability, Dhaka delivery orders, WhatsApp leads, and bilingual
          banners without editing code.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#1B4332] mb-1.5">Admin Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-amber-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <p className="text-[11px] text-gray-500 mt-1">
              Default local password: <code className="bg-amber-50 px-1.5 py-0.5 rounded font-bold">padma2026</code>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl mango-badge text-white font-bold text-sm shadow-md hover:opacity-95 transition-opacity"
          >
            <span>{loading ? 'Signing in...' : 'Open Admin Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
