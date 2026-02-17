import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Settings as SettingsIcon,
    Save,
    Smartphone,
    Globe,
    Bell,
    Shield,
    CreditCard,
    RefreshCw,
    HardDrive,
    Mail,
    Lock,
    Eye,
    ChevronRight,
    Search
} from 'lucide-react';

const SystemSettings = () => {
    const [selectedTab, setSelectedTab] = useState('General');

    const sections = [
        { label: 'General', icon: Globe },
        { label: 'Platform Fees', icon: CreditCard },
        { label: 'Push Config', icon: Bell },
        { label: 'Security', icon: Shield },
        { label: 'App Settings', icon: Smartphone },
        { label: 'Infrastructure', icon: HardDrive }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Configuration</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Fine-tune global platform parameters & security</p>
                </div>
                <button className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg shadow-slate-900/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                    <Save size={18} /> Save All Changes
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Navigation Sidebar */}
                <div className="lg:col-span-3 space-y-2">
                    {sections.map((section) => (
                        <button
                            key={section.label}
                            onClick={() => setSelectedTab(section.label)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${selectedTab === section.label
                                    ? 'bg-white text-primary shadow-xl shadow-primary/5 border border-primary/10'
                                    : 'text-slate-400 hover:bg-white hover:text-slate-600'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${selectedTab === section.label ? 'bg-primary/5' : 'bg-slate-50 group-hover:bg-white'
                                    }`}>
                                    <section.icon size={20} />
                                </div>
                                <span className="text-sm font-black uppercase tracking-widest">{section.label}</span>
                            </div>
                            <ChevronRight size={16} className={`transition-transform ${selectedTab === section.label ? 'translate-x-0' : '-translate-x-2 opacity-0'}`} />
                        </button>
                    ))}
                </div>

                {/* Settings Panel */}
                <div className="lg:col-span-9 bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm min-h-[600px]">
                    {selectedTab === 'General' && (
                        <div className="space-y-12">
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-6">Global Identity</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Platform Name</label>
                                        <input
                                            type="text"
                                            defaultValue="BringBite"
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Support Email</label>
                                        <input
                                            type="email"
                                            defaultValue="ops@bringbite.com"
                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-6">Operational State</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem]">
                                        <div>
                                            <h4 className="text-sm font-black text-slate-900">Maintenance Mode</h4>
                                            <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wider">Lock the entire customer platform for updates</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
                                        </label>
                                    </div>
                                    <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem]">
                                        <div>
                                            <h4 className="text-sm font-black text-slate-900">Auto-Assign Delivery</h4>
                                            <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wider">Use ML to assign nearest rider automatically</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" defaultChecked className="sr-only peer" />
                                            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                                        </label>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {selectedTab === 'Platform Fees' && (
                        <div className="space-y-12">
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-2">Commission Strategy</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-8">Calculate platform cuts on orders</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="p-8 bg-indigo-50 border border-indigo-100 rounded-[2.5rem]">
                                        <div className="w-12 h-12 bg-white text-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                            <Percent />
                                        </div>
                                        <h4 className="text-sm font-black text-slate-900 mb-1">Base Commission</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Charged to restaurants</p>
                                        <div className="flex items-center gap-4">
                                            <input type="number" defaultValue="20" className="w-24 bg-white border-none rounded-xl py-3 px-4 font-black text-center" />
                                            <span className="text-2xl font-black text-indigo-600">%</span>
                                        </div>
                                    </div>

                                    <div className="p-8 bg-emerald-50 border border-emerald-100 rounded-[2.5rem]">
                                        <div className="w-12 h-12 bg-white text-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                            <RefreshCw />
                                        </div>
                                        <h4 className="text-sm font-black text-slate-900 mb-1">Service Fee</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Charged to customers</p>
                                        <div className="flex items-center gap-4">
                                            <input type="number" defaultValue="15" className="w-24 bg-white border-none rounded-xl py-3 px-4 font-black text-center" />
                                            <span className="text-2xl font-black text-emerald-600">₹</span>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Percent = () => <span className="text-lg font-black">%</span>;

export default SystemSettings;
