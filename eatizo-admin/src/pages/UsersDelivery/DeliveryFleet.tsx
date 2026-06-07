import React from 'react';
import { motion } from 'framer-motion';
import {
    Bike,
    Search,
    Filter,
    MapPin,
    Star,
    Phone,
    Shield,
    CheckCircle2,
    Zap,
    TrendingUp,
    Clock,
    UserPlus
} from 'lucide-react';

const DeliveryFleet = () => {
    const fleet = [
        { id: 'DP-1024', name: 'Rahul Singh', phone: '+91 98XXX XXX01', status: 'Online', currentOrder: '#ORD-8926', rating: 4.9, zone: 'Noida Sector 62', type: 'Own Cycle', earning: 1240 },
        { id: 'DP-1025', name: 'Arjun Mehra', phone: '+91 98XXX XXX02', status: 'Online', currentOrder: 'Idle', rating: 4.7, zone: 'South Extension', type: 'Bike', earning: 2150 },
        { id: 'DP-1026', name: 'Suresh Kumar', phone: '+91 98XXX XXX03', status: 'Offline', currentOrder: '-', rating: 4.5, zone: 'Gurgaon Ph 3', type: 'Bike', earning: 1800 },
        { id: 'DP-1027', name: 'Priya Verma', phone: '+91 98XXX XXX04', status: 'Online', currentOrder: '#ORD-8928', rating: 5.0, zone: 'Noida Sector 18', type: 'Electric', earning: 950 }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Fleet Command</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Monitor delivery partners and platform logistics</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest">
                        <UserPlus size={18} /> Add Delivery Partner
                    </button>
                </div>
            </div>

            {/* Fleet Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Fleet', value: '1,482', icon: Bike, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Currently Online', value: '420', icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'On delivery', value: '124', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'New Applicants', value: '12', icon: Shield, color: 'text-orange-600', bg: 'bg-orange-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
                            <stat.icon size={22} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
                        <h4 className="text-3xl font-black text-slate-900">{stat.value}</h4>
                    </div>
                ))}
            </div>

            {/* Search and Filters */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by Name, ID, or Phone..."
                        className="w-full bg-slate-50 border-none rounded-xl py-3.5 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    <select className="bg-slate-50 border-none rounded-xl py-3.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none min-w-[140px]">
                        <option>All Zones</option>
                    </select>
                    <select className="bg-slate-50 border-none rounded-xl py-3.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none min-w-[140px]">
                        <option>Status: Online</option>
                        <option>Status: Offline</option>
                    </select>
                </div>
            </div>

            {/* Fleet Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {fleet.map((partner) => (
                    <motion.div
                        key={partner.id}
                        whileHover={{ y: -5 }}
                        className="bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden"
                    >
                        {/* Status Pin */}
                        <div className={`absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${partner.status === 'Online' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'
                            }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${partner.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                            {partner.status}
                        </div>

                        {/* Top Info */}
                        <div className="flex flex-col items-center text-center mt-4 mb-8">
                            <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mb-4 group-hover:bg-primary/5 transition-colors">
                                <Bike size={32} className="text-slate-400 group-hover:text-primary transition-colors" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 leading-tight">{partner.name}</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{partner.id}</p>
                        </div>

                        {/* Stats Loop */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="bg-slate-50 p-3 rounded-2xl text-center">
                                <div className="flex items-center justify-center gap-1 text-amber-500 mb-0.5">
                                    <Star size={12} className="fill-current" />
                                    <span className="text-xs font-black">{partner.rating}</span>
                                </div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Rating</p>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-2xl text-center">
                                <span className="text-xs font-black text-emerald-600">₹{partner.earning}</span>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Today</p>
                            </div>
                        </div>

                        {/* Bottom Info */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-slate-500">
                                <MapPin size={14} />
                                <span className="text-xs font-bold">{partner.zone}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-500">
                                <Clock size={14} />
                                <span className="text-xs font-bold">{partner.currentOrder === 'Idle' ? 'Ready to deliver' : `At ${partner.currentOrder}`}</span>
                            </div>
                        </div>

                        <div className="mt-8 flex gap-2">
                            <button className="flex-1 bg-slate-900 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
                                Track Live
                            </button>
                            <button className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-colors">
                                <Phone size={18} />
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default DeliveryFleet;
