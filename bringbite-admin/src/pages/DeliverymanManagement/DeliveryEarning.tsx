import React, { useState } from 'react';
import { Search, Download, ChevronDown, DollarSign, Users, ShoppingBag } from 'lucide-react';

const DeliveryEarning = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [period, setPeriod] = useState('All Time');
    const [deliveryBoy, setDeliveryBoy] = useState('All Delivery Boys');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const earnings = [
        {
            id: 1,
            deliveryBoy: 'Ajay Deliver',
            phone: '+91 7610416911',
            orderId: 'ORD-17736724379684-87',
            restaurant: 'Sagar Restro',
            earning: 15.00,
            orderTotal: 515.00,
            status: 'delivered',
            date: '16 Mar 2026, 08:10 pm'
        },
        {
            id: 2,
            deliveryBoy: 'Pradip',
            phone: '+91 9304794423',
            orderId: 'ORD-17730308100324-829',
            restaurant: 'Swaad Sutra',
            earning: 15.00,
            orderTotal: 525.00,
            status: 'delivered',
            date: '09 Mar 2026, 10:07 am'
        },
        {
            id: 3,
            deliveryBoy: 'Pradip',
            phone: '+91 9304794423',
            orderId: 'ORD-17728799062935-399',
            restaurant: 'Swaad Sutra',
            earning: 15.00,
            orderTotal: 520.00,
            status: 'delivered',
            date: '07 Mar 2026, 03:59 pm'
        },
        {
            id: 4,
            deliveryBoy: 'Ajay Deliver',
            phone: '+91 7610416911',
            orderId: 'ORD-17727818841608-198',
            restaurant: 'Sagar Restro',
            earning: 15.00,
            orderTotal: 507.00,
            status: 'delivered',
            date: '06 Mar 2026, 12:56 pm'
        },
        {
            id: 5,
            deliveryBoy: 'Ajay Deliver',
            phone: '+91 7610416911',
            orderId: 'ORD-17727815822075-183',
            restaurant: 'Sagar Restro',
            earning: 15.00,
            orderTotal: 507.00,
            status: 'delivered',
            date: '06 Mar 2026, 12:51 pm'
        },
        {
            id: 6,
            deliveryBoy: 'Pradip',
            phone: '+91 9304794423',
            orderId: 'ORD-17727275190026-682',
            restaurant: 'Swaad Sutra',
            earning: 15.00,
            orderTotal: 502.00,
            status: 'delivered',
            date: '06 Mar 2026, 11:23 am'
        },
        {
            id: 7,
            deliveryBoy: 'Pradip',
            phone: '+91 9304794423',
            orderId: 'ORD-17727274832659-518',
            restaurant: 'Swaad Sutra',
            earning: 15.00,
            orderTotal: 1178.00,
            status: 'delivered',
            date: '06 Mar 2026, 11:16 am'
        }
    ];

    const filteredEarnings = earnings.filter(item =>
        item.deliveryBoy.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.phone.includes(searchQuery) ||
        item.orderId.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalDeliveryBoys = 5;
    const totalEarnings = 704.50;
    const totalOrders = 39;

    return (
        <div className="p-6 space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
                        <DollarSign size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Delivery Earning</h1>
                        <p className="text-sm text-slate-500">View all delivery boy earnings and details</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-600">Total Delivery Boys</p>
                            <Users size={16} className="text-blue-500" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{totalDeliveryBoys}</p>
                    </div>

                    <div className="bg-emerald-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-600">Total Earnings</p>
                            <DollarSign size={16} className="text-emerald-500" />
                        </div>
                        <p className="text-2xl font-bold text-emerald-600">₹{totalEarnings.toFixed(2)}</p>
                    </div>

                    <div className="bg-purple-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-slate-600">Total Orders</p>
                            <ShoppingBag size={16} className="text-purple-500" />
                        </div>
                        <p className="text-2xl font-bold text-slate-900">{totalOrders}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-4 gap-4 mt-6">
                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">Period</label>
                        <div className="relative">
                            <select
                                value={period}
                                onChange={(e) => setPeriod(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none appearance-none bg-white"
                            >
                                <option>All Time</option>
                                <option>Today</option>
                                <option>This Week</option>
                                <option>This Month</option>
                                <option>Custom Range</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">Delivery Boy</label>
                        <div className="relative">
                            <select
                                value={deliveryBoy}
                                onChange={(e) => setDeliveryBoy(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none appearance-none bg-white"
                            >
                                <option>All Delivery Boys</option>
                                <option>Ajay Deliver</option>
                                <option>Pradip</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">From Date</label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">To Date</label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-lg shadow-sm">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by name, phone, order ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                        <Download size={16} />
                        Export
                        <ChevronDown size={14} />
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    SI
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    DELIVERY BOY
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    PHONE
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ORDER ID
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    RESTAURANT
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    EARNING
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ORDER TOTAL
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    STATUS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    DATE
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEarnings.map((item, index) => (
                                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {index + 1}
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-slate-900">
                                        {item.deliveryBoy}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        {item.phone}
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className="text-sm font-medium text-blue-600 hover:underline cursor-pointer">
                                            {item.orderId}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.restaurant}
                                    </td>
                                    <td className="py-4 px-6 text-sm font-medium text-emerald-600">
                                        ₹{item.earning.toFixed(2)}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        ₹{item.orderTotal.toFixed(2)}
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-600">
                                        {item.date}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredEarnings.length === 0 && (
                    <div className="py-12 text-center text-slate-500">
                        No earnings found
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliveryEarning;
