import React from 'react';
import { Download, CreditCard, Clock, CheckCircle2 } from 'lucide-react';

const Disbursements = () => {
    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Vendor Payouts</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Automated settlement cycles for restaurant partners</p>
                </div>
                <button className="bg-emerald-600 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-emerald-600/20 text-xs uppercase tracking-widest">Process Batch Payout</button>
            </div>

            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-10 text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={40} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">Next Payout Cycle: Jan 15, 2026</h3>
                    <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto uppercase tracking-widest">₹14,50,000 scheduled for disbursement across 420 active vendors.</p>
                </div>
            </div>
        </div>
    );
};

export default Disbursements;
