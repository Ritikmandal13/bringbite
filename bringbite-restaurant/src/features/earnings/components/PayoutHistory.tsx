import Button from '../../../shared/Button';

interface Payout {
    id: string;
    date: string;
    amount: number;
    status: string;
    bank: string;
}

interface PayoutHistoryProps {
    payouts: Payout[];
}

const PayoutHistory = ({ payouts }: PayoutHistoryProps) => {
    return (
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                <div>
                    <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tight">
                        Payout History
                    </h3>
                    <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">
                        Last {payouts.length} settlement periods
                    </p>
                </div>
                <Button 
                    variant="ghost" 
                    className="text-[10px] font-semibold uppercase tracking-widest hover:text-primary hover:bg-primary/5 transition-all"
                >
                    History →
                </Button>
            </div>
            <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="border-b border-slate-50">
                            <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                                Payout ID
                            </th>
                            <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                                Date
                            </th>
                            <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                                Amount
                            </th>
                            <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                                Bank Account
                            </th>
                            <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 text-right">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {payouts.map((payout) => (
                            <tr 
                                key={payout.id} 
                                className="hover:bg-slate-50/50 transition-colors group"
                            >
                                <td className="px-8 py-6 text-xs font-bold text-slate-900 group-hover:text-primary transition-colors">
                                    {payout.id}
                                </td>
                                <td className="px-8 py-6 text-xs font-semibold text-slate-500">
                                    {payout.date}
                                </td>
                                <td className="px-8 py-6 text-sm font-semibold text-slate-900">
                                    ₹{payout.amount.toLocaleString()}
                                </td>
                                <td className="px-8 py-6 text-xs font-medium text-slate-500">
                                    {payout.bank}
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-semibold uppercase tracking-widest">
                                        {payout.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PayoutHistory;
