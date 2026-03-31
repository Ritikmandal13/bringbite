import React, { useState } from 'react';
import { Search, Plus, Settings, Eye, Edit2, Trash2, X } from 'lucide-react';

const EarningAddon = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedOffer, setSelectedOffer] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        requiredOrders: '',
        earningAmount: '',
        startDate: '',
        endDate: '',
        maxRedemptions: ''
    });

    const handleCreateOffer = () => {
        console.log('Creating offer:', formData);
        setShowCreateModal(false);
        setFormData({
            title: '',
            requiredOrders: '',
            earningAmount: '',
            startDate: '',
            endDate: '',
            maxRedemptions: ''
        });
    };

    const handleViewOffer = (offer) => {
        setSelectedOffer(offer);
        setShowViewModal(true);
    };

    const offers = [
        {
            id: 1,
            title: 'complete 50 orders',
            requiredOrders: 50,
            earningAmount: 500.00,
            startDate: '13/03/2026',
            endDate: '20/03/2026',
            status: 'Inactive',
            redemptions: 0,
            totalRedemptions: Infinity
        },
        {
            id: 2,
            title: 'offer',
            requiredOrders: 1,
            earningAmount: 50.00,
            startDate: '01/02/2026',
            endDate: '03/02/2026',
            status: 'Active',
            redemptions: 1,
            totalRedemptions: Infinity
        }
    ];

    const filteredOffers = offers.filter(offer =>
        offer.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-6">
            {/* View Offer Modal */}
            {showViewModal && selectedOffer && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200">
                            <h2 className="text-xl font-semibold text-slate-900">Offer Details</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Title</label>
                                    <p className="text-sm text-slate-900">{selectedOffer.title}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                        selectedOffer.status === 'Active'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}>
                                        {selectedOffer.status}
                                    </span>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Required Orders</label>
                                    <p className="text-sm text-slate-900">{selectedOffer.requiredOrders}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Earning Amount</label>
                                    <p className="text-sm font-medium text-emerald-600">₹{selectedOffer.earningAmount.toFixed(2)}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Start Date</label>
                                    <p className="text-sm text-slate-900">{selectedOffer.startDate}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">End Date</label>
                                    <p className="text-sm text-slate-900">{selectedOffer.endDate}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Redemptions</label>
                                    <p className="text-sm text-slate-900">{selectedOffer.redemptions} / ∞</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Max Redemptions</label>
                                    <p className="text-sm text-slate-900">Unlimited</p>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-slate-200 flex items-center justify-end">
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Offer Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-emerald-500 rounded-t-lg">
                            <div className="flex items-center gap-2 text-white">
                                <Plus size={20} />
                                <h2 className="text-xl font-semibold">Create Earning Addon Offer</h2>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-4">
                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Complete 50 orders and earn ₹500"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                />
                            </div>

                            {/* Required Orders and Earning Amount */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Required Orders <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                            </svg>
                                        </span>
                                        <input
                                            type="number"
                                            placeholder="e.g., 50"
                                            value={formData.requiredOrders}
                                            onChange={(e) => setFormData({ ...formData, requiredOrders: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Earning Amount (₹) <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 font-medium">
                                            ₹
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="e.g., 500.00"
                                            value={formData.earningAmount}
                                            onChange={(e) => setFormData({ ...formData, earningAmount: e.target.value })}
                                            className="w-full pl-8 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Start Date and End Date */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Start Date <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.startDate}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        End Date <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.endDate}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                    />
                                </div>
                            </div>

                            {/* Max Redemptions */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Max Redemptions
                                </label>
                                <input
                                    type="number"
                                    placeholder="Leave empty for unlimited"
                                    value={formData.maxRedemptions}
                                    onChange={(e) => setFormData({ ...formData, maxRedemptions: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                                />
                                <p className="text-xs text-slate-500 mt-1">Leave empty for unlimited redemptions</p>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-slate-200 flex items-center justify-end gap-3">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateOffer}
                                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                            >
                                Create Offer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Earning Addon Offers <span className="text-slate-400 font-normal ml-2">{offers.length}</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Ex: search offer title"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none w-64"
                            />
                        </div>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                        >
                            <Plus size={16} />
                            Create Offer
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
                                    TITLE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    REQUIRED ORDERS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    EARNING AMOUNT
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    START DATE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    END DATE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    STATUS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    REDEMPTIONS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ACTIONS
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOffers.map((offer) => (
                                <tr key={offer.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {offer.title}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                    <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                                </svg>
                                            </span>
                                            {offer.requiredOrders}
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-emerald-600">
                                        ₹ ₹{offer.earningAmount.toFixed(2)}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        {offer.startDate}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        {offer.endDate}
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                            offer.status === 'Active'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {offer.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        {offer.redemptions} / ∞
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleViewOffer(offer)}
                                                className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                                                title="View"
                                            >
                                                <Eye size={16} className="text-slate-600" />
                                            </button>
                                            <button
                                                className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} className="text-blue-600" />
                                            </button>
                                            <button
                                                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} className="text-red-600" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredOffers.length === 0 && (
                    <div className="py-12 text-center text-slate-500">
                        No offers found
                    </div>
                )}
            </div>
        </div>
    );
};

export default EarningAddon;
