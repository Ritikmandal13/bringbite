import React from 'react';
import { motion } from 'framer-motion';
import {
    Utensils,
    Plus,
    Search,
    Edit3,
    Trash2,
    Globe,
    Star,
    ChefHat
} from 'lucide-react';

const Cuisines = () => {
    const cuisines = [
        { id: 1, name: 'North Indian', status: 'active', restaurants: 245, growth: '+15%' },
        { id: 2, name: 'Italian', status: 'active', restaurants: 182, growth: '+8%' },
        { id: 3, name: 'Chinese', status: 'active', restaurants: 120, growth: '+22%' },
        { id: 4, name: 'Mexican', status: 'inactive', restaurants: 45, growth: '-2%' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Cuisine Intelligence</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage global flavor profiles & restaurant tags</p>
                </div>
                <button className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-slate-900/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                    <Plus size={18} /> Register New Cuisine
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search cuisines..."
                                className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-slate-200 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[600px]">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Cuisine Name</th>
                                        <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Merchant Count</th>
                                        <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Demand Index</th>
                                        <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {cuisines.map((cuisine) => (
                                        <tr key={cuisine.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center">
                                                        <Globe size={20} />
                                                    </div>
                                                    <p className="text-sm font-black text-slate-900">{cuisine.name}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 font-bold text-slate-900 text-sm">{cuisine.restaurants} Vendors</td>
                                            <td className="px-6 py-6">
                                                <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${cuisine.growth.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                    {cuisine.growth}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button className="p-2.5 bg-slate-100 text-slate-400 hover:text-slate-900 rounded-xl transition-all"><Edit3 size={16} /></button>
                                                    <button className="p-2.5 bg-rose-50 text-rose-400 hover:text-rose-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 transition-all">
                    <div className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-xl space-y-6 md:space-y-8">
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Cuisine Assets</h3>
                        <div className="aspect-square bg-slate-50 rounded-[2rem] md:rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-4 md:p-8 text-center group cursor-pointer hover:border-primary/50 transition-all">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4">
                                <ChefHat className="text-slate-300" size={32} />
                            </div>
                            <p className="text-xs font-black text-slate-900">Upload Icon Overlay</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Vector / Transparent PNG</p>
                        </div>
                        <input type="text" placeholder="Flavor Label (e.g., Thai)" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-slate-200 outline-none" />
                        <button className="w-full bg-primary text-white py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20">Commit Cuisine</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cuisines;
