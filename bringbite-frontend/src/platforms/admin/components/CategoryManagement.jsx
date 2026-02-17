import React from 'react';
import { motion } from 'framer-motion';
import {
    PieChart,
    Search,
    Edit3,
    Trash2,
    ChevronRight,
    Plus,
    Eye,
    Star,
    ArrowUpRight,
    TrendingUp,
    ChefHat,
    Utensils
} from 'lucide-react';

const CategoryManagement = () => {
    const categories = [
        { id: 1, name: 'Pizza', Slug: 'pizza', restaurants: 42, tax: '5%', status: 'active', priority: 1, icon: '🍕' },
        { id: 2, name: 'Burger', Slug: 'burger', restaurants: 38, tax: '5%', status: 'active', priority: 2, icon: '🍔' },
        { id: 3, name: 'South Indian', Slug: 'south-indian', restaurants: 25, tax: '12%', status: 'active', priority: 3, icon: '🥘' },
        { id: 4, name: 'Chinese', Slug: 'chinese', restaurants: 56, tax: '12%', status: 'active', priority: 4, icon: '🥢' },
        { id: 5, name: 'Desserts', Slug: 'desserts', restaurants: 18, tax: '18%', status: 'inactive', priority: 5, icon: '🍰' }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Cuisine & Categories</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Configure the platform's food taxonomy and tax rules</p>
                </div>
                <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest">
                    <Plus size={18} /> Add New Category
                </button>
            </div>

            {/* Quick Insights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    { label: 'Most Popular', value: 'Pizza', detail: '42% of total orders', color: 'text-orange-600', bg: 'bg-orange-50', icon: Utensils, circleColor: 'bg-orange-600' },
                    { label: 'Highest Growth', value: 'Chinese', detail: '+18% this week', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: TrendingUp, circleColor: 'bg-indigo-600' },
                    { label: 'Total Active', value: '24 Categories', detail: 'Across 500+ vendors', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: ChefHat, circleColor: 'bg-emerald-600' }
                ].map((stat, idx) => (
                    <motion.div
                        key={idx}
                        whileHover={{ y: -5 }}
                        className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 relative overflow-hidden group ${idx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
                    >
                        <div className={`absolute -right-6 -bottom-6 w-24 h-24 ${stat.circleColor} opacity-[0.03] rounded-full group-hover:scale-110 transition-transform`}></div>
                        <div className={`w-12 h-12 md:w-14 md:h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center relative z-10 shadow-sm shrink-0`}>
                            {stat.icon && <stat.icon size={22} className="md:w-6 md:h-6" />}
                        </div>
                        <div className="relative z-10 overflow-hidden">
                            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-0.5 md:mb-1">{stat.label}</p>
                            <h4 className="text-lg md:text-xl font-black text-slate-900 truncate">{stat.value}</h4>
                            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 md:mt-1 truncate">{stat.detail}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Side - Pushed to bottom on mobile, but better above list for "Quick Add" */}
                <div className="lg:col-span-1 order-2 lg:order-1">
                    <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm lg:sticky lg:top-28">
                        <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                            <Plus size={20} className="text-primary" /> Quick Add Category
                        </h3>
                        <div className="space-y-4 md:space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category Name</label>
                                <input type="text" placeholder="e.g., Italian" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Display Icon (Emoji)</label>
                                <input type="text" placeholder="🍕" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">TAX / VAT (%)</label>
                                <input type="number" placeholder="5" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none" />
                            </div>
                            <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 active:scale-95 transition-transform">
                                Save Category
                            </button>
                        </div>
                    </div>
                </div>

                {/* List Side */}
                <div className="lg:col-span-2 space-y-4 md:space-y-6 order-1 lg:order-2">
                    <div className="bg-white p-3 md:p-4 rounded-2xl md:rounded-[1.5rem] border border-slate-200">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search categories..."
                                className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        {/* Desktop Table View */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Category</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Stats</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Priority</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {categories.map((cat) => (
                                        <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                                        {cat.icon}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{cat.name}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">/{cat.Slug}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 font-medium">
                                                <div className="space-y-0.5">
                                                    <p className="text-xs font-black text-slate-900">{cat.restaurants} Restaurants</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tax: {cat.tax}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 text-center">
                                                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black">
                                                    Level {cat.priority}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2 text-slate-400">
                                                    <button className="p-2.5 hover:bg-slate-100 rounded-xl hover:text-primary transition-all">
                                                        <Edit3 size={18} />
                                                    </button>
                                                    <button className="p-2.5 hover:bg-rose-50 rounded-xl hover:text-rose-500 transition-all">
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="md:hidden divide-y divide-slate-100">
                            {categories.map((cat) => (
                                <div key={cat.id} className="p-5 space-y-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl">
                                                {cat.icon}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-900">{cat.name}</h4>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">/{cat.Slug}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <button className="p-2 text-slate-400 hover:text-primary transition-colors">
                                                <Edit3 size={16} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between py-3 border-y border-slate-50">
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Active Vendors</p>
                                            <p className="text-sm font-black text-slate-900">{cat.restaurants}</p>
                                        </div>
                                        <div className="text-right space-y-1">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tax Rule</p>
                                            <p className="text-sm font-black text-slate-900">{cat.tax}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${cat.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                            {cat.status}
                                        </span>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Priority {cat.priority}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};



export default CategoryManagement;
