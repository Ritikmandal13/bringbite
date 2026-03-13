import React from 'react';
import { motion } from 'framer-motion';
import {
    Zap,
    Plus,
    Search,
    Edit3,
    Trash2,
    Layers,
    Tag,
    Info,
    CheckCircle2
} from 'lucide-react';

const Addons = () => {
    const addons = [
        { id: 1, name: 'Extra Cheese', price: 40, category: 'Toppings', usage: 1240, status: 'active' },
        { id: 2, name: 'Truffle Oil Drizzle', price: 99, category: 'Premium', usage: 456, status: 'active' },
        { id: 3, name: 'Avocado Slice', price: 60, category: 'Healthy Additions', usage: 890, status: 'inactive' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Addon Ecosystem</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Configure global upsell items and modifications</p>
                </div>
                <button className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-slate-900/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                    <Plus size={18} /> Add New Global Addon
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* List Side */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search addons by name or category..."
                                className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Addon Identity</th>
                                    <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Pricing</th>
                                    <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Platform Usage</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {addons.map((addon) => (
                                    <tr key={addon.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
                                                    <Zap size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900">{addon.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{addon.category}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 font-black text-slate-900 text-sm">₹{addon.price}</td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${addon.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{addon.usage.toLocaleString()} Attached</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2.5 bg-slate-100 text-slate-400 hover:text-slate-900 rounded-xl transition-all">
                                                    <Edit3 size={16} />
                                                </button>
                                                <button className="p-2.5 bg-rose-50 text-rose-400 hover:text-rose-500 rounded-xl transition-all">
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

                {/* Form Side */}
                <div className="lg:col-span-4">
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm sticky top-28 space-y-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Create Addon</h3>
                            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Definition for multiple dishes</p>
                        </div>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Display Label</label>
                                <input type="text" placeholder="e.g., Jalapenos" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Base Surcharge (₹)</label>
                                <input type="number" placeholder="20" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Logic Group</label>
                                <select className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
                                    <option>Toppings</option>
                                    <option>Extra Sauces</option>
                                    <option>Premium Sides</option>
                                </select>
                            </div>
                            <button className="w-full bg-slate-900 text-white py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-slate-800 transition-all">
                                Save Addon
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Addons;
