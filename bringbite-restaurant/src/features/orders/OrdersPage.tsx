import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, Search,
    Download, RefreshCw, Phone, Package, FileText, Timer
} from 'lucide-react';
import Button from '../../shared/Button';
import api from '../../services/api';

interface Order {
    id: string;
    orderNumber: string;
    status: string;
    time: string;
    orderTime: string;
    total: number;
    paymentMethod: string;
    customer: {
        name: string;
        phone: string;
        address: string;
    };
    items: Array<{
        name: string;
        qty: number;
        price: number;
    }>;
}

const orders = [
    {
        id: 'OD-7721',
        status: 'pending',
        time: '5 min ago',
        orderTime: '10:45 PM',
        total: 840,
        paymentMethod: 'UPI',
        customer: {
            name: 'Rohit Sharma',
            phone: '+91 99887 76655',
            address: 'Tower A, Flat 402, DLF Phase 3'
        },
        items: [
            { name: 'Classic Burger', qty: 2, price: 300 },
            { name: 'Peri Peri Fries', qty: 1, price: 120 },
            { name: 'Coke 500ml', qty: 2, price: 120 }
        ]
    },
    {
        id: 'OD-7718',
        status: 'preparing',
        time: '12 min ago',
        orderTime: '10:38 PM',
        total: 1250,
        paymentMethod: 'Cash',
        customer: {
            name: 'Priya Singh',
            phone: '+91 88776 65544',
            address: 'Villa 12, Palam Vihar'
        },
        items: [
            { name: 'Margherita Pizza', qty: 1, price: 450 },
            { name: 'Garlic Bread', qty: 2, price: 300 },
            { name: 'Pasta Alfredo', qty: 1, price: 500 }
        ]
    },
    {
        id: 'OD-7715',
        status: 'ready',
        time: '20 min ago',
        orderTime: '10:30 PM',
        total: 450,
        paymentMethod: 'Wallet',
        customer: {
            name: 'Ananya Roy',
            phone: '+91 77665 54433',
            address: 'H No. 125, Sector 45'
        },
        items: [
            { name: 'Chicken Wings', qty: 2, price: 450 }
        ]
    }
];

const OrderManagement = () => {
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [orderList, setOrderList] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch orders from backend
    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            console.log('Fetching orders...');
            const response = await api.get('/restaurant/orders');
            console.log('API Response:', response.data);
            
            if (!response.data.data || response.data.data.length === 0) {
                console.log('No orders found in database');
                setOrderList([]);
                setError(null);
                return;
            }
            
            const backendOrders = response.data.data.map((order: any) => ({
                id: order.id,  // Use actual UUID for API calls
                orderNumber: order.orderNumber || order.id,  // Display number
                status: order.status.toLowerCase(),
                time: getTimeAgo(order.orderTime),
                orderTime: new Date(order.orderTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                total: order.total,
                paymentMethod: order.paymentMethod,
                customer: {
                    name: order.customerName,
                    phone: order.customerPhone,
                    address: order.customerAddress
                },
                items: order.items.map((item: any) => ({
                    name: item.name,
                    qty: item.qty,
                    price: item.price
                }))
            }));
            console.log('Mapped orders:', backendOrders);
            setOrderList(backendOrders);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching orders:', err);
            console.error('Error response:', err.response);
            setError(err.response?.data?.message || 'Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const getTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours} hour ago`;
        return `${Math.floor(diffInHours / 24)} days ago`;
    };

    const handleStatusChange = async (orderId: string, newStatus: string) => {
        try {
            if (newStatus === 'accepted') {
                // Use dedicated accept endpoint
                await api.patch(`/restaurant/orders/${orderId}/accept`);
            } else {
                await api.patch(`/restaurant/orders/${orderId}/status`, { status: newStatus.toUpperCase() });
            }
            
            // Update local state
            setOrderList(prev => prev.map(order =>
                order.id === orderId ? { ...order, status: newStatus } : order
            ));
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to update status');
        }
    };

    const countOrders = (status: string) => orderList.filter(o => o.status === status).length;

    const statusConfig: Record<string, { label: string; color: string; count: number }> = {
        all: { label: 'All Orders', color: 'bg-slate-100 text-slate-700', count: orderList.length },
        pending: { label: 'New Orders', color: 'bg-orange-100 text-orange-700', count: countOrders('pending') },
        preparing: { label: 'In Kitchen', color: 'bg-blue-100 text-blue-700', count: countOrders('preparing') },
        ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700', count: countOrders('ready') },
        completed: { label: 'Completed', color: 'bg-slate-100 text-slate-600', count: countOrders('completed') }
    };

    const filteredOrders = orderList.filter(order => {
        const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
        const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6 md:space-y-10">
            {/* Header */}
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">Orders</h1>
                    <p className="text-slate-500 text-[10px] md:text-xs font-semibold uppercase tracking-widest border-l-2 border-primary pl-4">Manage active and past orders</p>
                </div>
                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <Button 
                        variant="secondary" 
                        className="flex-1 lg:flex-none h-14 md:h-16 px-10 rounded-2xl border-slate-100 shadow-sm group"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={18} className={`group-hover:rotate-180 transition-transform duration-500 ${loading ? 'animate-spin' : ''}`} />
                        <span className="ml-3 text-[10px] font-semibold uppercase tracking-widest">Refresh</span>
                    </Button>
                    <Button variant="ghost" className="flex-1 lg:flex-none h-14 md:h-16 px-10 rounded-2xl bg-white border border-slate-100 shadow-sm hover:bg-slate-50">
                        <Download size={18} />
                        <span className="ml-3 text-[10px] font-semibold uppercase tracking-widest">Export Reports</span>
                    </Button>
                </div>
            </header>

            {/* Filters */}
            <div className="flex flex-col gap-6 md:gap-8">
                {/* Search */}
                <div className="relative group">
                    <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={24} />
                    <input
                        type="text"
                        placeholder="Search by Order ID or Customer Name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-16 pr-8 py-6 bg-white border border-slate-100 rounded-[2.5rem] focus:outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary font-semibold text-xs uppercase tracking-[0.2em] placeholder:text-slate-300 shadow-sm transition-all"
                    />
                </div>

                {/* Status Tabs */}
                <div className="flex gap-3 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4 scroll-smooth">
                    {Object.entries(statusConfig).map(([key, config]) => (
                        <button
                            key={key}
                            onClick={() => setSelectedStatus(key)}
                            className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-4 border ${selectedStatus === key
                                ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/30 ring-4 ring-slate-900/10'
                                : 'bg-white text-slate-400 border-slate-100 hover:text-slate-900 hover:border-slate-300'
                                }`}
                        >
                            {config.label}
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] leading-none ${selectedStatus === key ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>
                                {config.count}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <RefreshCw size={40} className="animate-spin text-primary" />
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                    <p className="text-red-600 font-semibold">{error}</p>
                    <Button 
                        variant="primary" 
                        className="mt-4"
                        onClick={fetchOrders}
                    >
                        Try Again
                    </Button>
                </div>
            )}

            {/* Orders Grid */}
            {!loading && !error && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 md:gap-10">
                <AnimatePresence mode="popLayout">
                    {filteredOrders.map((order, idx) => (
                        <motion.div
                            key={order.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ y: -8 }}
                            className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group flex flex-col h-full"
                        >
                            {/* Order Header */}
                            <div className="p-6 md:p-8 border-b border-slate-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-50 to-transparent rounded-bl-[100%]"></div>

                                {/* Top Row: Order ID, Status, Price */}
                                <div className="flex items-start justify-between gap-4 relative z-10 mb-4">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <h3 className="font-semibold text-slate-900 text-xl md:text-2xl tracking-tight uppercase">#{order.id}</h3>
                                        <span className={`px-3 py-1.5 rounded-xl text-[9px] font-semibold uppercase tracking-widest ${statusConfig[order.status].color}`}>
                                            {statusConfig[order.status].label}
                                        </span>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">₹{order.total}</p>
                                        <p className="text-slate-400 text-[9px] font-semibold uppercase tracking-widest mt-1">{order.paymentMethod}</p>
                                    </div>
                                </div>

                                {/* Time Info */}
                                <div className="flex items-center gap-4 text-slate-500 text-[10px] font-semibold uppercase tracking-widest">
                                    <span className="flex items-center gap-2">
                                        <Timer size={12} className="text-primary" />
                                        {order.time}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                    <span className="text-slate-400">{order.orderTime}</span>
                                </div>
                            </div>

                            {/* Customer Info */}
                            <div className="px-6 md:px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-4">
                                <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-semibold text-sm shadow-md group-hover:bg-primary transition-colors shrink-0">
                                    {order.customer.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-slate-900 text-sm uppercase tracking-tight">{order.customer.name}</h4>
                                    <p className="text-slate-500 text-[10px] font-medium truncate">{order.customer.address}</p>
                                </div>
                                <button className="w-9 h-9 bg-white text-primary rounded-lg flex items-center justify-center border border-slate-200 hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                                    <Phone size={16} />
                                </button>
                            </div>

                            {/* Order Items */}
                            <div className="p-6 md:p-8 flex-1">
                                <div className="space-y-3">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center">
                                            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-3">
                                                <span className="w-7 h-7 flex items-center justify-center bg-slate-100 text-slate-900 rounded-lg font-semibold text-xs">{item.qty}</span>
                                                {item.name}
                                            </span>
                                            <span className="text-slate-900 font-semibold text-sm">₹{item.price}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Actions */}
                            {order.status === 'completed' && (
                                <div className="p-8 md:p-10 pt-0 shrink-0">
                                    <Button
                                        variant="secondary"
                                        fullWidth
                                        className="h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest border-slate-100 flex items-center justify-center gap-2"
                                    >
                                        <FileText size={16} />
                                        View Digital Invoice
                                    </Button>
                                </div>
                            )}

                            {order.status !== 'completed' && (
                                <div className="p-8 md:p-10 pt-0 shrink-0 flex flex-col sm:flex-row gap-3">
                                    {order.status === 'pending' && (
                                        <>
                                            <Button
                                                variant="secondary"
                                                className="flex-1 h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest border-slate-100 text-rose-500 hover:bg-rose-50 hover:border-rose-100"
                                                onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                                    e?.stopPropagation();
                                                    handleStatusChange(order.id, 'cancelled');
                                                }}
                                            >
                                                Reject
                                            </Button>
                                            <Button
                                                variant="primary"
                                                className="flex-[2] h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest shadow-lg shadow-primary/20"
                                                onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                                    e?.stopPropagation();
                                                    handleStatusChange(order.id, 'preparing');
                                                }}
                                            >
                                                Accept Order
                                            </Button>
                                        </>
                                    )}
                                    {order.status === 'preparing' && (
                                        <Button
                                            variant="primary"
                                            fullWidth
                                            className="h-16 rounded-2xl font-semibold text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 border-none flex items-center justify-center gap-3"
                                            onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                                e?.stopPropagation();
                                                handleStatusChange(order.id, 'ready');
                                            }}
                                        >
                                            <Package size={20} />
                                            Mark as Ready
                                        </Button>
                                    )}
                                    {order.status === 'ready' && (
                                        <Button
                                            variant="secondary"
                                            fullWidth
                                            className="h-16 rounded-2xl font-semibold text-[10px] uppercase tracking-widest border-slate-100 shadow-sm flex items-center justify-center gap-3"
                                            onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                                e?.stopPropagation();
                                                handleStatusChange(order.id, 'completed');
                                            }}
                                        >
                                            <CheckCircle2 size={20} />
                                            Confirm Handover
                                        </Button>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
            )}

            {!loading && !error && filteredOrders.length === 0 && (
                <div className="bg-white rounded-[3rem] p-16 text-center border border-slate-100 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <Package className="text-slate-300" size={32} />
                    </div>
                    <h3 className="text-2xl font-semibold text-slate-900 uppercase tracking-tight mb-2">No active orders</h3>
                    <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest max-w-xs mx-auto">New orders will appear here as they are placed by customers.</p>
                </div>
            )}
        </div>
    );
};

export default OrderManagement;
