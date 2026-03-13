import React from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Filter,
    Download,
    Edit3,
    Trash2,
    Eye,
    Star,
    ChefHat,
    Utensils,
    PieChart,
    ChevronRight,
    Search as SearchIcon
} from 'lucide-react';

const FoodList = () => {
    const foods = [
        { id: 1, name: 'Margherita Pizza', category: 'Pizza', price: 299, orders: 1240, rating: 4.8, status: 'active', restaurant: 'Café Monarch', image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=800&auto=format&fit=crop' },
        { id: 2, name: 'Truffle Pasta', category: 'Pasta', price: 450, orders: 856, rating: 4.9, status: 'active', restaurant: 'The Gourmet', image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=800&auto=format&fit=crop' },
        { id: 3, name: 'Veg Burger', category: 'Burger', price: 180, orders: 2130, rating: 4.5, status: 'active', restaurant: 'Spicy Delight', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop' },
        { id: 4, name: 'Dragon Sushi', category: 'Chinese', price: 540, orders: 420, rating: 4.7, status: 'inactive', restaurant: 'Zen Kitchen', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=800&auto=format&fit=crop' }
    ];

    return (
        <div className="max-w-[1600px] mx-auto space-y-8">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Food Inventory</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Global catalog management & insights</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-white p-3.5 rounded-2xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors shadow-sm">
                        <Download size={20} />
                    </button>
                    <button className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg shadow-slate-900/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                        <Utensils size={18} /> Bulk Import
                    </button>
                </div>
            </div>

            {/* Quick Filter Tiles */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {['All Items', 'Best Sellers', 'New Arrivals', 'Vegetarian', 'Non-Veg', 'Out of Stock'].map((filter, idx) => (
                    <button key={idx} className={`p-4 rounded-[2rem] border transition-all duration-300 text-center ${idx === 0 ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200 shadow-sm'}`}>
                        <span className="text-[10px] font-black uppercase tracking-widest">{filter}</span>
                    </button>
                ))}
            </div>

            {/* Content Controls */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-4 shadow-sm">
                <div className="relative flex-1 min-w-[300px] group">
                    <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search items, categories, or restaurants..."
                        className="w-full bg-slate-50 border-none rounded-xl py-4 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                </div>
                <div className="flex gap-3">
                    <select className="bg-slate-50 border-none rounded-xl py-4 px-6 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none">
                        <option>All Restaurants</option>
                    </select>
                    <button className="bg-slate-900 text-white px-6 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-slate-900/10">Apply Filters</button>
                </div>
            </div>

            {/* Datatable */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Dish Branding</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Merchant Context</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Economics</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Control</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {foods.map((food) => (
                            <tr key={food.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-10 py-8">
                                    <div className="flex items-center gap-5">
                                        <div className="w-16 h-16 bg-slate-50 rounded-[1.5rem] flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform duration-500 shadow-sm">
                                            <img src={food.image} alt={food.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 leading-tight">{food.name}</p>
                                            <div className="flex items-center gap-2 mt-1.5">
                                                <Star size={12} className="fill-amber-400 text-amber-400" />
                                                <span className="text-[10px] font-black text-slate-900">{food.rating}</span>
                                                <span className="w-1 h-1 rounded-full bg-slate-300 mx-1"></span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{food.category}</span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <div className="flex flex-col gap-1">
                                        <p className="text-xs font-black text-slate-900">{food.restaurant}</p>
                                        <div className="flex items-center gap-1.5">
                                            <PieChart size={12} className="text-indigo-500" />
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{food.orders.toLocaleString()} Global Orders</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <div className="flex flex-col gap-1">
                                        <p className="text-lg font-black text-slate-900">₹{food.price}</p>
                                        <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">+12% Price Growth</p>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <div className="flex justify-center">
                                        <label className="relative inline-flex items-center cursor-pointer group/toggle">
                                            <input type="checkbox" checked={food.status === 'active'} className="sr-only peer" />
                                            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-7 after:transition-all peer-checked:bg-emerald-500 shadow-inner"></div>
                                        </label>
                                    </div>
                                </td>
                                <td className="px-10 py-8 text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        <button className="p-3 bg-slate-50 text-slate-300 hover:bg-white hover:text-indigo-600 rounded-2xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                            <Edit3 size={18} />
                                        </button>
                                        <button className="p-3 bg-slate-50 text-slate-300 hover:bg-white hover:text-rose-500 rounded-2xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination / View Controls */}
            <div className="flex items-center justify-between px-10 pb-20">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Displaying 4/1,240 items</p>
                <div className="flex gap-2">
                    <button className="px-8 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">Prev</button>
                    <button className="px-8 py-3 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10">Next</button>
                </div>
            </div>
        </div>
    );
};

export default FoodList;
