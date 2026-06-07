import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />

import { Search, FileText, Eye, Check, X } from 'lucide-react';

const DeliveryWithdrawal = () => {
    const [activeTab, setActiveTab] = useState('Pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);

    const handleViewRequest = (request) => {
        setSelectedRequest(request);
        setShowViewModal(true);
    };

    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchRequests();
    }, [activeTab, searchQuery]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            
            // Map UI tab to backend status enum
            const statusMap: any = {
                'Pending': 'PENDING',
                'Approved': 'APPROVED',
                'Rejected': 'REJECTED'
            };

            const response = await fetch(`${apiUrl}/api/admin/delivery/payout-requests?status=${statusMap[activeTab]}&search=${searchQuery}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setRequests(result.data);
            }
        } catch (error) {
            console.error('Failed to fetch requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        if (!confirm(`Are you sure you want to ${newStatus.toLowerCase()} this request?`)) return;

        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/payout-requests/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            const result = await response.json();
            if (result.success) {
                fetchRequests();
            }
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    const filteredRequests = requests;

    return (
        <div className="p-6">
            {/* View Request Modal */}
            {showViewModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100]">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-200">
                            <h2 className="text-lg font-semibold text-slate-900">Withdrawal request details</h2>
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Amount</label>
                                <p className="text-base font-semibold text-slate-900">₹{selectedRequest.amount.toFixed(2)}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Delivery Boy</label>
                                <p className="text-sm text-slate-900">{selectedRequest.delivery_partners?.fullName}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Delivery ID</label>
                                <p className="text-sm text-slate-900 font-mono text-xs">{selectedRequest.deliveryPartnerId}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                                <p className="text-sm text-slate-900">{selectedRequest.delivery_partners?.phone}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Request Time</label>
                                <p className="text-sm text-slate-900">{new Date(selectedRequest.requestedAt).toLocaleString()}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                    selectedRequest.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 
                                    selectedRequest.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' : 
                                    'bg-amber-100 text-amber-700'
                                }`}>
                                    {selectedRequest.status}
                                </span>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-slate-200 flex items-center justify-end">
                            <button
                                onClick={() => setShowViewModal(false)}
                                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-sm">
                {/* Header Info Card */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                        <FileText size={20} className="text-emerald-600 mt-0.5" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900 mb-1">Delivery Withdrawal</h2>
                            <p className="text-sm text-slate-600">
                                View and manage delivery boy withdrawal requests. Pending requests can be approved or rejected.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-slate-200">
                    <div className="flex gap-8 px-6">
                        {['Pending', 'Approved', 'Rejected'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-4 text-sm font-medium border-b-2 transition-colors ${
                                    activeTab === tab
                                        ? 'border-emerald-500 text-emerald-600'
                                        : 'border-transparent text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Withdrawal Requests Section */}
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            Withdrawal Requests <span className="text-slate-400 font-normal ml-2">{requests.length}</span>
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by delivery name, I"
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
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        #
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        AMOUNT
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        DELIVERY BOY
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        REQUEST TIME
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        STATUS
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                        ACTION
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map((item, index) => (
                                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-6 text-sm font-semibold text-slate-900">
                                            ₹{item.amount.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {item.delivery_partners?.fullName}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900 font-mono text-xs">
                                            {item.deliveryPartnerId?.slice(0, 8)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600">
                                            {new Date(item.requestedAt).toLocaleString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                hour12: true
                                            })}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                                item.status === 'APPROVED' 
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : item.status === 'REJECTED'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-amber-100 text-amber-700'
                                            }`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleViewRequest(item)}
                                                    className="p-1.5 hover:bg-amber-50 rounded-lg transition-colors"
                                                    title="View"
                                                >
                                                    <Eye size={16} className="text-amber-600" />
                                                </button>
                                                {activeTab === 'Pending' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateStatus(item.id, 'APPROVED')}
                                                            className="p-1.5 hover:bg-emerald-50 rounded-lg transition-colors"
                                                            title="Approve"
                                                        >
                                                            <Check size={16} className="text-emerald-600" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(item.id, 'REJECTED')}
                                                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Reject"
                                                        >
                                                            <X size={16} className="text-red-600" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredRequests.length === 0 && (
                        <div className="py-12 text-center text-slate-500">
                            No withdrawal requests found
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryWithdrawal;
