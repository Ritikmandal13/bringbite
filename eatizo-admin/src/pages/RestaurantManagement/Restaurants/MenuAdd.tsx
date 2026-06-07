import { useState, useEffect } from 'react';
import { ArrowLeft, Search, Plus, X, Upload, Save, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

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

interface Restaurant {
  id: string;
  name: string;
  owner: string;
  address: string;
  city?: string;
  status?: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  veg: boolean;
  available: boolean;
  popular: boolean;
  categories: Category;
}

interface DishForm {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  veg: boolean;
  popular: boolean;
  available: boolean;
  enableVariants: boolean;
  image: File | null;
}

export default function MenuAdd() {
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDish, setShowAddDish] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [dishForm, setDishForm] = useState<DishForm>({
    name: '',
    description: '',
    price: '0',
    categoryId: '',
    veg: true,
    popular: false,
    available: true,
    enableVariants: false,
    image: null,
  });

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const resetForm = () => {
    setDishForm({
      name: '',
      description: '',
      price: '0',
      categoryId: '',
      veg: true,
      popular: false,
      available: true,
      enableVariants: false,
      image: null,
    });
  };

  // Fetch APPROVED restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await apiRequest('/api/admin/restaurants?status=APPROVED');
        if (response.success && response.data?.restaurants) {
          const mapped = response.data.restaurants.map((r: any) => ({
            id: r.id,
            name: r.businessName,
            owner: r.ownerName,
            address: r.address || '',
            city: r.city || '',
            status: r.status,
          }));
          setRestaurants(mapped);
        }
      } catch (error) {
        console.error('Failed to fetch restaurants:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  // Fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiRequest('/api/admin/categories');
        if (response.success) setCategories(response.data);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch menu items when restaurant is selected
  useEffect(() => {
    if (!selectedRestaurant) return;
    const fetchMenu = async () => {
      setMenuLoading(true);
      try {
        const response = await apiRequest(`/api/admin/restaurants/${selectedRestaurant.id}/menu`);
        if (response.success) setMenuItems(response.data);
      } catch (error) {
        console.error('Failed to fetch menu:', error);
      } finally {
        setMenuLoading(false);
      }
    };
    fetchMenu();
  }, [selectedRestaurant]);

  const filteredRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveDish = async () => {
    if (!selectedRestaurant) return;
    if (!dishForm.name.trim()) { showToast('error', 'Dish name is required'); return; }
    if (!dishForm.categoryId) { showToast('error', 'Please select a category'); return; }
    const price = parseFloat(dishForm.price);
    if (isNaN(price) || price < 0) { showToast('error', 'Enter a valid price'); return; }

    setSaving(true);
    try {
      const response = await apiRequest(`/api/admin/restaurants/${selectedRestaurant.id}/menu`, {
        method: 'POST',
        body: JSON.stringify({
          name: dishForm.name.trim(),
          description: dishForm.description.trim(),
          price,
          categoryId: dishForm.categoryId,
          veg: dishForm.veg,
          popular: dishForm.popular,
          available: dishForm.available,
        }),
      });
      if (response.success) {
        setMenuItems(prev => [response.data, ...prev]);
        showToast('success', 'Dish added successfully');
        setShowAddDish(false);
        resetForm();
      }
    } catch (error: any) {
      showToast('error', error.message || 'Failed to save dish');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!selectedRestaurant) return;
    try {
      await apiRequest(`/api/admin/restaurants/${selectedRestaurant.id}/menu/${itemId}`, { method: 'DELETE' });
      setMenuItems(prev => prev.filter(i => i.id !== itemId));
      showToast('success', 'Dish deleted');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to delete dish');
    }
  };

  // Restaurant Selection View
  if (!selectedRestaurant) {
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
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Menu Add</h1>
          <p className="text-slate-500 mt-1">Add dishes to restaurant menus</p>
        </div>

        {/* Select Restaurant Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Select Restaurant</h2>
          
          {/* Search */}
          <div className="relative mb-6">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search restaurants..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400"
            />
          </div>

          {/* Restaurant Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto">
            {loading ? (
              <div className="col-span-full flex items-center justify-center py-12">
                <Loader2 size={24} className="animate-spin text-blue-600" />
                <span className="ml-2 text-slate-500">Loading restaurants...</span>
              </div>
            ) : (
              filteredRestaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                onClick={() => setSelectedRestaurant(restaurant)}
                className="text-left p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-colors"
              >
                <h3 className="font-semibold text-slate-900">{restaurant.name}</h3>
                <p className="text-sm text-slate-500 mt-1">Owner: {restaurant.owner}</p>
                {restaurant.address && (
                  <p className="text-sm text-slate-400 mt-0.5">{restaurant.address}</p>
                )}
              </button>
              ))
            )}
          </div>

          {!loading && filteredRestaurants.length === 0 && (
            <p className="text-center text-slate-400 py-8">No restaurants found</p>
          )}
        </div>
      </div>
    );
  }

  // Menu Management View
  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          {toast.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Back Button */}
      <button
        onClick={() => { setSelectedRestaurant(null); setMenuItems([]); }}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="text-sm font-medium">Back to Restaurants</span>
      </button>

      {/* Menu Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Menu for {selectedRestaurant.name}
          </h2>
          <button
            onClick={() => setShowAddDish(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus size={16} />
            Add Dish
          </button>
        </div>

        {menuLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-blue-600" />
            <span className="ml-2 text-slate-500">Loading menu...</span>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-500 mb-2">No menu items yet</p>
            <p className="text-sm text-slate-400 mb-6">Add the first dish to get started</p>
            <button
              onClick={() => setShowAddDish(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
            >
              <Plus size={18} />
              Add First Dish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map(item => (
              <div key={item.id} className="border border-slate-200 rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${item.veg ? 'border-emerald-500 bg-emerald-500' : 'border-red-500 bg-red-500'}`} />
                      <h3 className="font-semibold text-slate-900 text-sm">{item.name}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 ml-5">{item.categories?.name}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
                {item.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                )}
                <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
                  <span className="font-bold text-slate-900">₹{item.price}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.available ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                    {item.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Dish Modal */}
      {showAddDish && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">Add Dish</h2>
              <button 
                onClick={() => setShowAddDish(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Enable Variants Toggle */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                  <p className="font-medium text-slate-900">Enable Variants</p>
                  <p className="text-sm text-slate-500">Add multiple sizes/prices (e.g., Small, Medium, Large)</p>
                </div>
                <button
                  onClick={() => setDishForm(p => ({ ...p, enableVariants: !p.enableVariants }))}
                  className={`relative w-12 h-6 rounded-full transition-colors ${dishForm.enableVariants ? 'bg-blue-600' : 'bg-slate-300'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dishForm.enableVariants ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {/* Price & Food Type */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Price & Food Type</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                      Price (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={dishForm.price}
                      onChange={e => setDishForm(p => ({ ...p, price: e.target.value }))}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">Food Type</label>
                    <select
                      value={dishForm.veg ? 'veg' : 'non-veg'}
                      onChange={e => setDishForm(p => ({ ...p, veg: e.target.value === 'veg' }))}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                    >
                      <option value="veg">Veg</option>
                      <option value="non-veg">Non-Veg</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Preparation Time - removed, not in schema */}

              {/* Settings */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Settings</h3>
                <div className="space-y-4">
                  {/* Popular */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">Popular</p>
                      <p className="text-sm text-slate-500">Show as popular/recommended dish</p>
                    </div>
                    <button
                      onClick={() => setDishForm(p => ({ ...p, popular: !p.popular }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${dishForm.popular ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dishForm.popular ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>

                  {/* Available */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">Available</p>
                      <p className="text-sm text-slate-500">Make dish available for ordering</p>
                    </div>
                    <button
                      onClick={() => setDishForm(p => ({ ...p, available: !p.available }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${dishForm.available ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dishForm.available ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Category */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Category</h3>
                <select
                  value={dishForm.categoryId}
                  onChange={e => setDishForm(p => ({ ...p, categoryId: e.target.value }))}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Basic Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">
                      Dish Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={dishForm.name}
                      onChange={e => setDishForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="Enter dish name"
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-1.5 block">Item Description</label>
                    <textarea
                      value={dishForm.description}
                      onChange={e => setDishForm(p => ({ ...p, description: e.target.value }))}
                      placeholder="Describe the dish..."
                      rows={3}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Image */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Image</h3>
                <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors">
                  <Upload size={18} />
                  Upload Image
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button 
                onClick={() => setShowAddDish(false)}
                className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveDish}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-sm font-medium transition-colors"
              >
                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {saving ? 'Saving...' : 'Save Dish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
