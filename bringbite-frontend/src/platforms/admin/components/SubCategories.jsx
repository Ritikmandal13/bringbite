import React from 'react';
import { motion } from 'framer-motion';
import {
    Layers,
    Plus,
    ChevronRight,
    Search,
    Edit3,
    Trash2,
    Grid,
    Type,
    Tag,
    Archive
} from 'lucide-react';

const SubCategories = () => {
    const subCategories = [
        { id: 1, name: 'Thin Crust', parent: 'Pizza', items: 24, status: 'active' },
        { id: 2, name: 'Deep Dish', parent: 'Pizza', items: 12, status: 'active' },
        { id: 3, name: 'Whole Wheat', parent: 'Pasta', items: 8, status: 'active' },
        { id: 4, name: 'Sugar Free', parent: 'Desserts', items: 15, status: 'inactive' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Taxonomy: Sub-Categories</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Refine Item discovery with nested classification</p>
                </div>
                <button className="bg-primary text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-primary/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-primary-dark transition-all">
                    <Plus size={18} /> Define New Sub-Category
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Taxonomy Tree Feed */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search sub-categories..."
                                className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Hierarchical Map</h3>
                            <button className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Expand All</button>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {subCategories.map((sub) => (
                                <div key={sub.id} className="p-4 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between hover:bg-slate-50/50 transition-colors group gap-4 sm:gap-0">
                                    <div className="flex items-center gap-4 sm:gap-6">
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-900 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shrink-0">
                                            <Layers size={20} />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-black text-slate-900">{sub.name}</p>
                                                <div className="hidden sm:block w-1 h-1 rounded-full bg-slate-300"></div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{sub.items} Items</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Archive size={12} className="text-slate-300" />
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Part of {sub.parent}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between w-full sm:w-auto gap-4 sm:gap-4 pl-14 sm:pl-0">
                                        <div className="flex items-center gap-2 sm:pr-4 sm:border-r border-slate-100">
                                            <span className={`w-2 h-2 rounded-full ${sub.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{sub.status}</span>
                                        </div>
                                        <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                                <Edit3 size={16} />
                                            </button>
                                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Simplified Definition Panel */}
                <div className="lg:col-span-4 lg:sticky lg:top-28">
                    <div className="bg-slate-900 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-10 text-white shadow-2xl space-y-8">
                        <div>
                            <h3 className="text-xl font-black tracking-tight">Quick Definition</h3>
                            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Append a child to parent categories</p>
                        </div>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Parent Entity</label>
                                <select className="w-full bg-slate-800 border-none rounded-2xl py-4 px-6 text-sm font-bold text-white focus:ring-2 focus:ring-primary/50 outline-none">
                                    <option>Pizza</option>
                                    <option>Pasta</option>
                                    <option>Burgers</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sub-Category Name</label>
                                <input type="text" placeholder="e.g., Gluten Free" className="w-full bg-slate-800 border-none rounded-2xl py-4 px-6 text-sm font-bold text-white focus:ring-2 focus:ring-primary/50 outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Priority Weight</label>
                                <input type="number" defaultValue="1" className="w-full bg-slate-800 border-none rounded-2xl py-4 px-6 text-sm font-bold text-white focus:ring-2 focus:ring-primary/50 outline-none" />
                            </div>
                            <button className="w-full bg-primary text-white py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all">
                                Commit Definition
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SubCategories;
