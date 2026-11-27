import React, { useState, useEffect } from 'react';
import { Save, Phone, Type, Lock } from 'lucide-react';

export default function Settings({ apiBase, config, onRefresh, showToast }) {
  const [form, setForm] = useState({
    brandName: '',
    brandNameEn: '',
    routeTag: '',
    routeTagEn: '',
    whatsappNumber: '',
    bannerAnnouncementBn: '',
    bannerAnnouncementEn: '',
    heroTitleBn: '',
    heroTitleEn: '',
    heroSubtitleBn: '',
    heroSubtitleEn: '',
    adminPassword: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config) {
      setForm((prev) => ({ ...prev, ...config }));
    }
  }, [config]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.adminPassword) delete payload.adminPassword;
      const res = await fetch(`${apiBase}/admin/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showToast('Store settings & bilingual copy saved!');
        onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#1B4332]">Storefront Settings & Bilingual Copy</h2>
        <p className="text-sm text-gray-600">
          Update the client WhatsApp ordering number, top trust banner, and Bangla/English headlines.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1B4332] border-b border-amber-100 pb-2">
            <Phone className="w-4 h-4 text-amber-600" />
            <span>WhatsApp Order Destination & Brand Identity</span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Client WhatsApp Number (with 880) *
              </label>
              <input
                required
                value={form.whatsappNumber || ''}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="8801700000000"
                className="w-full px-3.5 py-2 rounded-xl border border-amber-300 font-bold text-[#1B4332] bg-amber-50/40 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Brand Name (Bangla)</label>
              <input
                value={form.brandName || ''}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Brand Name (English)</label>
              <input
                value={form.brandNameEn || ''}
                onChange={(e) => setForm({ ...form, brandNameEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1B4332] border-b border-amber-100 pb-2">
            <Type className="w-4 h-4 text-amber-600" />
            <span>Hero Banner & Trust Pillar Text (Bangla & English)</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Top Trust Badge (Bangla)</label>
              <input
                value={form.bannerAnnouncementBn || ''}
                onChange={(e) => setForm({ ...form, bannerAnnouncementBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Top Trust Badge (English)</label>
              <input
                value={form.bannerAnnouncementEn || ''}
                onChange={(e) => setForm({ ...form, bannerAnnouncementEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hero Headline (Bangla)</label>
              <input
                value={form.heroTitleBn || ''}
                onChange={(e) => setForm({ ...form, heroTitleBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hero Headline (English)</label>
              <input
                value={form.heroTitleEn || ''}
                onChange={(e) => setForm({ ...form, heroTitleEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hero Subtitle (Bangla)</label>
              <textarea
                rows="3"
                value={form.heroSubtitleBn || ''}
                onChange={(e) => setForm({ ...form, heroSubtitleBn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Hero Subtitle (English)</label>
              <textarea
                rows="3"
                value={form.heroSubtitleEn || ''}
                onChange={(e) => setForm({ ...form, heroSubtitleEn: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1B4332] border-b border-amber-100 pb-2">
            <Lock className="w-4 h-4 text-amber-600" />
            <span>Change Admin Password (Optional)</span>
          </div>
          <div className="max-w-xs">
            <input
              type="password"
              value={form.adminPassword || ''}
              onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
              placeholder="Leave blank to keep current password"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl mango-badge text-white text-sm font-bold shadow-md hover:opacity-95 transition-opacity"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Settings...' : 'Save All Settings'}</span>
        </button>
      </form>
    </div>
  );
}
