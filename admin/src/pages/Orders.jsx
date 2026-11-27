import React, { useState } from 'react';
import { MessageCircle, Trash2, PackageCheck } from 'lucide-react';

const STATUS_BADGES = {
  pending: 'bg-amber-100 text-amber-900 border-amber-300',
  confirmed: 'bg-blue-100 text-blue-900 border-blue-300',
  dispatched: 'bg-purple-100 text-purple-900 border-purple-300',
  delivered: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
};

export default function Orders({ apiBase, orders, onRefresh, showToast }) {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const handleStatusChange = async (id, status) => {
    const res = await fetch(`${apiBase}/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Order #${id} marked as ${status}`);
      onRefresh();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete order #${id}?`)) return;
    const res = await fetch(`${apiBase}/orders/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast(`Deleted order #${id}`);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1B4332]">Dhaka Crate Orders ({orders.length})</h2>
          <p className="text-sm text-gray-600">
            Track 10 kg & 20 kg crate deliveries across Dhaka zones and message buyers directly on WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                filter === st ? 'bg-[#1B4332] text-white' : 'bg-white border border-amber-200 text-[#1B4332]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-10 text-center text-sm text-gray-500">
          No orders matching filter "{filter}".
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const cleanPhone = String(order.buyerPhone || '').replace(/[^0-9]/g, '');
            const waPhone = cleanPhone.startsWith('880') ? cleanPhone : `88${cleanPhone}`;
            const waMsg = encodeURIComponent(
              `সালাম ${order.buyerName}, পদ্মা অরচার্ড থেকে আপনার আমের অর্ডার (#${order.id}, মোট ${order.totalKg} কেজি, ৳${order.totalAmount}) কনফার্ম করার জন্য যোগাযোগ করছি।`
            );

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-extrabold text-base text-[#1B4332]">Order #{order.id}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${
                        STATUS_BADGES[order.status] || STATUS_BADGES.pending
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs text-gray-500">{order.createdAt}</span>
                    {order.utmSource && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                        UTM: {order.utmSource}
                      </span>
                    )}
                  </div>

                  <div className="text-sm">
                    <span className="font-bold text-gray-900">{order.buyerName}</span> •{' '}
                    <span className="font-semibold text-emerald-800">{order.buyerPhone}</span> •{' '}
                    <span className="text-gray-600">{order.buyerZone}</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    <strong>Address:</strong> {order.buyerAddress} | <strong>Payment:</strong> {order.paymentMethod}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {(order.items || []).map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FDFBF7] border border-amber-200 text-xs font-bold text-[#1B4332]"
                      >
                        <PackageCheck className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          {item.name}: {item.qty} x {item.weight} kg
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap lg:flex-col items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-amber-100">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {order.totalCrates} crate(s) • {order.totalKg} kg
                    </p>
                    <p className="text-lg font-extrabold text-[#1B4332]">
                      ৳{Number(order.totalAmount || 0).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-[#1B4332]"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched to Dhaka</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    <a
                      href={`https://wa.me/${waPhone}?text=${waMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(order.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                      title="Delete Order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
