import React, { useState } from 'react';
import { Search, Settings, Edit2, MapPin } from 'lucide-react';

const DeliveryBoyCommission = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const commissions = [
        {
            id: 1,
            name: 'Delivery Boy Calculation',
            minDistance: 0.5,
            maxDistance: 10,
            amountPerKm: 15,
            basePayout: 15,
            isActive: true
        }
    ];

    const filteredCommissions = commissions.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                            <span className="text-lg">₹</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">
                                Delivery Boy Commission <span className="text-slate-400 font-normal ml-2">{commissions.length}</span>
                            </h1>
                        </div>
                    </div>
                    <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                        <Settings size={18} className="text-slate-600" />
                    </button>
                </div>

                {/* Info Card */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <MapPin size={20} className="text-blue-600 mt-0.5" />
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 mb-1">Distance-Based Commission System</h2>
                            <p className="text-sm text-slate-600">
                                Commission is calculated as: <span className="font-medium">Base Payout + (Distance × Commission Per Km)</span>. Each rule applies to a specific distance range. For orders outside any range, the nearest applicable rule will be used.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="p-6 border-b border-slate-200">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Ex: Search by name or distance"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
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
                                    NAME
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    MIN DISTANCE (KM)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    MAX DISTANCE (KM)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    AMOUNT PER/KM (₹)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    BASE PAYOUT (₹)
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
                            {filteredCommissions.map((item, index) => (
                                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {index + 1}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.name}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.minDistance} km
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.maxDistance} km
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-emerald-600">
                                        ₹{item.amountPerKm}
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-blue-600">
                                        ₹{item.basePayout}
                                    </td>
                                    <td className="py-4 px-6">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={item.isActive}
                                                className="sr-only peer"
                                                readOnly
                                            />
                                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                                        </label>
                                    </td>
                                    <td className="py-4 px-6">
                                        <button
                                            className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} className="text-blue-600" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredCommissions.length === 0 && (
                    <div className="py-12 text-center text-slate-500">
                        No commission rules found
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliveryBoyCommission;
