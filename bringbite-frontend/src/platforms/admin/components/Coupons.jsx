import React from 'react';
import { motion } from 'framer-motion';
import {
    Ticket,
    Plus,
    Search,
    Edit3,
    Trash2,
    Calendar,
    Tag,
    Layers,
    Gift
} from 'lucide-react';

const Coupons = () => {
    const coupons = [
        { id: 1, code: 'WELCOME50', discount: '50%', usage: '1,240', expiry: 'Jan 30, 2026', status: 'active' },
        { id: 2, code: 'FREEDEL', discount: 'Free Delivery', usage: '8,421', expiry: 'Feb 15, 2026', status: 'active' },
        { id: 3, code: 'FLASH20', discount: '₹20 Off', usage: '450', expiry: 'Expired', status: 'inactive' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Voucher Management</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Drive growth with targeted promotional codes</p>
                </div>
                <button className="bg-primary text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-primary/20 flex items-center gap-2 text-xs uppercase tracking-widest hover:bg-primary-dark transition-all">
                    <Plus size={18} /> New Coupon Campaign
                </button>
            </div>

            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100">
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Coupon Details</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Benefit</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Total Redeemed</th>
                            <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Validity</th>
                            <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {coupons.map((coupon) => (
                            <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-10 py-8">
                                    <div className="flex items-center gap-4">
                                        <div className="px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200">
                                            <span className="text-xs font-black text-slate-900 mono">{coupon.code}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-8">
                                    <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{coupon.discount}</span>
                                </td>
                                <td className="px-6 py-8 text-xs font-bold text-slate-500">{coupon.usage} Times</td>
                                <td className="px-6 py-8">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-slate-300" />
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${coupon.status === 'inactive' ? 'text-rose-400' : 'text-slate-900'}`}>{coupon.expiry}</span>
                                    </div>
                                </td>
                                <td className="px-10 py-8 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                        <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all"><Edit3 size={16} /></button>
                                        <button className="p-2.5 bg-rose-50 text-rose-400 hover:text-rose-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Coupons;
