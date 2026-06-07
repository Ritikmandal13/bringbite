import { useState, useEffect } from 'react';
import { Search, Eye, Check, X, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('adminToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
};

interface FoodItem {
  id: string;
  name: string;
  price: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  restaurant: {
    id: string;
    businessName: string;
  };
  categories: {
    name: string;
  };
}

export default function FoodApproval() {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewItem, setViewItem] = useState<FoodItem | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchPendingItems();
  }, []);

  const fetchPendingItems = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/menu/pending');
      if (res.success) setItems(res.data);
    } catch (e: any) {
      showToast('error', e.message || 'Failed to load pending items');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (item: FoodItem, status: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await apiRequest(`/api/admin/menu/restaurants/${item.restaurant?.id}/menu/${item.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (res.success) {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
        showToast('success', `Item ${status.toLowerCase()} successfully`);
      }
    } catch (e: any) {
      showToast('error', e.message || 'Failed to update status');
    }
  };

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.restaurant?.businessName?.toLowerCase().includes(search.toLowerCase()) ||
      i.restaurant?.id?.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = items.length;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          {toast.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3">
        <CheckCircle size={22} className="text-emerald-500" />
        <h1 className="text-xl font-semibold text-slate-900">Food Approval</h1>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-700">Pending Food Approvals</span>
          <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">
            {pendingCount}
          </span>
        </div>

        {/* Search */}
        <div className="px-6 py-3 border-b border-slate-100">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Ex: search by food name, restaurant name or ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {['S.NO', 'RESTAURANT', 'CATEGORY', 'FOOD NAME', 'PRICE', 'REQUESTED DATE', 'ACTION'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 size={16} className="animate-spin text-primary" />
                      <span>Loading pending approvals...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400 text-sm">
                    No pending food approvals
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4 text-slate-600">{idx + 1}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{item.restaurant?.businessName || 'N/A'}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.restaurant?.id || 'N/A'}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{item.categories?.name || 'N/A'}</td>
                    <td className="px-5 py-4 font-medium text-slate-800">{item.name}</td>
                    <td className="px-5 py-4 font-semibold text-slate-800">₹{item.price}</td>
                    <td className="px-5 py-4 text-slate-500">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {/* View */}
                        <button
                          onClick={() => setViewItem(item)}
                          className="w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
                          title="View"
                        >
                          <Eye size={14} />
                        </button>
                        {/* Approve */}
                        <button
                          onClick={() => updateStatus(item, 'APPROVED')}
                          className="w-8 h-8 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-colors"
                          title="Approve"
                        >
                          <Check size={14} />
                        </button>
                        {/* Reject */}
                        <button
                          onClick={() => updateStatus(item, 'REJECTED')}
                          className="w-8 h-8 rounded-lg bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
                          title="Reject"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Food Details</h2>
              <button onClick={() => setViewItem(null)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {[
                ['Food Name', viewItem.name],
                ['Restaurant', viewItem.restaurant?.businessName || 'N/A'],
                ['Restaurant ID', viewItem.restaurant?.id || 'N/A'],
                ['Category', viewItem.categories?.name || 'N/A'],
                ['Price', `₹${viewItem.price}`],
                ['Requested Date', viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleDateString() : 'N/A'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500 font-medium">{label}</span>
                  <span className="text-slate-800 font-semibold">{value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { updateStatus(viewItem, 'APPROVED'); setViewItem(null); }}
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Approve
              </button>
              <button
                onClick={() => { updateStatus(viewItem, 'REJECTED'); setViewItem(null); }}
                className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
