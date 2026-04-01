import { useState } from 'react';
import { ArrowLeft, Search, Plus, X, Upload, Save } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  owner: string;
  address: string;
}

const MOCK_RESTAURANTS: Restaurant[] = [
  { id: 'r1', name: 'Vbj', owner: 'Prasad Kayala', address: 'Fg' },
  { id: 'r2', name: 'Anurag Kumar', owner: 'Anurag Kumar', address: '' },
  { id: 'r3', name: 'ABC', owner: 'ABC', address: '' },
  { id: 'r4', name: 'foodxyz', owner: 'paramjeet ji', address: 'indore' },
  { id: 'r5', name: 'Oi', owner: 'Ooo', address: 'Hdh' },
  { id: 'r6', name: 'Grozxy', owner: 'Nikku singh', address: '273163' },
  { id: 'r7', name: 'spicy food', owner: 'pappu ali', address: 'srinathpatty' },
  { id: 'r8', name: "Rajat's Cafe", owner: 'Rajat Gupta', address: 'Chnda wale balaji k samne' },
  { id: 'r9', name: 'Sagar Restro', owner: 'Sagar kher', address: '172, Nousrabsad' },
  { id: 'r10', name: 'dddd', owner: 'ddddd', address: 'rrgrgr' },
  { id: 'r11', name: 'Shree', owner: 'Shree', address: '' },
  { id: 'r12', name: 'Masala masala', owner: 'Kml', address: 'Ranchi' },
  { id: 'r13', name: 'KUNU DEHURI', owner: 'Kunu dehuri', address: 'Baleshwar railway station' },
  { id: 'r14', name: 'KUNU FOOD SHOP', owner: 'Kunu dehuri', address: 'Bidyaharapur basta' },
  { id: 'r15', name: 'Anirvesh', owner: 'Anirvesh reddy', address: 'Kaveya' },
  { id: 'r16', name: 'Mehek parveen', owner: 'Mehek Parvin', address: 'Suran haryana' },
  { id: 'r17', name: 'NUmber', owner: 'Arjun', address: 'nirmal' },
  { id: 'r18', name: 'Ghar ka khana', owner: 'Devesh singh', address: 'Sector 1 khera chauganpur' },
  { id: 'r19', name: 'Ak', owner: 'Ak', address: '' },
  { id: 'r20', name: 'Hfc', owner: 'Nzbzb hshsu', address: '' },
  { id: 'r21', name: 'Pintu', owner: 'Pawan Sharma', address: '' },
];

interface DishForm {
  name: string;
  description: string;
  price: string;
  category: string;
  foodType: 'veg' | 'non-veg';
  prepTime: string;
  inStock: boolean;
  recommended: boolean;
  available: boolean;
  enableVariants: boolean;
  image: File | null;
}

export default function MenuAdd() {
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDish, setShowAddDish] = useState(false);
  const [dishForm, setDishForm] = useState<DishForm>({
    name: '',
    description: '',
    price: '0',
    category: '',
    foodType: 'non-veg',
    prepTime: '',
    inStock: true,
    recommended: false,
    available: true,
    enableVariants: false,
    image: null,
  });

  const filteredRestaurants = MOCK_RESTAURANTS.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.owner.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveDish = () => {
    // Save dish logic here
    setShowAddDish(false);
    setDishForm({
      name: '',
      description: '',
      price: '0',
      category: '',
      foodType: 'non-veg',
      prepTime: '',
      inStock: true,
      recommended: false,
      available: true,
      enableVariants: false,
      image: null,
    });
  };

  // Restaurant Selection View
  if (!selectedRestaurant) {
    return (
      <div className="space-y-6">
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
            {filteredRestaurants.map((restaurant) => (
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
            ))}
          </div>

          {filteredRestaurants.length === 0 && (
            <p className="text-center text-slate-400 py-8">No restaurants found</p>
          )}
        </div>
      </div>
    );
  }

  // Menu Management View
  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => setSelectedRestaurant(null)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="text-sm font-medium">Back to Restaurants</span>
      </button>

      {/* Menu Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">
          Menu for {selectedRestaurant.name}
        </h2>

        {/* Empty State */}
        <div className="text-center py-12">
          <p className="text-slate-500 mb-2">No menu sections found</p>
          <p className="text-sm text-slate-400 mb-6">Menu will be created when you add the first dish</p>
          <button 
            onClick={() => setShowAddDish(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus size={18} />
            Add First Dish
          </button>
        </div>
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
                      value={dishForm.foodType}
                      onChange={e => setDishForm(p => ({ ...p, foodType: e.target.value as 'veg' | 'non-veg' }))}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                    >
                      <option value="non-veg">Non-Veg</option>
                      <option value="veg">Veg</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Preparation Time */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Preparation Time</h3>
                <select
                  value={dishForm.prepTime}
                  onChange={e => setDishForm(p => ({ ...p, prepTime: e.target.value }))}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="">Select timing</option>
                  <option value="10-15">10-15 mins</option>
                  <option value="15-20">15-20 mins</option>
                  <option value="20-30">20-30 mins</option>
                  <option value="30-45">30-45 mins</option>
                  <option value="45-60">45-60 mins</option>
                </select>
              </div>

              {/* Settings */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Settings</h3>
                <div className="space-y-4">
                  {/* Stock */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">Stock</p>
                      <p className="text-sm text-slate-500">{dishForm.inStock ? 'In Stock' : 'Out of Stock'}</p>
                    </div>
                    <button
                      onClick={() => setDishForm(p => ({ ...p, inStock: !p.inStock }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${dishForm.inStock ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dishForm.inStock ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>

                  {/* Recommended */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">Recommended</p>
                      <p className="text-sm text-slate-500">Show as recommended dish</p>
                    </div>
                    <button
                      onClick={() => setDishForm(p => ({ ...p, recommended: !p.recommended }))}
                      className={`relative w-12 h-6 rounded-full transition-colors ${dishForm.recommended ? 'bg-blue-600' : 'bg-slate-300'}`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dishForm.recommended ? 'translate-x-6' : 'translate-x-0.5'}`} />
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
                  value={dishForm.category}
                  onChange={e => setDishForm(p => ({ ...p, category: e.target.value }))}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="">Select Category</option>
                  <option value="starters">Starters</option>
                  <option value="main-course">Main Course</option>
                  <option value="biryani">Biryani</option>
                  <option value="desserts">Desserts</option>
                  <option value="beverages">Beverages</option>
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
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                <Save size={18} />
                Save Dish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
