import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    MapPin,
    Layers,
    MousePointer2,
    Square,
    Circle,
    Map as MapIcon,
    Settings,
    Trash2,
    Save,
    Search,
    ChevronRight,
    Plus,
    Maximize2
} from 'lucide-react';

const ZoneSetup = () => {
    const [selectedZone, setSelectedZone] = useState('Noida-62');

    const zones = [
        { id: 'Noida-62', name: 'Noida Sector 62', restaurants: 124, deliverymen: 45, status: 'active', color: 'bg-indigo-500' },
        { id: 'South-Ex', name: 'South Extension', restaurants: 82, deliverymen: 30, status: 'active', color: 'bg-emerald-500' },
        { id: 'Gurgaon-3', name: 'Gurgaon Phase 3', restaurants: 210, deliverymen: 88, status: 'active', color: 'bg-orange-500' },
        { id: 'Delhi-C', name: 'Connaught Place', restaurants: 156, deliverymen: 62, status: 'inactive', color: 'bg-rose-400' }
    ];

    return (
        <div className="space-y-8 max-w-[1700px] mx-auto">
            {/* Header */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Zone Architecture</h2>
                        <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Define delivery boundaries & geofences</p>
                    </div>

                    {/* Zone Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search zones..."
                            className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                        />
                    </div>

                    {/* Zones List */}
                    <div className="space-y-3 bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm max-h-[500px] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">All Delivery Zones</span>
                            <button className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline">+ New</button>
                        </div>
                        {zones.map((zone) => (
                            <button
                                key={zone.id}
                                onClick={() => setSelectedZone(zone.id)}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group ${selectedZone === zone.id
                                        ? 'bg-slate-900 border-slate-900 shadow-xl shadow-slate-900/20'
                                        : 'bg-white border-slate-100 hover:border-slate-200'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-3 h-3 rounded-full ${zone.color} shadow-lg shadow-current/30`}></div>
                                    <div className="text-left">
                                        <p className={`text-xs font-black ${selectedZone === zone.id ? 'text-white' : 'text-slate-900'}`}>{zone.name}</p>
                                        <p className={`text-[10px] font-bold ${selectedZone === zone.id ? 'text-slate-400' : 'text-slate-500'}`}>{zone.restaurants} Restaurants</p>
                                    </div>
                                </div>
                                <ChevronRight size={16} className={selectedZone === zone.id ? 'text-white' : 'text-slate-300'} />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-6">
                    {/* Map Interaction Toolbar */}
                    <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex items-center justify-between shadow-sm">
                        <div className="flex gap-2">
                            {[
                                { icon: MousePointer2, label: 'Hand Tool', active: true },
                                { icon: Square, label: 'Polygon Layer', active: false },
                                { icon: Circle, label: 'Radius Control', active: false },
                                { icon: Layers, label: 'Visual Layers', active: false }
                            ].map((tool, idx) => (
                                <button
                                    key={idx}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tool.active ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-500 hover:bg-slate-50'
                                        }`}
                                >
                                    <tool.icon size={16} />
                                    {tool.label}
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-colors">
                                <Maximize2 size={18} />
                            </button>
                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-colors">
                                <Settings size={18} />
                            </button>
                        </div>
                    </div>

                    {/* The Map Interface (Visual Mockup) */}
                    <div className="relative aspect-video lg:aspect-auto lg:h-[700px] bg-slate-100 rounded-[2.5rem] overflow-hidden border-2 border-white shadow-2xl group">
                        {/* Simulated Map Background (SVG Pattern) */}
                        <div className="absolute inset-0 bg-[#E8EDF2]" style={{
                            backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
                            backgroundSize: '30px 30px'
                        }}></div>

                        {/* Interactive Zone Polygons (Silmulated with SVGs) */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            <motion.path
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 0.3, scale: 1 }}
                                d="M 100,200 L 400,100 L 600,400 L 300,500 Z"
                                className="fill-indigo-500 stroke-indigo-600 stroke-[3] drop-shadow-2xl"
                            />
                            <motion.path
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.3 }}
                                d="M 700,50 L 900,150 L 850,300 L 650,250 Z"
                                className="fill-emerald-500 stroke-emerald-600 stroke-[3]"
                            />

                            {/* Points for the "Connect the Dots" feel */}
                            {[
                                { x: 100, y: 200 }, { x: 400, y: 100 }, { x: 600, y: 400 }, { x: 300, y: 500 }
                            ].map((p, i) => (
                                <circle key={i} cx={p.x} cy={p.y} r="6" className="fill-white stroke-indigo-600 stroke-2" />
                            ))}
                        </svg>

                        {/* Floating Interaction UI */}
                        <div className="absolute top-8 left-8 bg-slate-900/90 backdrop-blur-md text-white px-6 py-4 rounded-3xl border border-white/10 shadow-2xl">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                <h4 className="text-sm font-black uppercase tracking-widest">Active Creation Mode</h4>
                            </div>
                            <p className="text-[10px] font-bold text-slate-400">Click on the map to add delivery nodes. Double-click to close the polygon.</p>
                        </div>

                        {/* Zone Detail Float Card */}
                        <motion.div
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            className="absolute bottom-10 right-10 w-80 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-2xl"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h5 className="text-lg font-black text-slate-900">{selectedZone} Context</h5>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Zone Metrics</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500">Coverage Area</span>
                                    <span className="text-xs font-black text-slate-900">42.5 km²</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500">Avg. Delivery Time</span>
                                    <span className="text-xs font-black text-slate-900">24 mins</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500">Demand Heatmap</span>
                                    <span className="text-xs font-black text-emerald-600">High</span>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button className="flex-1 bg-primary text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                                    <Save size={14} /> Update Zone
                                </button>
                                <button className="p-3 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-100 transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ZoneSetup;
