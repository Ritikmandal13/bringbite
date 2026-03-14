import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Upload,
    Save,
    X,
    Image as ImageIcon,
    MapPin,
    Clock,
    Phone,
    Mail,
    ChefHat,
    Globe,
    FileText,
    Percent
} from 'lucide-react';

const AddRestaurant = () => {
    const [step, setStep] = useState(1);
    const [logo, setLogo] = useState(null);
    const [cover, setCover] = useState(null);

    return (
        <div className="max-w-[1200px] mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Onboard New Restaurant</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Expand the platform's culinary network</p>
                </div>
                <div className="flex gap-4">
                    <button className="px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all">
                        Discard
                    </button>
                    <button className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black shadow-lg shadow-slate-900/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                        <Save size={18} /> Complete Onboarding
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Navigation Progress */}
                <div className="lg:col-span-3 space-y-4">
                    {[
                        { step: 1, label: 'General Info', desc: 'Basic details & Identity' },
                        { step: 2, label: 'Location & Zone', desc: 'Operating boundaries' },
                        { step: 3, label: 'Business Docs', desc: 'License & Financials' }
                    ].map((s) => (
                        <button
                            key={s.step}
                            onClick={() => setStep(s.step)}
                            className={`w-full text-left p-6 rounded-3xl transition-all border ${step === s.step
                                    ? 'bg-white border-primary border-2 shadow-xl shadow-primary/5'
                                    : 'bg-transparent border-transparent hover:bg-white hover:border-slate-100'
                                }`}
                        >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-4 transition-colors ${step === s.step ? 'bg-primary text-white' : 'bg-slate-200 text-slate-500'
                                }`}>
                                <span className="text-xs font-black">{s.step}</span>
                            </div>
                            <p className={`text-sm font-black uppercase tracking-widest ${step === s.step ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{s.desc}</p>
                        </button>
                    ))}
                </div>

                {/* Form Panels */}
                <div className="lg:col-span-9 bg-white rounded-[3rem] p-12 border border-slate-100 shadow-sm min-h-[600px]">
                    {step === 1 && (
                        <div className="space-y-12">
                            {/* Branding Section */}
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-3">
                                    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                                    Restaurant Branding
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Logo Artwork</label>
                                        <div className="aspect-square bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-8 text-center group hover:border-primary/50 transition-colors cursor-pointer relative overflow-hidden">
                                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                                <ImageIcon className="text-slate-400" size={32} />
                                            </div>
                                            <p className="text-xs font-black text-slate-900 leading-tight">Drop logo here or browse</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Square PNG/JPG (Min 512px)</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Cover Header</label>
                                        <div className="aspect-[4/3] bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center p-8 text-center group hover:border-primary/50 transition-colors cursor-pointer relative overflow-hidden">
                                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                                                <Upload className="text-slate-400" size={32} />
                                            </div>
                                            <p className="text-xs font-black text-slate-900 leading-tight">Landscape cover photo</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">16:9 Aspect Ratio</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Identity Section */}
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-3">
                                    <div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>
                                    General Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Official Name</label>
                                        <input type="text" placeholder="e.g., The Gourmet Bistro" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Contact Email</label>
                                        <input type="email" placeholder="owner@restaurant.com" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone Number</label>
                                        <input type="tel" placeholder="+91 98765 43210" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Primary Cuisine</label>
                                        <select className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
                                            <option>Italian</option>
                                            <option>Indian</option>
                                            <option>Chinese</option>
                                            <option>Healthy</option>
                                        </select>
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-12">
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                                    Location Mapping
                                </h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">Pinpoint the exact location for delivery dispatch</p>

                                <div className="aspect-video bg-slate-100 rounded-[2.5rem] border-2 border-white shadow-xl mb-8 flex items-center justify-center overflow-hidden relative group">
                                    <div className="absolute inset-0 opacity-50 grayscale" style={{
                                        backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
                                        backgroundSize: '30px 30px'
                                    }}></div>
                                    <div className="relative z-10 flex flex-col items-center">
                                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl mb-4 border-4 border-primary/20">
                                            <MapPin className="text-primary" size={32} />
                                        </div>
                                        <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Click map to set coordinates</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Operating Zone</label>
                                        <select className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
                                            <option>Noida Sector 62</option>
                                            <option>Gurgaon Phase 3</option>
                                            <option>South Extension</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Complete Address</label>
                                        <input type="text" placeholder="House No, Street, Landmark..." className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
                                    </div>
                                </div>
                            </section>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-12">
                            <section>
                                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-3">
                                    <div className="w-1.5 h-6 bg-orange-500 rounded-full"></div>
                                    Compliance & Payouts
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="p-8 bg-slate-50 rounded-[2.5rem] flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-slate-100 transition-colors border-2 border-dashed border-slate-200">
                                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4">
                                            <FileText className="text-slate-400" size={24} />
                                        </div>
                                        <p className="text-xs font-black text-slate-900 leading-tight">FSSAI / Trading License</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Format: PDF/Images</p>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Platform Commission (%)</label>
                                            <div className="relative">
                                                <input type="number" defaultValue="20" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-black focus:ring-2 focus:ring-primary/20" />
                                                <Percent className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Tax ID (GST/VAT)</label>
                                            <input type="text" placeholder="e.g., 07AAAAA0000A1Z5" className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-primary/20" />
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

export default AddRestaurant;
