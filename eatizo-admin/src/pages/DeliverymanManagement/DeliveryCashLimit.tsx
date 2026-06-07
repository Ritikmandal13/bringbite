import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />

import { Save, AlertCircle, CheckCircle2, Info, Banknote, Landmark } from 'lucide-react';
import { motion } from 'framer-motion';

const DeliveryCashLimit = () => {
    const [cashLimit, setCashLimit] = useState('20000');
    const [minWithdrawal, setMinWithdrawal] = useState('50');
    const [loading, setLoading] = useState(false);
    const [savingLimit, setSavingLimit] = useState(false);
    const [savingWithdrawal, setSavingWithdrawal] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/settings`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success && result.data) {
                if (result.data.delivery_cash_limit) setCashLimit(result.data.delivery_cash_limit);
                if (result.data.min_withdrawal_amount) setMinWithdrawal(result.data.min_withdrawal_amount);
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSetting = async (key: string, value: string, setLoadingState: (val: boolean) => void) => {
        setLoadingState(true);
        setMessage(null);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/settings`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    settings: { [key]: value }
                })
            });
            const result = await response.json();
            if (result.success) {
                setMessage({ type: 'success', text: `${key.replace(/_/g, ' ')} updated successfully!` });
            } else {
                setMessage({ type: 'error', text: result.message || 'Update failed' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Network error occurred' });
        } finally {
            setLoadingState(false);
            // Clear message after 3 seconds
            setTimeout(() => setMessage(null), 3000);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-8 p-6"
        >
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                    <Banknote className="text-primary" size={32} />
                    Delivery Cash Limit
                </h1>
                <p className="text-slate-500 font-medium">
                    Set a <span className="text-slate-900 font-bold underline decoration-primary/30">global COD cash limit</span> and <span className="text-slate-900 font-bold underline decoration-primary/30">minimum withdrawal amount</span> for all delivery partners.
                </p>
            </div>

            {message && (
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-xl flex items-center gap-3 border shadow-sm ${
                        message.type === 'success' 
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                        : 'bg-rose-50 border-rose-100 text-rose-700'
                    }`}
                >
                    {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <p className="font-semibold text-sm">{message.text}</p>
                </motion.div>
            )}

            <div className="grid gap-8">
                {/* Cash Limit Card */}
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-3xl overflow-hidden shadow-sm transition-all hover:shadow-md">
                    <div className="p-8">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
                                <Banknote size={24} />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-xl font-bold text-emerald-900">Delivery Boy Available Cash Limit (Global)</h2>
                                <p className="text-emerald-700/70 text-sm mt-1 flex items-center gap-1">
                                    <Info size={14} />
                                    When COD cash is collected, delivery partner's remaining limit will decrease automatically.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-lg">₹</span>
                                <input
                                    type="number"
                                    value={cashLimit}
                                    onChange={(e) => setCashLimit(e.target.value)}
                                    className="w-full bg-white border-2 border-emerald-100 focus:border-emerald-500 rounded-2xl py-4 pl-10 pr-4 text-xl font-bold text-emerald-900 outline-none transition-all group-hover:border-emerald-200"
                                    placeholder="Enter limit amount"
                                />
                            </div>
                            <button
                                onClick={() => handleSaveSetting('delivery_cash_limit', cashLimit, setSavingLimit)}
                                disabled={savingLimit}
                                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 min-w-[140px]"
                            >
                                {savingLimit ? (
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Minimum Withdrawal Card */}
                <div className="bg-orange-50/50 border border-orange-100 rounded-3xl overflow-hidden shadow-sm transition-all hover:shadow-md">
                    <div className="p-8">
                        <div className="flex items-start gap-4 mb-6">
                            <div className="bg-orange-500 text-white p-3 rounded-2xl shadow-lg shadow-orange-500/20">
                                <Landmark size={24} />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-xl font-bold text-orange-900">Minimum Withdrawal Amount (Global)</h2>
                                <p className="text-orange-700/70 text-sm mt-1 flex items-center gap-1">
                                    <Info size={14} />
                                    Delivery boy can withdraw only when withdrawable amount is above this value. Utni amount ke upar rahega tabhi withdrawal hoga.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1 relative group">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-600 font-bold text-lg">₹</span>
                                <input
                                    type="number"
                                    value={minWithdrawal}
                                    onChange={(e) => setMinWithdrawal(e.target.value)}
                                    className="w-full bg-white border-2 border-orange-100 focus:border-orange-500 rounded-2xl py-4 pl-10 pr-4 text-xl font-bold text-orange-900 outline-none transition-all group-hover:border-orange-200"
                                    placeholder="Enter minimum amount"
                                />
                            </div>
                            <button
                                onClick={() => handleSaveSetting('min_withdrawal_amount', minWithdrawal, setSavingWithdrawal)}
                                disabled={savingWithdrawal}
                                className="bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 min-w-[140px]"
                            >
                                {savingWithdrawal ? (
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -mr-32 -mt-32 blur-3xl transition-all group-hover:bg-primary/20"></div>
                <div className="relative z-10 flex items-center gap-6">
                    <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md">
                        <AlertCircle className="text-primary" size={32} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold">Important Note</h3>
                        <p className="text-slate-400 text-sm mt-1 leading-relaxed">
                            These settings are applied globally to all delivery partners instantly. Changing the cash limit will affect their ability to accept new COD orders. Minimum withdrawal amount ensures efficient processing of payout requests.
                        </p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default DeliveryCashLimit;
