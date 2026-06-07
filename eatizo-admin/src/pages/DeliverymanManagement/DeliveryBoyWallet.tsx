import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />

import { Search, Wallet } from 'lucide-react';

const DeliveryBoyWallet = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const [wallets, setWallets] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchWallets();
    }, [searchQuery]);

    const fetchWallets = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/wallets?search=${searchQuery}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setWallets(result.data);
            }
        } catch (error) {
            console.error('Failed to fetch wallets:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredWallets = wallets;

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header Info Card */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                        <Wallet size={20} className="text-emerald-600 mt-0.5" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 mb-1">Delivery boy Wallet</h2>
                            <p className="text-sm text-slate-600">
                                View each delivery boy's wallet details: name, ID, remaining cash limit, pocket balance, cash collected, total earning, bonus, total withdrawal, cash in hand.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Wallets Section */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            Wallets <span className="text-slate-400 font-normal ml-2">{wallets.length}</span>
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by name, ID, phon"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none w-64"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-200 bg-slate-50">
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        #
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        NAME
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        REMAINING CASH LIMIT
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        POCKET BALANCE
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        CASH COLLECTED
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        TOTAL EARNING
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        BONUS
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        TOTAL WITHDRAWAL
                                    </th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        CASH IN HAND
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredWallets.map((item, index) => (
                                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            {item.name}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            {item.deliveryId}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.remainingCashLimit.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.pocketBalance.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.cashCollected.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.totalEarning.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.bonus.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.totalWithdrawal.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-slate-900">
                                            ₹{item.cashInHand.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredWallets.length === 0 && (
                        <div className="py-12 text-center text-slate-500">
                            No wallets found
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryBoyWallet;
