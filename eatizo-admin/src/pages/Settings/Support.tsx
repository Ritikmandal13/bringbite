import React from 'react';
import { Headphones, MessageSquare, Clock, ArrowRight } from 'lucide-react';

const Support = () => {
    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Support Operations</h2>
                <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage platform assistance and internal help desk</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Active Tickets', value: '1,240', color: 'text-indigo-600' },
                    { label: 'Avg Wait Time', value: '4m 20s', color: 'text-emerald-600' },
                    { label: 'Unassigned', value: '12', color: 'text-rose-600' }
                ].map((s, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">{s.label}</p>
                        <h4 className={`text-2xl font-black ${s.color}`}>{s.value}</h4>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 rounded-[3rem] p-12 text-white text-center space-y-6">
                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto">
                    <Headphones size={40} className="text-indigo-400" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Need technical assistance?</h3>
                <p className="text-slate-400 font-bold text-sm max-w-sm mx-auto uppercase tracking-widest leading-relaxed">Contact our core engineering team for specialized platform infrastructure support.</p>
                <button className="bg-white text-slate-900 px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all">Open Internal Ticket</button>
            </div>
        </div>
    );
};

export default Support;
