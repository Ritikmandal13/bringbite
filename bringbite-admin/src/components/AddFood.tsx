import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    Save,
    Image as ImageIcon,
    Utensils,
    Clock,
    Flame,
    Trash2,
    DollarSign,
    Layers,
    Tag,
    Info,
    Check
} from 'lucide-react';

const AddFood = () => {
    const [addons, setAddons] = useState([{ name: '', price: '' }]);

    const addAddonField = () => setAddons([...addons, { name: '', price: '' }]);
    const removeAddonField = (index) => setAddons(addons.filter((_, i) => i !== index));

    return (
        <div className="max-w-[1400px] mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Add New Dish</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Create a culinary masterpiece for the platform</p>
                </div>
                <div className="flex gap-4">
                    <button className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all">
                        Discard
                    </button>
                    <button className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg shadow-slate-900/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                        <Save size={18} /> Save Item
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Visuals & Branding */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Dish Showcase Image</label>
                        <div className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-8 text-center group hover:border-primary/50 transition-colors cursor-pointer relative overflow-hidden">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                <ImageIcon className="text-slate-400" size={32} />
                            </div>
                            <p className="text-xs font-black text-slate-900 leading-tight">Click to upload photo</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Resolution: 800x800px</p>
                        </div>

                        <div className="space-y-4 pt-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-emerald-100 hover:bg-emerald-50 transition-all cursor-pointer group">
                                <span className="text-xs font-black text-slate-900 uppercase tracking-widest">Vegetarian</span>
                                <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-emerald-500 flex items-center justify-center">
                                    <Check size={14} className="text-emerald-500 opacity-0 group-hover:opacity-100" />
                                </div>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-rose-100 hover:bg-rose-50 transition-all cursor-pointer group">
                                <span className="text-xs font-black text-slate-900 uppercase tracking-widest">Best Seller Icon</span>
                                <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-rose-500 flex items-center justify-center">
                                    <Tag size={12} className="text-rose-500 opacity-0 group-hover:opacity-100" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Health Information</h4>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Calories (kcal)</label>
                                <input type="number" placeholder="450" className="w-full bg-slate-50 border-none rounded-2xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Preparation Time (min)</label>
                                <div className="flex gap-4">
                                    <input type="number" placeholder="15" className="flex-1 bg-slate-50 border-none rounded-2xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                                    <div className="w-12 h-11 bg-slate-100 rounded-xl flex items-center justify-center">
                                        <Clock size={18} className="text-slate-400" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Content & Options */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Basic Info */}
                    <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-10">
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2 col-span-1 md:col-span-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Dish Name</label>
                                <input type="text" placeholder="e.g., Truffle Infused Wild Mushroom Pasta" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Parent Category</label>
                                <select className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
                                    <option>Pasta</option>
                                    <option>Pizza</option>
                                    <option>Burgers</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Base Price (₹)</label>
                                <input type="number" placeholder="299" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-primary/20" />
                            </div>
                            <div className="space-y-2 col-span-1 md:col-span-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Short Description</label>
                                <textarea rows="3" placeholder="Tell the customers something delicious about this dish..." className="w-full bg-slate-50 border-none rounded-3xl py-4 px-6 text-sm font-medium focus:ring-2 focus:ring-primary/20 resize-none"></textarea>
                            </div>
                        </section>

                        {/* Addons Manager */}
                        <section>
                            <div className="flex items-center justify-between mb-8">
                                <h4 className="text-lg font-black text-slate-900 flex items-center gap-3">
                                    <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
                                    Variants & Addons
                                </h4>
                                <button
                                    onClick={addAddonField}
                                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 px-4 py-2 rounded-xl transition-all"
                                >
                                    + Add Option
                                </button>
                            </div>
                            <div className="space-y-4">
                                {addons.map((addon, idx) => (
                                    <div key={idx} className="flex gap-4 group">
                                        <div className="flex-1">
                                            <input type="text" placeholder="Add-on Name (e.g., Extra Cheese)" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-indigo-100" />
                                        </div>
                                        <div className="w-32 relative">
                                            <input type="number" placeholder="Price" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-indigo-100" />
                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300">₹</span>
                                        </div>
                                        <button
                                            onClick={() => removeAddonField(idx)}
                                            className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 hover:bg-rose-50 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddFood;
