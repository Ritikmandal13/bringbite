import React from 'react';
import { motion } from 'framer-motion';
import {
    Clock,
    CheckCircle2,
    XCircle,
    ExternalLink,
    MapPin,
    ChefHat,
    Calendar,
    Search,
    Filter,
    ArrowUpRight
} from 'lucide-react';

const NewJoinRequests = () => {
    const requests = [
        {
            id: 'REQ-4421',
            name: 'The Pizza Box',
            owner: 'Rahul Kapoor',
            cuisine: 'Italian',
            zone: 'Noida Sector 62',
            date: '2 hours ago',
            status: 'Pending Review',
            score: 85
        },
        {
            id: 'REQ-4422',
            name: 'Spicy Bowl',
            owner: 'Megha Singh',
            cuisine: 'North Indian',
            zone: 'Gurgaon Phase 3',
            date: '5 hours ago',
            status: 'Processing',
            score: 92
        },
        {
            id: 'REQ-4423',
            name: 'Fresh Salads Co.',
            owner: 'Sumit Verma',
            cuisine: 'Healthy',
            zone: 'South Extension',
            date: 'Yesterday',
            status: 'Pending Review',
            score: 78
        }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Vetting Queue</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Review and approve new restaurant partnerships</p>
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
                    <button className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white shadow-lg shadow-slate-900/10">All Pending</button>
                    <button className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">Archived</button>
                </div>
            </div>

            {/* Application Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'In Review', value: '18', color: 'text-orange-500', bg: 'bg-orange-50' },
                    { label: 'Waitlisted', value: '42', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Success Rate', value: '74%', color: 'text-emerald-600', bg: 'bg-emerald-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">{stat.label}</p>
                            <h4 className={`text-3xl font-black ${stat.color}`}>{stat.value}</h4>
                        </div>
                        <div className={`w-14 h-14 ${stat.bg} rounded-3xl flex items-center justify-center`}>
                            <ArrowUpRight className={stat.color} size={24} />
                        </div>
                    </div>
                ))}
            </div>

            {/* List Table */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Application Info</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Cuisine & Zone</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Applied On</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Identity Score</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {requests.map((req) => (
                            <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-10 py-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-primary shadow-sm relative overflow-hidden group-hover:scale-110 transition-transform">
                                            <ChefHat size={28} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{req.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Owner: {req.owner}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <div className="space-y-1">
                                        <p className="text-xs font-black text-slate-900">{req.cuisine}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                            <MapPin size={10} /> {req.zone}
                                        </p>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-slate-300" />
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{req.date}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-8 text-center">
                                    <div className="inline-flex flex-col items-center">
                                        <span className={`text-sm font-black ${req.score > 80 ? 'text-emerald-600' : 'text-orange-500'}`}>{req.score}%</span>
                                        <div className="w-16 h-1 bg-slate-100 rounded-full mt-1 overflow-hidden">
                                            <div
                                                className={`h-full ${req.score > 80 ? 'bg-emerald-500' : 'bg-orange-500'}`}
                                                style={{ width: `${req.score}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-10 py-8 text-right">
                                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl hover:bg-emerald-100 transition-colors" title="Approve">
                                            <CheckCircle2 size={20} />
                                        </button>
                                        <button className="p-3 bg-rose-50 text-rose-500 rounded-2xl hover:bg-rose-100 transition-colors" title="Reject">
                                            <XCircle size={20} />
                                        </button>
                                        <button className="p-3 bg-slate-100 text-slate-400 rounded-2xl hover:text-slate-900 transition-colors">
                                            <ExternalLink size={20} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Empty State Mock */}
            {requests.length === 0 && (
                <div className="h-64 bg-slate-50 rounded-[3rem] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200">
                    <Clock size={48} className="mb-4 opacity-20" />
                    <p className="text-sm font-black uppercase tracking-widest">No pending applications</p>
                </div>
            )}
        </div>
    );
};

export default NewJoinRequests;
