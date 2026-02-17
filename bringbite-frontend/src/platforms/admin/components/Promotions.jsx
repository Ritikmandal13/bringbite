import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Tag,
    Image as ImageIcon,
    Plus,
    Trash2,
    Edit3,
    Search,
    Calendar,
    ChevronRight,
    Megaphone,
    Percent,
    Ticket,
    CheckCircle2,
    XCircle,
    Copy,
    TrendingUp,
    User
} from 'lucide-react';

const Promotions = () => {
    const [activeTab, setActiveTab] = useState('Coupons');

    const coupons = [
        { id: 'CPN-10', code: 'WELCOME50', discount: '50% OFF', type: 'Percentage', minOrder: 200, maxDiscount: 100, expiry: '30 Jan 2026', usage: '1.2k', status: 'active' },
        { id: 'CPN-11', code: 'BRINGBITE20', discount: '₹100 OFF', type: 'Fixed', minOrder: 500, maxDiscount: 100, expiry: '25 Jan 2026', usage: '840', status: 'active' },
        { id: 'CPN-12', code: 'FESTIVE30', discount: '30% OFF', type: 'Percentage', minOrder: 300, maxDiscount: 150, expiry: '15 Jan 2026', usage: '2.5k', status: 'expired' }
    ];

    const campaigns = [
        { id: 'CMP-01', title: 'Winter Food Festival', banner: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=600&auto=format&fit=crop', activeZones: 'All Delhi', duration: '15-30 Jan', status: 'active' },
        { id: 'CMP-02', title: 'Midnight Cravings', banner: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=600&auto=format&fit=crop', activeZones: 'Noida, Gurgaon', duration: 'Ongoing', status: 'active' }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Promotional Command</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Configure coupons, campaigns, and display banners</p>
                </div>
                <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-primary/90 transition-all">
                    <Plus size={18} /> {activeTab === 'Coupons' ? 'Create New Coupon' : 'New Campaign'}
                </button>
            </div>

            {/* Strategy Tabs */}
            <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
                {['Coupons', 'Campaigns', 'Banners', 'Push Notifications'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab
                            ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-8 space-y-6">
                    {activeTab === 'Coupons' && (
                        <div className="space-y-4">
                            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200">
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search coupons by code..."
                                        className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {coupons.map((coupon) => (
                                    <motion.div
                                        key={coupon.id}
                                        whileHover={{ y: -5 }}
                                        className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
                                    >
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>

                                        <div className="flex justify-between items-start mb-6">
                                            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                                                <Ticket size={24} />
                                            </div>
                                            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${coupon.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                                                }`}>
                                                {coupon.status === 'active' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                                {coupon.status}
                                            </div>
                                        </div>

                                        <div className="mb-8">
                                            <h3 className="text-3xl font-black text-slate-900 group-hover:text-primary transition-colors">{coupon.discount}</h3>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="bg-slate-100 text-slate-900 px-3 py-1.5 rounded-lg text-sm font-black tracking-widest">{coupon.code}</span>
                                                <button className="p-1.5 text-slate-400 hover:text-slate-900"><Copy size={16} /></button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Min Order</p>
                                                <p className="text-sm font-black text-slate-900">₹{coupon.minOrder}</p>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Usage</p>
                                                <p className="text-sm font-black text-indigo-600">{coupon.usage} Times</p>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex gap-2">
                                            <button className="flex-1 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">Edit Coupon</button>
                                            <button className="p-3 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-100"><Trash2 size={18} /></button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'Campaigns' && (
                        <div className="space-y-6">
                            {campaigns.map((camp) => (
                                <div key={camp.id} className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm flex items-center gap-8 group">
                                    <div className="w-48 h-32 bg-slate-100 rounded-3xl overflow-hidden relative">
                                        <img src={camp.banner} alt={camp.title} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-xl font-black text-slate-900">{camp.title}</h3>
                                            <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Active</div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-8 mt-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                                    <Megaphone size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Zones</p>
                                                    <p className="text-xs font-bold text-slate-700">{camp.activeZones}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                                    <Calendar size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                                                    <p className="text-xs font-bold text-slate-700">{camp.duration}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors"><Edit3 size={18} /></button>
                                        <button className="p-3 bg-rose-50 text-rose-500 hover:bg-rose-100 rounded-2xl transition-colors"><Trash2 size={18} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Sidebar Performance Side */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
                        <h3 className="text-lg font-black mb-1">Impact Analytics</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">Performance of active offers</p>

                        <div className="space-y-6">
                            {[
                                { label: 'Revenue Boost', value: '₹2.4L', growth: '+18%', icon: TrendingUp },
                                { label: 'Redemption Rate', value: '42.5%', growth: '+5.2%', icon: Percent },
                                { label: 'New Customer Mix', value: '15%', growth: '+2%', icon: User }
                            ].map((stat, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                                                <stat.icon size={16} />
                                            </div>
                                            <span className="text-xs font-bold">{stat.label}</span>
                                        </div>
                                        <span className="text-emerald-400 text-[10px] font-black">{stat.growth}</span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: '70%' }}
                                            className="h-full bg-primary"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <h4 className="text-sm font-black text-slate-900 mb-6">Recent Redemptions</h4>
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-100"></div>
                                        <div>
                                            <p className="text-[11px] font-black text-slate-900">WELCOME50</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">by Ritik S.</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400">Just now</span>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-3 text-[10px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 rounded-xl transition-all">View All Activity</button>
                    </div>
                </div>
            </div>
        </div>
    );
};



export default Promotions;
