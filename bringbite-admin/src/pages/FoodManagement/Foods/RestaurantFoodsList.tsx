import { useState, useEffect } from 'react';
import { Search, Trash2, UtensilsCrossed } from 'lucide-react';

interface FoodItem {
  id: string;
  foodId: string;
  name: string;
  restaurantName: string;
  image: string;
}

const MOCK: FoodItem[] = [
  { id: '1', foodId: 'FOOD503375', name: 'Dabeli', restaurantName: 'Bherji dabeli', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=80&h=80&fit=crop' },
  { id: '2', foodId: 'FOOD035104', name: 'Cheese Dabeli', restaurantName: 'Bherji dabeli', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=80&h=80&fit=crop' },
  { id: '3', foodId: 'FOOD357284', name: 'Cheese sandwich', restaurantName: 'Bherji dabeli', image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=80&h=80&fit=crop' },
  { id: '4', foodId: 'FOOD193164', name: 'Chole Bhature', restaurantName: 'Haldiram', image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=80&h=80&fit=crop' },
  { id: '5', foodId: 'FOOD838878', name: 'French Fries', restaurantName: 'Burger King', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=80&h=80&fit=crop' },
  { id: '6', foodId: 'FOOD112233', name: 'Paneer Tikka', restaurantName: 'Spice Hub', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=80&h=80&fit=crop' },
  { id: '7', foodId: 'FOOD445566', name: 'Masala Dosa', restaurantName: 'Saravana Bhavan', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=80&h=80&fit=crop' },
  { id: '8', foodId: 'FOOD778899', name: 'Chicken Biryani', restaurantName: 'Biryani By Kilo', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=80&h=80&fit=crop' },
];

export default function RestaurantFoodsList() {
  const [items, setItems] = useState<FoodItem[]>(MOCK);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.restaurantName.toLowerCase().includes(search.toLowerCase()) ||
      i.foodId.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
            <UtensilsCrossed size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">Restaurant Foods List</h1>
        </div>
      </div>

      {/* List Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Card Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-700">Food List</span>
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
              {filtered.length}
            </span>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Ex : Foods"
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
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide w-16">SL</th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide w-28">IMAGE</th>
                <th className="px-6 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">TITLE</th>
                <th className="px-6 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wide w-24">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-slate-400 text-sm">
                    No food items found
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="px-6 py-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-full object-cover border border-slate-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/48';
                        }}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-xs text-blue-500 font-medium mt-0.5">ID #{item.foodId}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.restaurantName}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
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
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Food Item?</h3>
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
