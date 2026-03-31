import { useState } from 'react';
import { Search, Trash2, Zap } from 'lucide-react';

interface AddonItem {
  id: string;
  addonId: string;
  name: string;
  restaurantName: string;
  description: string;
  price: number;
  image?: string;
}

const MOCK: AddonItem[] = [
  { id: '1', addonId: 'ADDON000052', name: 'Brini', restaurantName: 'Hfc', description: 'Hot', price: 120, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=80&h=80&fit=crop' },
  { id: '2', addonId: 'ADDON000001', name: 'Daal', restaurantName: 'Gitraj Hotel', description: 'Daal fry', price: 119 },
  { id: '3', addonId: 'ADDON650892', name: 'Egg', restaurantName: 'Pavan family Restaurant', description: 'Egg', price: 10 },
  { id: '4', addonId: 'ADDON000981', name: 'Cold', restaurantName: 'Pavan family Restaurant', description: 'Cold', price: 50, image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=80&h=80&fit=crop' },
  { id: '5', addonId: 'ADDON112233', name: 'Extra Cheese', restaurantName: 'Burger King', description: 'Cheese slice', price: 30 },
  { id: '6', addonId: 'ADDON445566', name: 'Raita', restaurantName: 'Biryani By Kilo', description: 'Boondi raita', price: 45 },
  { id: '7', addonId: 'ADDON778899', name: 'Papad', restaurantName: 'Haldiram', description: 'Masala papad', price: 20 },
  { id: '8', addonId: 'ADDON998877', name: 'Chutney', restaurantName: 'Saravana Bhavan', description: 'Coconut chutney', price: 15 },
  { id: '9', addonId: 'ADDON334455', name: 'Butter', restaurantName: 'Spice Hub', description: 'Extra butter', price: 10 },
];

export default function RestaurantAddonsList() {
  const [items, setItems] = useState<AddonItem[]>(MOCK);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.restaurantName.toLowerCase().includes(search.toLowerCase()) ||
      i.addonId.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
          <Zap size={20} className="text-white" />
        </div>
        <h1 className="text-xl font-semibold text-slate-900">Restaurant Addons List</h1>
      </div>

      {/* List Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Addon List</span>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
              {filtered.length}
            </span>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Ex : Addons"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 placeholder:text-slate-400 w-52"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['SL', 'IMAGE', 'NAME', 'PRICE', 'ACTION'].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center text-slate-400 text-sm">
                    No addons found
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-medium w-16">{idx + 1}</td>
                    <td className="px-6 py-4 w-28">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-full object-cover border border-slate-100"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200" />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-xs text-blue-500 font-medium mt-0.5">ID #{item.addonId}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.restaurantName}</p>
                      <p className="text-xs text-slate-400">{item.description}</p>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      ₹{item.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setDeleteId(item.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Addon?</h3>
            <p className="text-sm text-slate-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
