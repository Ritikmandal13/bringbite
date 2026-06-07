import { useState } from 'react';
import { CreditCard, X } from 'lucide-react';
import api from '../../../services/api';

interface BankAccount {
    bankName: string;
    accountNumber: string;
}

interface PayoutAccountProps {
    account: BankAccount;
    onUpdate: () => void;
}

const PayoutAccount = ({ account, onUpdate }: PayoutAccountProps) => {
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        bankName: '',
        accountNumber: '',
        ifscCode: '',
        accountHolderName: ''
    });

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await api.put('/restaurant/settings/bank', formData);
            setShowModal(false);
            onUpdate();
            alert('Bank details updated successfully!');
        } catch (error) {
            console.error('Error updating bank details:', error);
            alert('Failed to update bank details');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all">
                <div className="flex items-center gap-3 mb-4 text-slate-900">
                    <CreditCard size={20} className="text-primary" />
                    <h3 className="font-semibold uppercase tracking-tight">
                        Payout Account
                    </h3>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
                        Primary Bank
                    </p>
                    <p className="text-sm font-semibold text-slate-900 uppercase tracking-tight">
                        {account.bankName}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mb-4">
                        Account: {account.accountNumber}
                    </p>
                    <button 
                        onClick={() => setShowModal(true)}
                        className="text-[10px] font-semibold text-primary uppercase tracking-[0.2em] hover:underline transition-all"
                    >
                        Update Details
                    </button>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-semibold text-slate-900 uppercase tracking-tight">
                                Update Bank Details
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                    Bank Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-sm text-slate-900"
                                    placeholder="e.g. HDFC Bank India"
                                    value={formData.bankName}
                                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                    Account Number
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-sm text-slate-900"
                                    placeholder="e.g. 12345678901234"
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                    IFSC Code
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-sm text-slate-900"
                                    placeholder="e.g. HDFC0001234"
                                    value={formData.ifscCode}
                                    onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                    Account Holder Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-sm text-slate-900"
                                    placeholder="e.g. Spice Garden Restaurant"
                                    value={formData.accountHolderName}
                                    onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 rounded-2xl border-2 border-slate-200 text-slate-900 font-semibold text-sm uppercase tracking-wider hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 py-3 rounded-2xl bg-primary text-white font-semibold text-sm uppercase tracking-wider hover:bg-primary-dark transition-all disabled:opacity-50"
                                >
                                    {loading ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default PayoutAccount;
