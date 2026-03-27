import React, { useState } from 'react';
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

    const requests = [
        {
            id: 1,
            amount: 1250.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '23 Mar 2026, 02:31 pm',
            status: 'Pending'
        }
    ];

    const approvedRequests = [
        {
            id: 1,
            amount: 60.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '09 Feb 2026, 03:50 pm',
            status: 'Approved'
        },
        {
            id: 2,
            amount: 5.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '29 Jan 2026, 01:01 am',
            status: 'Approved'
        }
    ];

    const rejectedRequests = [
        {
            id: 1,
            amount: 50.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '09 Feb 2026, 03:51 pm',
            status: 'Rejected'
        },
        {
            id: 2,
            amount: 6.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '29 Jan 2026, 01:02 am',
            status: 'Rejected'
        },
        {
            id: 3,
            amount: 5.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '29 Jan 2026, 12:44 am',
            status: 'Rejected'
        },
        {
            id: 4,
            amount: 10.00,
            deliveryBoy: 'Ajay Deliver',
            deliveryId: 'DELD00001',
            requestTime: '29 Jan 2026, 12:31 am',
            status: 'Rejected'
        }
    ];

    const getCurrentRequests = () => {
        if (activeTab === 'Pending') return requests;
        if (activeTab === 'Approved') return approvedRequests;
        return rejectedRequests;
    };

    const filteredRequests = getCurrentRequests().filter(item =>
        item.deliveryBoy.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.deliveryId.toLowerCase().includes(searchQuery.toLowerCase())
    );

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
                                <p className="text-sm text-slate-900">{selectedRequest.deliveryBoy}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Delivery ID</label>
                                <p className="text-sm text-slate-900">{selectedRequest.deliveryId}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                                <p className="text-sm text-slate-900">+91 7610416911</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Request Time</label>
                                <p className="text-sm text-slate-900">{selectedRequest.requestTime}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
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
                            Withdrawal Requests <span className="text-slate-400 font-normal ml-2">{getCurrentRequests().length}</span>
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
                                {filteredRequests.map((item, index) => (
                                    <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-6 text-sm font-semibold text-slate-900">
                                            ₹{item.amount.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {item.deliveryBoy}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {item.deliveryId}
                                        </td>
                                        <td className="py-4 px-6 text-sm text-slate-600">
                                            {item.requestTime}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                                item.status === 'Approved' 
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : item.status === 'Rejected'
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
                                                            className="p-1.5 hover:bg-emerald-50 rounded-lg transition-colors"
                                                            title="Approve"
                                                        >
                                                            <Check size={16} className="text-emerald-600" />
                                                        </button>
                                                        <button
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
