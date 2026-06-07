import React, { useState } from 'react';
import { Search, RefreshCw, Download, Settings, ChevronDown } from 'lucide-react';

const EarningAddonHistory = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const history = [
        {
            id: 1,
            deliverymanName: 'Ajay Deliver',
            deliverymanId: 'DELD0001',
            phone: '+91 7610416911',
            offerTitle: 'offer',
            ordersCompleted: 1,
            ordersRequired: 1,
            completionPercentage: 100,
            earningAmount: 50.00,
            date: '1 Feb 2026, 05:30 am',
            time: '03:19 pm',
            status: 'Credited'
        }
    ];

    const filteredHistory = history.filter(item =>
        item.deliverymanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.offerTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Earning Addon History <span className="text-slate-400 font-normal ml-2">{history.length}</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                            <RefreshCw size={16} />
                            Check Completions
                        </button>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Ex: search delivery man or offer"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-72"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                            <Download size={16} />
                            Export
                            <ChevronDown size={14} />
                        </button>
                        <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                            <Settings size={18} className="text-slate-600" />
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    SI
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    DELIVERYMAN
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    OFFER TITLE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ORDERS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    EARNING AMOUNT
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    DATE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    STATUS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ACTIONS
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.map((item, index) => (
                                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {index + 1}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div>
                                            <p className="text-sm font-medium text-blue-600">{item.deliverymanName}</p>
                                            <p className="text-xs text-slate-500">ID: {item.deliverymanId}</p>
                                            <p className="text-xs text-slate-500">{item.phone}</p>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.offerTitle}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div>
                                            <p className="text-sm text-slate-900">{item.ordersCompleted} / {item.ordersRequired}</p>
                                            <p className="text-xs text-slate-500">{item.completionPercentage}% Complete</p>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-emerald-600">
                                        ₹ ₹{item.earningAmount.toFixed(2)}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div>
                                            <p className="text-sm text-slate-900">{item.date}</p>
                                            <p className="text-xs text-slate-500">{item.time}</p>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.5"/>
                                                <path d="M4 6l1.5 1.5L8.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2">
                                            {/* Actions can be added here if needed */}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredHistory.length === 0 && (
                    <div className="py-12 text-center text-slate-500">
                        No history found
                    </div>
                )}
            </div>
        </div>
    );
};

export default EarningAddonHistory;
