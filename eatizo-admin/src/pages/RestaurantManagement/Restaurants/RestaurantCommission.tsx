import { useState, useEffect } from 'react';
import { Search, Percent, Pencil, Trash2, Plus, X, Building2, Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';

interface CommissionItem {
  id: string;
  restaurantName: string;
  restaurantId: string;
  defaultCommission: string;
  isActive: boolean;
  notes?: string;
}

interface Restaurant {
  id: string;
  name: string;
  restaurantId: string;
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('adminToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const response = await fetch(url, { ...options, headers });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
};

export default function RestaurantCommission() {
  const [items, setItems] = useState<CommissionItem[]>([]);
  const [availableRestaurants, setAvailableRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [editItem, setEditItem] = useState<CommissionItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showSelectRestaurant, setShowSelectRestaurant] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [commissionData, setCommissionData] = useState({ 
    commissionType: 'Percentage (%)', 
    value: '10',
    notes: ''
  });
  const [restaurantSearch, setRestaurantSearch] = useState('');

  // Fetch restaurants with commission on load
  useEffect(() => {
    fetchRestaurantsWithCommission();
  }, []);

  const fetchRestaurantsWithCommission = async () => {
    setLoading(true);
    try {
      const response = await apiRequest('/api/admin/commission/restaurants');
      if (response.success && response.data) {
        // Map API response to CommissionItem format
        const mappedItems = response.data.map((r: any) => ({
          id: r.id,
          restaurantName: r.businessName,
          restaurantId: r.id,
          defaultCommission: r.commission ? `${r.commission.commissionValue}%` : '10%',
          isActive: r.commission ? r.commission.isActive : true,
        }));
        setItems(mappedItems);
      }
    } catch (error) {
      console.error('Failed to fetch restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch available restaurants when opening select modal
  const fetchAvailableRestaurants = async () => {
    try {
      console.log('Fetching approved restaurants...');
      const response = await apiRequest('/api/admin/restaurants?status=APPROVED');
      console.log('API Response:', response);
      
      // Handle both response structures
      let restaurants = [];
      if (response.success && response.data?.restaurants) {
        restaurants = response.data.restaurants;
      } else if (response.success && Array.isArray(response.data)) {
        restaurants = response.data;
      }
      
      console.log('Fetched restaurants:', restaurants);
      
      if (restaurants.length > 0) {
        // Show all approved restaurants (allow editing existing commissions too)
        const available = restaurants.map((r: any) => ({
          id: r.id,
          name: r.businessName,
          restaurantId: r.id,
        }));
        console.log('Available restaurants:', available);
        setAvailableRestaurants(available);
      } else {
        console.log('No restaurants found in API response');
        setAvailableRestaurants([]);
      }
    } catch (error) {
      console.error('Failed to fetch available restaurants:', error);
    }
  };

  const handleOpenSelectRestaurant = async () => {
    console.log('Opening select restaurant modal...');
    await fetchAvailableRestaurants();
    setShowSelectRestaurant(true);
  };

  const filtered = items.filter(i =>
    i.restaurantName.toLowerCase().includes(search.toLowerCase()) ||
    i.restaurantId.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRestaurants = availableRestaurants.filter(r =>
    r.name.toLowerCase().includes(restaurantSearch.toLowerCase()) ||
    r.restaurantId.toLowerCase().includes(restaurantSearch.toLowerCase())
  );

  const toggleStatus = (id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, isActive: !item.isActive } : item
    ));
  };

  const handleDelete = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSaveEdit = async () => {
    if (editItem) {
      try {
        // Extract commission value from string (e.g., "20%" -> 20)
        const commissionValue = parseFloat(editItem.defaultCommission.replace('%', ''));
        
        await apiRequest(`/api/admin/commission/restaurants/${editItem.id}`, {
          method: 'POST',
          body: JSON.stringify({
            commissionType: 'PERCENTAGE',
            commissionValue: commissionValue,
            notes: editItem.notes,
          }),
        });
        
        // Refresh the list to get updated data
        await fetchRestaurantsWithCommission();
        setEditItem(null);
      } catch (error) {
        console.error('Failed to update commission:', error);
        alert('Failed to update commission. Please try again.');
      }
    }
  };

  const handleSelectRestaurant = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setShowSelectRestaurant(false);
    setShowAdd(true);
  };

  const handleCreateCommission = async () => {
    if (selectedRestaurant && commissionData.value) {
      try {
        await apiRequest(`/api/admin/commission/restaurants/${selectedRestaurant.id}`, {
          method: 'POST',
          body: JSON.stringify({
            commissionType: commissionData.commissionType === 'Percentage (%)' ? 'PERCENTAGE' : 'FIXED',
            commissionValue: parseFloat(commissionData.value),
          }),
        });
        // Refresh the list
        await fetchRestaurantsWithCommission();
        setSelectedRestaurant(null);
        setCommissionData({ commissionType: 'Percentage (%)', value: '10', notes: '' });
        setShowAdd(false);
      } catch (error) {
        console.error('Failed to create commission:', error);
        alert('Failed to create commission. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">Restaurant Commission</h1>
            <span className="w-7 h-7 flex items-center justify-center bg-slate-100 text-slate-600 text-sm font-semibold rounded-full">
              {items.length}
            </span>
          </div>
          <button 
            onClick={handleOpenSelectRestaurant}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus size={18} />
            Add Commission
          </button>
        </div>

        {/* Search */}
        <div className="mt-6 max-w-md">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Ex: Search by restaurant name" 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400" 
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  S.No
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Restaurant Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Restaurant ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Default Commission
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-slate-600 font-medium">{idx + 1}</td>
                  <td className="px-6 py-4">
                    <span className="text-blue-600 font-medium hover:underline cursor-pointer">
                      {item.restaurantName}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{item.restaurantId}</td>
                  <td className="px-6 py-4 text-slate-900 font-medium">{item.defaultCommission}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleStatus(item.id)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${item.isActive ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${item.isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        onClick={() => setEditItem({ ...item })} 
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Edit Restaurant Commission</h2>
              <button 
                onClick={() => setEditItem(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            <div className="space-y-4">
              {/* Selected Restaurant */}
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="font-semibold text-slate-900">{editItem.restaurantName}</p>
                <p className="text-xs text-slate-500">{editItem.restaurantId}</p>
              </div>

              {/* Commission Type & Value */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                  Default Commission <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-3">
                  <select
                    className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  >
                    <option>Percentage (%)</option>
                    <option>Fixed Amount (₹)</option>
                  </select>
                  <input 
                    type="text" 
                    value={editItem.defaultCommission.replace('%', '')}
                    onChange={e => setEditItem({ ...editItem, defaultCommission: e.target.value + '%' })}
                    className="w-24 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                  Notes <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  value={editItem.notes || ''}
                  onChange={e => setEditItem({ ...editItem, notes: e.target.value })}
                  placeholder="Add any notes or remarks..."
                  rows={3}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => setEditItem(null)} 
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveEdit} 
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select Restaurant Modal */}
      {showSelectRestaurant && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Select Restaurant</h2>
              <button 
                onClick={() => setShowSelectRestaurant(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            <div className="relative mb-4">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search restaurants..." 
                value={restaurantSearch}
                onChange={e => setRestaurantSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400" 
              />
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {filteredRestaurants.length === 0 ? (
                <p className="text-center text-slate-400 py-4">No restaurants found</p>
              ) : (
                filteredRestaurants.map((restaurant) => (
                  <button
                    key={restaurant.id}
                    onClick={() => handleSelectRestaurant(restaurant)}
                    className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-colors text-left"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{restaurant.name}</p>
                      <p className="text-xs text-slate-500">{restaurant.restaurantId}</p>
                    </div>
                    <Building2 size={20} className="text-slate-400" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Commission Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Add Restaurant Commission</h2>
              <button 
                onClick={() => { setShowAdd(false); setSelectedRestaurant(null); }}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            
            {!selectedRestaurant ? (
              <div className="text-center py-8">
                <button
                  onClick={() => setShowSelectRestaurant(true)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
                >
                  Select Restaurant
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Selected Restaurant */}
                <div className="p-4 bg-blue-50 rounded-xl">
                  <p className="font-semibold text-slate-900">{selectedRestaurant.name}</p>
                  <p className="text-xs text-slate-500">{selectedRestaurant.restaurantId}</p>
                </div>

                {/* Commission Type & Value */}
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Default Commission <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-3">
                    <select
                      value={commissionData.commissionType}
                      onChange={e => setCommissionData({ ...commissionData, commissionType: e.target.value })}
                      className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                    >
                      <option>Percentage (%)</option>
                      <option>Fixed Amount (₹)</option>
                    </select>
                    <input 
                      type="text" 
                      value={commissionData.value}
                      onChange={e => setCommissionData({ ...commissionData, value: e.target.value })}
                      className="w-24 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" 
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                    Notes <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    value={commissionData.notes}
                    onChange={e => setCommissionData({ ...commissionData, notes: e.target.value })}
                    placeholder="Add any notes or remarks..."
                    rows={3}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 mt-6">
                  <button 
                    onClick={() => { setShowAdd(false); setSelectedRestaurant(null); }}
                    className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCreateCommission}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    Create
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
