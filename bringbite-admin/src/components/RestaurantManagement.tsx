import React from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Download, Eye, Power, Edit3, MapPin, ChefHat, Star, Store, Plus, Clock } from 'lucide-react';

const RestaurantManagement = () => {
    const restaurants = [
        { id: 1, name: 'Café Monarch', owner: 'Aditi Verma', zone: 'South Extension', cuisine: 'Italian', status: 'active', rating: 4.8, orders: 1240 },
        { id: 2, name: 'The Green Kitchen', owner: 'Vikram Singh', zone: 'Noida Sector 62', cuisine: 'Healthy', status: 'active', rating: 4.5, orders: 856 },
        { id: 3, name: 'Spicy Delight', owner: 'Ananya Iyer', zone: 'Gurgaon Ph 3', cuisine: 'Indian', status: 'inactive', rating: 4.2, orders: 2130 }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Restaurant Management</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage vendors, zones, and cuisines</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 hover:shadow-xl transition-all text-sm uppercase tracking-widest">
                        Add New Restaurant
                    </button>
                    <button className="bg-white p-3 rounded-2xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors">
                        <Download size={20} />
                    </button>
                </div>
            </div>

            {/* List Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    { label: 'Total Restaurants', value: '482', color: 'bg-indigo-600', textColor: 'text-indigo-600', icon: Store },
                    { label: 'Active Now', value: '312', color: 'bg-emerald-600', textColor: 'text-emerald-600', icon: ChefHat },
                    { label: 'Pending Requests', value: '18', color: 'bg-orange-500', textColor: 'text-orange-500', icon: Clock }
                ].map((stat, idx) => (
                    <motion.div
                        key={idx}
                        whileHover={{ y: -5 }}
                        className={`bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between relative overflow-hidden group ${idx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
                    >
                        <div className={`absolute -right-6 -bottom-6 w-24 h-24 ${stat.color} opacity-[0.03] rounded-full group-hover:scale-110 transition-transform`}></div>
                        <div className="relative z-10">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">{stat.label}</p>
                            <h4 className={`text-3xl font-black ${stat.textColor}`}>{stat.value}</h4>
                        </div>
                        <div className={`w-12 h-12 ${stat.color} bg-opacity-10 rounded-2xl flex items-center justify-center relative z-10`}>
                            <stat.icon className={stat.textColor} size={24} />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[280px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by restaurant name, owner, or zone..."
                        className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <select className="flex-1 sm:flex-none bg-slate-50 border-none rounded-xl py-3 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none">
                        <option>All Zones</option>
                    </select>
                    <select className="flex-1 sm:flex-none bg-slate-50 border-none rounded-xl py-3 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none">
                        <option>All Cuisines</option>
                    </select>
                    <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border border-transparent">
                        <Filter size={20} className="text-slate-400" />
                    </button>
                </div>
            </div>

            {/* Custom List (Responsive) */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Restaurant Info</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Zone & Owner</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Performance</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {restaurants.map((res) => (
                                <tr key={res.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center relative shadow-sm">
                                                <ChefHat className="text-slate-400" size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{res.name}</p>
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{res.cuisine}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 font-medium">
                                        <div className="flex flex-col gap-1">
                                            <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                                                <MapPin size={12} className="text-slate-400" /> {res.zone}
                                            </p>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-4">{res.owner}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1">
                                                <Star size={14} className="fill-amber-400 text-amber-400" />
                                                <span className="text-xs font-black text-slate-900">{res.rating}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{res.orders.toLocaleString()} orders</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <div className="flex items-center justify-center h-full">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" checked={res.status === 'active'} className="sr-only peer" />
                                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                            </label>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-indigo-600 transition-all">
                                                <Eye size={18} />
                                            </button>
                                            <button className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-primary transition-all">
                                                <Edit3 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile/Tablet Card View */}
                <div className="lg:hidden divide-y divide-slate-100">
                    {restaurants.map((res) => (
                        <div key={res.id} className="p-6 space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                                    <ChefHat size={32} />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-black text-slate-900 leading-tight">{res.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-0.5 rounded-md">
                                            {res.cuisine}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <Star size={12} className="fill-amber-400 text-amber-400" />
                                            <span className="text-xs font-black text-slate-900">{res.rating}</span>
                                        </div>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                    <input type="checkbox" checked={res.status === 'active'} className="sr-only peer" />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Owner</p>
                                    <p className="text-sm font-black text-slate-900">{res.owner}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Zone</p>
                                    <div className="flex items-center gap-1">
                                        <MapPin size={12} className="text-slate-400" />
                                        <p className="text-sm font-black text-slate-900">{res.zone}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2">
                                    <Eye size={16} /> Manage
                                </button>
                                <button className="bg-white border border-slate-200 p-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
                                    <Edit3 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RestaurantManagement;
