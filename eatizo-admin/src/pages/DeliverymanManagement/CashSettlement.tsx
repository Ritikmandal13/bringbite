import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />

import { Search, FileText } from 'lucide-react';

const CashSettlement = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTransactions();
    }, [searchQuery]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/cash-settlements?search=${searchQuery}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setTransactions(result.data);
            }
        } catch (error) {
            console.error('Failed to fetch settlements:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions;

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header Info Card */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <FileText size={20} className="text-blue-600 mt-0.5" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 mb-1">Cash limit settlement</h2>
                            <p className="text-sm text-slate-600">
                                Deposit (card limit settlement) transactions from delivery boys. Amount is added to available limit and deducted from cash in hand.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Transactions Section */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            Transactions <span className="text-slate-400 font-normal ml-2">{transactions.length}</span>
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by name, ID, phon"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none w-64"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50">
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        #
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        DATE
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        DELIVERY
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        AMOUNT
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        STATUS
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        RAZORPAY ID
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((item, index) => (
                                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {new Date(item.createdAt).toLocaleString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                hour12: true
                                            })}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {item.delivery_partner?.fullName}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900 font-mono text-xs">
                                            {item.deliveryPartnerId?.slice(0, 8)}
                                        </td>
                                        <td className="py-4 px-6 text-sm font-medium text-slate-900">
                                            ₹{item.amount.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                                item.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600">
                                            {item.razorpayId || 'Manual'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredTransactions.length === 0 && (
                        <div className="py-12 text-center text-slate-500">
                            No transactions found
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CashSettlement;
