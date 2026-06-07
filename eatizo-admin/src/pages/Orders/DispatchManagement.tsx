import React from 'react';
import { motion } from 'framer-motion';
import {
    Truck,
    MapPin,
    Clock,
    Zap,
    Navigation,
    AlertCircle,
    CheckCircle2,
    Users,
    Activity,
    Smartphone,
    ChevronRight,
    ArrowUpRight
} from 'lucide-react';

const DispatchManagement = () => {
    const liveDeliveries = [
        { id: 'T-881', rider: 'Vikram Das', order: 'ORD-8924', destination: 'Sector 50', status: 'In Transit', progress: 65, battery: 82 },
        { id: 'T-882', rider: 'Sonia S.', order: 'ORD-8926', destination: 'DLF Phase 4', status: 'Pickup', progress: 15, battery: 45 },
        { id: 'T-883', rider: 'Amit K.', order: 'ORD-8925', destination: 'Model Town', status: 'Arrived', progress: 95, battery: 12 }
    ];

    return (
        <div className="max-w-[1600px] mx-auto space-y-6 md:space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Logistics Command</h2>
                    <p className="text-slate-500 font-bold text-[10px] md:text-sm mt-1 uppercase tracking-wider">Monitor live fleet movement and dispatch efficiency</p>
                </div>
                <div className="flex w-full md:w-auto bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm overflow-x-auto no-scrollbar">
                    <button className="flex-1 md:flex-none whitespace-nowrap px-4 md:px-6 py-2.5 md:py-3 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-white shadow-lg shadow-emerald-500/20">Auto-Dispatch: ON</button>
                    <button className="flex-1 md:flex-none whitespace-nowrap px-4 md:px-6 py-2.5 md:py-3 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">Manual Override</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Global Status HUD */}
                <div className="lg:col-span-4 space-y-6 md:space-y-8">
                    <div className="bg-slate-900 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-10 text-white shadow-2xl space-y-6 md:space-y-8 overflow-hidden relative group">
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500 opacity-10 rounded-full group-hover:scale-120 transition-transform"></div>
                        <div>
                            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Fleet Performance</p>
                            <h3 className="text-3xl md:text-4xl font-black tracking-tight">98.2<span className="text-lg opacity-40 ml-1">%</span></h3>
                            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mt-2">Optimal Availability</p>
                        </div>
                        <div className="space-y-4 md:space-y-6 relative z-10">
                            {[
                                { label: 'Active Riders', count: '1,482', icon: Users },
                                { label: 'Avg Arrival', count: '12m 4s', icon: Clock },
                                { label: 'Dispatch Delay', count: '45s', icon: Zap }
                            ].map((hud, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group/item">
                                    <div className="flex items-center gap-3 md:gap-4">
                                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-slate-400 group-hover/item:text-white transition-colors">
                                            <hud.icon size={18} />
                                        </div>
                                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-300">{hud.label}</span>
                                    </div>
                                    <span className="text-base md:text-lg font-black text-white">{hud.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Zone Load Map</h4>
                        <div className="space-y-4 md:space-y-5">
                            {[
                                { name: 'Sector 62', load: 85, color: 'bg-rose-500' },
                                { name: 'Vasant Kunj', load: 42, color: 'bg-emerald-500' },
                                { name: 'DLF Cybercity', load: 68, color: 'bg-orange-500' }
                            ].map((zone, idx) => (
                                <div key={idx} className="space-y-2">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-900">{zone.name}</span>
                                        <span className="text-[9px] md:text-[10px] font-black text-slate-400">{zone.load}% Load</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
                                        <div className={`h-full ${zone.color}`} style={{ width: `${zone.load}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Dispatch Grid */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white p-4 rounded-2xl md:rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-50 text-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center shrink-0">
                            <Activity size={20} className="md:w-6 md:h-6" />
                        </div>
                        <div className="flex-1">
                            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 leading-none mb-1">Live Traffic Control</p>
                            <h4 className="text-xs md:text-sm font-black text-slate-900">12 Active Trips requiring monitoring</h4>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pb-20">
                        {liveDeliveries.map((trip) => (
                            <div key={trip.id} className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 -mr-16 -mt-16 rounded-full group-hover:scale-110 transition-transform lg:block hidden"></div>

                                <div className="flex justify-between items-start relative z-10 mb-6 md:mb-8">
                                    <div className="flex items-center gap-3 md:gap-4">
                                        <div className="w-12 h-12 md:w-14 md:h-14 bg-slate-900 rounded-xl md:rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/10">
                                            <Navigation size={20} className="md:w-6 md:h-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs md:text-sm font-black text-slate-900">{trip.rider}</p>
                                            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order {trip.order}</p>
                                        </div>
                                    </div>
                                    <div className={`px-3 md:px-4 py-1 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest ${trip.status === 'In Transit' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                                        trip.status === 'Arrived' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                            'bg-orange-50 text-orange-600 border border-orange-100'
                                        }`}>
                                        {trip.status}
                                    </div>
                                </div>

                                <div className="space-y-4 md:space-y-6 relative z-10">
                                    <div className="flex items-center gap-3 md:gap-4">
                                        <MapPin className="text-slate-300" size={16} />
                                        <p className="text-[10px] md:text-xs font-bold text-slate-600 uppercase tracking-widest truncate">{trip.destination}</p>
                                    </div>

                                    <div className="space-y-1.5 md:space-y-2">
                                        <div className="flex justify-between items-center text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            <span>Trip Progress</span>
                                            <span>{trip.progress}%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-primary" style={{ width: `${trip.progress}%` }}></div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                                        <div className="flex items-center gap-2 md:gap-3 text-slate-400">
                                            <Smartphone size={14} className={trip.battery < 20 ? 'text-rose-500 animate-pulse' : ''} />
                                            <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest ${trip.battery < 20 ? 'text-rose-500' : ''}`}>Batt: {trip.battery}%</span>
                                        </div>
                                        <button className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-1.5">
                                            Contact <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DispatchManagement;
