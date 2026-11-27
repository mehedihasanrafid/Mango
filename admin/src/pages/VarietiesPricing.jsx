import React, { useState } from 'react';
import { Save, Plus, Upload, CheckCircle2, Trash2 } from 'lucide-react';

export default function VarietiesPricing({ apiBase, varieties, onRefresh, showToast }) {
  const [items, setItems] = useState(varieties);
  const [savingId, setSavingId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newVar, setNewVar] = useState({
    name: '',
    nameEn: '',
    subtitle: '',
    phase: 'peak',
    harvestDate: '১০ জুন থেকে',
    harvestDateEn: 'From June 10',
    img: '/images/orchard-basket-mangoes.jpg',
    giTag: '',
    notes: '',
    notesEn: '',
    price10kg: 1500,
    price20kg: 2900,
    inStock: true,
  });

  React.useEffect(() => {
    setItems(varieties);
  }, [varieties]);

  const updateField = (id, field, value) => {
    setItems((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)));
  };

  const handleSave = async (variety) => {
    setSavingId(variety.id);
    try {
      const res = await fetch(`${apiBase}/admin/varieties/${variety.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(variety),
      });
      if (res.ok) {
        showToast(`Saved ${variety.nameEn || variety.name}`);
        onRefresh();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleUploadImage = async (id, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('media', file);
    const res = await fetch(`${apiBase}/admin/upload`, {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      updateField(id, 'img', data.url);
      showToast('Uploaded media! Click Save Changes to persist.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await fetch(`${apiBase}/admin/varieties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVar),
    });
    if (res.ok) {
      showToast('New mango variety added!');
      setShowAdd(false);
      setNewVar({
        name: '',
        nameEn: '',
        subtitle: '',
        phase: 'peak',
        harvestDate: '১০ জুন থেকে',
        harvestDateEn: 'From June 10',
        img: '/images/orchard-basket-mangoes.jpg',
        giTag: '',
        notes: '',
        notesEn: '',
        price10kg: 1500,
        price20kg: 2900,
        inStock: true,
      });
      onRefresh();
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete variety "${name}"?`)) return;
    const res = await fetch(`${apiBase}/admin/varieties/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast(`Deleted ${name}`);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1B4332]">Varieties, Crate Pricing & Stock</h2>
          <p className="text-sm text-gray-600">
            Update 10 kg & 20 kg crate prices (BDT), toggle stock availability, or edit Bangla & English descriptions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{showAdd ? 'Cancel' : 'Add New Variety'}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border-2 border-amber-300 p-6 shadow-md space-y-4"
        >
          <h3 className="font-bold text-base text-[#1B4332]">Add New Rajshahi Mango Variety</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Bangla Name *</label>
              <input
                required
                value={newVar.name}
                onChange={(e) => setNewVar({ ...newVar, name: e.target.value })}
                placeholder="যেমন: ব্যানানা ম্যাঙ্গো"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">English Name *</label>
              <input
                required
                value={newVar.nameEn}
                onChange={(e) => setNewVar({ ...newVar, nameEn: e.target.value })}
                placeholder="e.g. Banana Mango"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Season Phase</label>
              <select
                value={newVar.phase}
                onChange={(e) => setNewVar({ ...newVar, phase: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm bg-white"
              >
                <option value="early">Early (May)</option>
                <option value="peak">Peak (June)</option>
                <option value="late">Late (July)</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">10 kg Crate Price (৳)</label>
              <input
                type="number"
                value={newVar.price10kg}
                onChange={(e) => setNewVar({ ...newVar, price10kg: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">20 kg Crate Price (৳)</label>
              <input
                type="number"
                value={newVar.price20kg}
                onChange={(e) => setNewVar({ ...newVar, price20kg: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Harvest Date (BN)</label>
              <input
                value={newVar.harvestDate}
                onChange={(e) => setNewVar({ ...newVar, harvestDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Harvest Date (EN)</label>
              <input
                value={newVar.harvestDateEn}
                onChange={(e) => setNewVar({ ...newVar, harvestDateEn: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Bangla Tasting Notes</label>
              <input
                value={newVar.notes}
                onChange={(e) => setNewVar({ ...newVar, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">English Tasting Notes</label>
              <input
                value={newVar.notesEn}
                onChange={(e) => setNewVar({ ...newVar, notesEn: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl mango-badge text-white text-xs font-bold shadow-sm"
          >
            Create Variety
          </button>
        </form>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {items.map((v) => (
          <div
            key={v.id}
            className="bg-white rounded-2xl border border-amber-200/90 p-5 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-amber-100 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">{v.phase} season</span>
                  <h3 className="text-lg font-extrabold text-[#1B4332]">
                    {v.name} <span className="text-sm font-semibold text-gray-500">({v.nameEn})</span>
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50">
                    <input
                      type="checkbox"
                      checked={Boolean(v.inStock)}
                      onChange={(e) => updateField(v.id, 'inStock', e.target.checked)}
                      className="rounded text-emerald-800"
                    />
                    <span className={v.inStock ? 'text-emerald-800' : 'text-red-600'}>
                      {v.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id, v.nameEn || v.name)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                    title="Delete Variety"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">10 kg Crate Price (৳ BDT)</label>
                  <input
                    type="number"
                    value={v.price10kg}
                    onChange={(e) => updateField(v.id, 'price10kg', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 font-bold text-[#1B4332] text-sm bg-amber-50/40"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">20 kg Crate Price (৳ BDT)</label>
                  <input
                    type="number"
                    value={v.price20kg}
                    onChange={(e) => updateField(v.id, 'price20kg', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 font-bold text-[#1B4332] text-sm bg-amber-50/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Bangla Name</label>
                  <input
                    value={v.name}
                    onChange={(e) => updateField(v.id, 'name', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">English Name</label>
                  <input
                    value={v.nameEn || ''}
                    onChange={(e) => updateField(v.id, 'nameEn', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Harvest Date (Bangla)</label>
                  <input
                    value={v.harvestDate}
                    onChange={(e) => updateField(v.id, 'harvestDate', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Harvest Date (English)</label>
                  <input
                    value={v.harvestDateEn || ''}
                    onChange={(e) => updateField(v.id, 'harvestDateEn', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">Bangla Description</label>
                <textarea
                  rows="2"
                  value={v.notes}
                  onChange={(e) => updateField(v.id, 'notes', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1">English Description</label>
                <textarea
                  rows="2"
                  value={v.notesEn || ''}
                  onChange={(e) => updateField(v.id, 'notesEn', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex-1">
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">Photo URL / Path</label>
                  <input
                    value={v.img}
                    onChange={(e) => updateField(v.id, 'img', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                  />
                </div>
                <label className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#1B4332] text-xs font-bold cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*,video/mp4"
                    className="hidden"
                    onChange={(e) => handleUploadImage(v.id, e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-amber-100 flex justify-end">
              <button
                type="button"
                onClick={() => handleSave(v)}
                disabled={savingId === v.id}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold transition-colors"
              >
                {savingId === v.id ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{savingId === v.id ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
