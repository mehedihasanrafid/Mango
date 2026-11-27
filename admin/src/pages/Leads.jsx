import React from 'react';
import { BellRing, MessageCircle, Trash2, Download } from 'lucide-react';

export default function Leads({ apiBase, leads, onRefresh, showToast }) {
  const handleDelete = async (id) => {
    const res = await fetch(`${apiBase}/leads/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Lead removed');
      onRefresh();
    }
  };

  const exportCsv = () => {
    const header = 'ID,Phone,Variety,UTM_Source,Created_At\n';
    const rows = leads
      .map((l) => `${l.id},"${l.phone}","${l.variety}","${l.utmSource || ''}","${l.createdAt}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'padma-orchard-harvest-leads.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#1B4332]">WhatsApp Harvest Alert Leads ({leads.length})</h2>
          <p className="text-sm text-gray-600">
            Prospective Dhaka buyers waiting for first-batch Himsagar, Gopalbhog, or Langra harvest notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-bold"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#1B4332] text-white text-xs uppercase">
              <th className="py-3.5 px-5">WhatsApp Phone</th>
              <th className="py-3.5 px-5">Requested Variety</th>
              <th className="py-3.5 px-5">Campaign / UTM</th>
              <th className="py-3.5 px-5">Timestamp</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {leads.map((lead) => {
              const cleanPhone = String(lead.phone || '').replace(/[^0-9]/g, '');
              const waPhone = cleanPhone.startsWith('880') ? cleanPhone : `88${cleanPhone}`;
              const waText = encodeURIComponent(
                `সালাম! পদ্মা অরচার্ড থেকে জানাচ্ছি—আপনার পছন্দের ${lead.variety} বাগান থেকে পাড়া শুরু হয়েছে। ১০ বা ২০ কেজির ক্যারেট বুক করতে রিপ্লাই করুন!`
              );

              return (
                <tr key={lead.id} className="hover:bg-amber-50/40">
                  <td className="py-3.5 px-5 font-bold text-[#1B4332]">{lead.phone}</td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                      <BellRing className="w-3.5 h-3.5" />
                      <span>{lead.variety}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-xs text-gray-600">{lead.utmSource || 'direct'}</td>
                  <td className="py-3.5 px-5 text-xs text-gray-500">{lead.createdAt}</td>
                  <td className="py-3.5 px-5 text-right space-x-2">
                    <a
                      href={`https://wa.me/${waPhone}?text=${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Send Alert</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
