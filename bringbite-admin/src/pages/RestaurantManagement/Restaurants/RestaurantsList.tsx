import { useState, useRef } from 'react';
import { Plus, Download, Search, Settings2, Star, X, Eye, ShieldCheck, Trash2 } from 'lucide-react';
import AddRestaurant from './AddRestaurant';

interface Restaurant {
  id: string;
  restId: string;
  name: string;
  image?: string;
  rating: number;
  ownerName: string;
  ownerPhone: string;
  zone: string;
  cuisine: string;
  status: 'Active' | 'Inactive';
}

const INITIAL: Restaurant[] = [
  { id: '1', restId: 'REST009809', name: 'Shree', ownerName: 'Shree', ownerPhone: '918882236180', zone: 'N/A', cuisine: 'N/A', rating: 0, status: 'Active' },
  { id: '2', restId: 'REST006984', name: 'Masala masala', ownerName: 'Kml', ownerPhone: '+918920226927', zone: 'Ranchi', cuisine: 'N/A', rating: 0, status: 'Active' },
  { id: '3', restId: 'REST003421', name: 'KUNU DEHURI', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=80&h=80&fit=crop', ownerName: 'Kunu dehuri', ownerPhone: '+918917823456', zone: 'Bhubaneswar', cuisine: 'North Indian', rating: 3, status: 'Active' },
  { id: '4', restId: 'REST007712', name: 'Spice Hub', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=80&h=80&fit=crop', ownerName: 'Rahul Sharma', ownerPhone: '+919876543210', zone: 'Delhi', cuisine: 'Mughlai', rating: 4, status: 'Active' },
  { id: '5', restId: 'REST002233', name: 'Biryani Palace', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=80&h=80&fit=crop', ownerName: 'Arjun Mehta', ownerPhone: '+917654321098', zone: 'Hyderabad', cuisine: 'Biryani', rating: 5, status: 'Active' },
  { id: '6', restId: 'REST009901', name: 'Dosa Corner', ownerName: 'Suresh Kumar', ownerPhone: '+919988776655', zone: 'Chennai', cuisine: 'South Indian', rating: 4, status: 'Inactive' },
];

const EMPTY_FORM = { name: '', ownerName: '', ownerPhone: '', zone: '', cuisine: '', status: 'Active' as const };

export default function RestaurantsList() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>(INITIAL);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showAddPage, setShowAddPage] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const toggleStatus = (id: string) =>
    setRestaurants(prev => prev.map(r => r.id === id ? { ...r, status: r.status === 'Active' ? 'Inactive' : 'Active' } : r));

  const handleDelete = (id: string) => {
    setRestaurants(prev => prev.filter(r => r.id !== id));
    setDeleteId(null);
  };

  const filtered = restaurants.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.restId.toLowerCase().includes(search.toLowerCase()) ||
    r.ownerName.toLowerCase().includes(search.toLowerCase())
  );

  const total = restaurants.length;
  const active = restaurants.filter(r => r.status === 'Active').length;
  const inactive = restaurants.filter(r => r.status === 'Inactive').length;

  // ── Add Restaurant ──────────────────────────────────────────────────────────
  const handleAdd = () => {
    if (!form.name.trim() || !form.ownerName.trim() || !form.ownerPhone.trim()) {
      setFormError('Name, Owner Name and Phone are required.');
      return;
    }
    const newId = `REST${String(Date.now()).slice(-6)}`;
    setRestaurants(prev => [...prev, {
      id: Date.now().toString(),
      restId: newId,
      name: form.name.trim(),
      ownerName: form.ownerName.trim(),
      ownerPhone: form.ownerPhone.trim(),
      zone: form.zone.trim() || 'N/A',
      cuisine: form.cuisine.trim() || 'N/A',
      rating: 0,
      status: form.status,
    }]);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowAdd(false);
  };

  // ── Export as PDF ───────────────────────────────────────────────────────────
  const handleExportPDF = () => {
    const printContent = `
      <html>
        <head>
          <title>Restaurants List - BringBite Admin</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            p { font-size: 12px; color: #64748b; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { background: #f8fafc; padding: 8px 12px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; border-bottom: 1px solid #e2e8f0; }
            td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 600; }
            .active { background: #dcfce7; color: #166534; }
            .inactive { background: #f1f5f9; color: #64748b; }
            .stats { display: flex; gap: 16px; margin-bottom: 20px; }
            .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 20px; }
            .stat-val { font-size: 24px; font-weight: 700; }
            .stat-lbl { font-size: 11px; color: #64748b; }
          </style>
        </head>
        <body>
          <h1>Restaurants List</h1>
          <p>Exported on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          <div class="stats">
            <div class="stat"><div class="stat-val">${total}</div><div class="stat-lbl">Total</div></div>
            <div class="stat"><div class="stat-val">${active}</div><div class="stat-lbl">Active</div></div>
            <div class="stat"><div class="stat-val">${inactive}</div><div class="stat-lbl">Inactive</div></div>
          </div>
          <table>
            <thead>
              <tr>
                <th>SL</th><th>Restaurant Name</th><th>ID</th><th>Owner</th><th>Phone</th><th>Zone</th><th>Cuisine</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${r.name}</td>
                  <td>#${r.restId}</td>
                  <td>${r.ownerName}</td>
                  <td>${r.ownerPhone}</td>
                  <td>${r.zone}</td>
                  <td>${r.cuisine}</td>
                  <td><span class="badge ${r.status === 'Active' ? 'active' : 'inactive'}">${r.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(printContent);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 300);
  };

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex gap-0.5 mt-1">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={10} className={i <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'} />
      ))}
    </div>
  );

  // Show full Add Restaurant page
  if (showAddPage) {
    return <AddRestaurant onBack={() => setShowAddPage(false)} onSuccess={() => setShowAddPage(false)} />;
  }

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h1 className="text-2xl font-bold text-slate-900">Restaurants List</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total restaurants', value: total, bg: 'bg-blue-50', icon: '🖥️' },
          { label: 'Active restaurants', value: active, bg: 'bg-emerald-50', icon: '💰' },
          { label: 'Inactive restaurants', value: inactive, bg: 'bg-rose-50', icon: '🏪' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 mb-1">{s.label}</p>
              <p className="text-3xl font-bold text-slate-900">{s.value}</p>
            </div>
            <div className={`w-14 h-14 rounded-2xl ${s.bg} flex items-center justify-center text-2xl`}>{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" ref={printRef}>
        <div className="px-6 py-4 flex items-center justify-between flex-wrap gap-3 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Restaurants List</h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddPage(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <Plus size={14} />
              Add Restaurant
            </button>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Ex: search by Restaurant n..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 w-52 placeholder:text-slate-400"
              />
            </div>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <Download size={14} />
              Export PDF
            </button>
            <button className="p-2 border border-slate-200 text-slate-500 rounded-xl hover:bg-slate-50 transition-colors">
              <Settings2 size={16} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['SL', 'RESTAURANT INFO', 'OWNER INFO', 'ZONE', 'CUISINE', 'STATUS', 'ACTION'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    {h} {['SL', 'RESTAURANT INFO', 'OWNER INFO', 'ZONE', 'CUISINE', 'STATUS'].includes(h) && <span className="text-slate-300">↕</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-400">No restaurants found</td></tr>
              ) : filtered.map((r, idx) => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-4 text-slate-500 font-medium">{idx + 1}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {r.image ? (
                        <img src={r.image} alt={r.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-400">
                          {r.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">{r.name}</p>
                        <p className="text-xs text-slate-400">ID #{r.restId}</p>
                        <StarRating rating={r.rating} />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700">{r.ownerName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{r.ownerPhone}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{r.zone}</td>
                  <td className="px-5 py-4 text-slate-600">{r.cuisine}</td>
                  <td className="px-5 py-4">
                    {/* Status Toggle */}
                    <button
                      onClick={() => toggleStatus(r.id)}
                      className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${r.status === 'Active' ? 'bg-blue-500' : 'bg-slate-200'}`}
                      title="Toggle status"
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${r.status === 'Active' ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {/* View */}
                      <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="View">
                        <Eye size={15} />
                      </button>
                      {/* Approve */}
                      <button className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="Approve">
                        <ShieldCheck size={15} />
                      </button>
                      {/* Delete */}
                      <button onClick={() => setDeleteId(r.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Restaurant Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Add Restaurant</h2>
              <button onClick={() => { setShowAdd(false); setFormError(''); setForm(EMPTY_FORM); }} className="p-1.5 hover:bg-slate-100 rounded-lg">
                <X size={16} className="text-slate-500" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">{formError}</div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Restaurant Name *', key: 'name', placeholder: 'e.g. Spice Hub' },
                { label: 'Owner Name *', key: 'ownerName', placeholder: 'e.g. Rahul Sharma' },
                { label: 'Phone *', key: 'ownerPhone', placeholder: '+91 98765 43210' },
                { label: 'Zone', key: 'zone', placeholder: 'e.g. Delhi' },
                { label: 'Cuisine', key: 'cuisine', placeholder: 'e.g. North Indian' },
              ].map(f => (
                <div key={f.key} className={f.key === 'name' ? 'col-span-2' : ''}>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">{f.label}</label>
                  <input
                    value={(form as any)[f.key]}
                    onChange={e => { setForm(p => ({ ...p, [f.key]: e.target.value })); setFormError(''); }}
                    placeholder={f.placeholder}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value as any }))}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowAdd(false); setFormError(''); setForm(EMPTY_FORM); }}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleAdd}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
                Add Restaurant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Restaurant?</h3>
            <p className="text-sm text-slate-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
