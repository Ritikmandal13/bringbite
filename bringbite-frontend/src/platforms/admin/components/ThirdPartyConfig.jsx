import React from 'react';
import { Globe, ShieldCheck, Zap, Lock } from 'lucide-react';

const ThirdPartyConfig = () => {
    return (
        <div className="max-w-[1200px] mx-auto space-y-10">
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">API Command Center</h2>
                <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Configure external services and integration keys</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                    { name: 'Google Maps Engine', provider: 'Alphabet Inc.', status: 'connected' },
                    { name: 'Razorpay Gateway', provider: 'Razorpay Software', status: 'connected' },
                    { name: 'Firebase Notifications', provider: 'Google Cloud', status: 'connected' },
                    { name: 'Twilio SMS API', provider: 'Twilio', status: 'maintenance' }
                ].map((api, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
                        <div className="flex justify-between items-start">
                            <div className="w-14 h-14 bg-slate-50 rounded-[1.5rem] flex items-center justify-center text-slate-400">
                                <Globe size={28} />
                            </div>
                            <div className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest">
                                {api.status}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-slate-900">{api.name}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{api.provider}</p>
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex gap-3">
                            <button className="flex-1 bg-slate-900 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">Configure</button>
                            <button className="p-3 bg-slate-100 text-slate-400 rounded-2xl"><Lock size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ThirdPartyConfig;
