import React from 'react';
import { motion } from 'framer-motion';
import {
    Image as ImageIcon,
    Plus,
    Search,
    Edit3,
    Trash2,
    ExternalLink,
    Layers,
    Type
} from 'lucide-react';

const Banners = () => {
    const banners = [
        { id: 1, title: 'Summer Feast 50% Off', placement: 'Main Slider', clicks: 4200, status: 'active' },
        { id: 2, code: 'Free Delivery Weekend', placement: 'Popup Modal', clicks: 850, status: 'inactive' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Visual Merchandising</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage high-impact app banners & carousels</p>
                </div>
                <button className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-slate-900/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">
                    <Plus size={18} /> Design New Banner
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-10">
                {banners.map((banner) => (
                    <div key={banner.id} className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden group">
                        <div className="aspect-[21/9] bg-slate-100 flex items-center justify-center text-slate-300 relative overflow-hidden">
                            <ImageIcon size={48} className="relative z-10" />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent"></div>
                        </div>
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h4 className="text-sm font-black text-slate-900">{banner.title || 'Untitled Banner'}</h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Section: {banner.placement}</p>
                                </div>
                                <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${banner.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                                    {banner.status}
                                </div>
                            </div>
                            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-black text-slate-900">{banner.clicks.toLocaleString()} Engagements</span>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"><Edit3 size={16} /></button>
                                    <button className="p-2.5 bg-rose-50 text-rose-400 hover:text-rose-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Banners;
