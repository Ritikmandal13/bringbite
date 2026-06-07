import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, Search,
    Download, RefreshCw, Phone, Package, FileText, Timer,
    ExternalLink, MapPin, ListFilter, AlertCircle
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
    deliveryPartner?: {
        fullName: string;
        phone: string;
        vehicleNumber: string;
        avatarUrl?: string;
    };
    preparationTime?: number;
    prepEndsAt?: string;
}

const startAlarm = () => {
    if ((window as any).alarmInterval) return;
    const playBeep = () => {
        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = 'sine';
            osc.frequency.value = 880; 
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.15); 
        } catch (e) {
            console.error('Web Audio API error:', e);
        }
    };
    playBeep();
    (window as any).alarmInterval = setInterval(playBeep, 1000);
};

const stopAlarm = () => {
    if ((window as any).alarmInterval) {
        clearInterval((window as any).alarmInterval);
        (window as any).alarmInterval = null;
    }
};

const CountdownTimer = ({ prepEndsAt }: { prepEndsAt?: string }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (!prepEndsAt) return;
        const target = new Date(prepEndsAt).getTime();

        const updateTimer = () => {
            const now = Date.now();
            const diff = target - now;
            if (diff <= 0) {
                setTimeLeft('OVERDUE');
                return;
            }
            const minutes = Math.floor(diff / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);
            setTimeLeft(`${minutes}m ${seconds}s left`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, [prepEndsAt]);

    if (!prepEndsAt) return null;

    return (
        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${timeLeft === 'OVERDUE' ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-amber-100 text-amber-700'}`}>
            {timeLeft}
        </span>
    );
};

const OrderManagement = () => {
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [orderList, setOrderList] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [prepModalOrder, setPrepModalOrder] = useState<Order | null>(null);
    const [customPrepTime, setCustomPrepTime] = useState('');

    // Fetch orders from backend
    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // Poll every 10s for live updates
        return () => clearInterval(interval);
    }, []);

    // Alarm triggers when there is a pending order
    useEffect(() => {
        const hasPending = orderList.some(o => o.status === 'pending');
        if (hasPending) {
            startAlarm();
        } else {
            stopAlarm();
        }
        return () => {
            stopAlarm();
        };
    }, [orderList]);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/restaurant/orders');
            
            if (!response.data.data) {
                setOrderList([]);
                return;
            }
            
            const backendOrders = response.data.data.map((order: any) => ({
                id: order.id,
                orderNumber: order.orderNumber || order.id.slice(-6).toUpperCase(),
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
                })),
                deliveryPartner: order.delivery_partners ? {
                    fullName: order.delivery_partners.fullName,
                    phone: order.delivery_partners.phone,
                    vehicleNumber: order.delivery_partners.vehicleNumber,
                    avatarUrl: order.delivery_partners.avatar
                } : undefined,
                preparationTime: order.preparationTime,
                prepEndsAt: order.prepEndsAt
            }));
            setOrderList(backendOrders);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching orders:', err);
            setError(err.response?.data?.message || 'Failed to connect to order stream');
        } finally {
            setLoading(false);
        }
    };

    const getTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        return `${Math.floor(diffInHours / 24)}d ago`;
    };

    const handleStatusChange = async (orderId: string, newStatus: string) => {
        try {
            await api.patch(`/restaurant/orders/${orderId}/status`, { status: newStatus.toUpperCase() });
            
            setOrderList(prev => prev.map(order =>
                order.id === orderId ? { ...order, status: newStatus } : order
            ));
        } catch (err: any) {
            alert(err.response?.data?.message || 'Update rejected by server');
        }
    };

    const confirmAcceptOrder = async (prepTime: number) => {
        if (!prepModalOrder) return;
        try {
            await api.patch(`/restaurant/orders/${prepModalOrder.id}/status`, { 
                status: 'PREPARING', 
                preparationTime: prepTime 
            });
            const prepEndsAt = new Date(Date.now() + prepTime * 60 * 1000).toISOString();
            setOrderList(prev => prev.map(order =>
                order.id === prepModalOrder.id 
                    ? { ...order, status: 'preparing', preparationTime: prepTime, prepEndsAt } 
                    : order
            ));
            setPrepModalOrder(null);
            setCustomPrepTime('');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to accept order');
        }
    };

    const statusConfig: Record<string, { label: string; color: string; count: number; theme: string }> = {
        all: { label: 'All Stream', color: 'text-slate-600', count: orderList.length, theme: 'bg-slate-100' },
        pending: { label: 'Incoming', color: 'text-rose-600', count: orderList.filter(o => o.status === 'pending').length, theme: 'bg-rose-50' },
        preparing: { label: 'Kitchen', color: 'text-blue-600', count: orderList.filter(o => o.status === 'preparing').length, theme: 'bg-blue-50' },
        ready: { label: 'Dispatch', color: 'text-emerald-600', count: orderList.filter(o => o.status === 'ready').length, theme: 'bg-emerald-50' },
        completed: { label: 'History', color: 'text-slate-400', count: orderList.filter(o => o.status === 'completed').length, theme: 'bg-slate-50' }
    };

    const filteredOrders = orderList.filter(order => {
        const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
        const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-10">
            {/* Page Header */}
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 pb-8 border-b border-slate-100">
                 <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em]">Live Order Monitor</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none">Auto-sync active</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter uppercase leading-[0.9]">
                        Order <br />
                        <span className="text-primary tracking-[-0.05em] flex items-center gap-4 italic uppercase">
                             Dispatch
                            <span className="not-italic w-20 h-1 bg-slate-900 mt-4"></span>
                        </span>
                    </h1>
                </div>

                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <Button 
                        variant="secondary" 
                        className="h-16 px-10 rounded-[2rem] border-slate-200 group"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={18} className={`${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
                        <span className="ml-3 text-[10px] font-black uppercase tracking-[0.2em]">Force Refresh</span>
                    </Button>
                    <Button variant="ghost" className="h-16 px-10 rounded-[2rem] bg-white border border-slate-100 hover:border-primary transition-all">
                        <Download size={18} className="text-slate-400" />
                        <span className="ml-3 text-[10px] font-black uppercase tracking-[0.2em]">Monthly Logs</span>
                    </Button>
                </div>
            </header>

            {/* Operational Filters */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-center">
                <div className="xl:col-span-3 flex gap-3 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
                    {Object.entries(statusConfig).map(([key, config]) => (
                        <button
                            key={key}
                            onClick={() => setSelectedStatus(key)}
                            className={`px-8 py-5 rounded-[1.8rem] text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all flex items-center gap-4 border ${selectedStatus === key
                                ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/30'
                                : 'bg-white text-slate-400 border-slate-100 hover:border-slate-300'
                                }`}
                        >
                            {config.label}
                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black ${selectedStatus === key ? 'bg-white/10 text-white' : 'bg-slate-50 text-slate-500'}`}>
                                {String(config.count).padStart(2, '0')}
                            </span>
                        </button>
                    ))}
                </div>
                
                <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search IDs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[1.8rem] focus:outline-none focus:border-primary font-bold text-[10px] uppercase tracking-widest transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="py-40 flex flex-col items-center justify-center gap-6">
                    <div className="w-16 h-16 border-[6px] border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Synchronizing data...</p>
                </div>
            ) : error ? (
                <div className="bg-rose-50 border border-rose-100 rounded-[3rem] p-20 text-center flex flex-col items-center">
                    <AlertCircle className="text-rose-500 mb-6" size={48} />
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Connection Interrupted</h3>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-8 max-w-sm leading-relaxed">{error}</p>
                    <Button variant="primary" className="h-14 px-12 rounded-2xl" onClick={fetchOrders}>Attempt Reconnect</Button>
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="bg-white rounded-[4rem] py-40 text-center border border-slate-50 flex flex-col items-center shadow-sm">
                    <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-8">
                        <Package className="text-slate-200" size={40} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-2">Zero Throughput</h3>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] max-w-xs leading-relaxed">Incoming request pipeline is currently empty for the selected filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <AnimatePresence mode="popLayout">
                        {filteredOrders.map((order, idx) => (
                            <motion.div
                                key={order.id}
                                layout
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="group bg-white rounded-[3rem] border border-slate-100 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/50 transition-all flex flex-col"
                            >
                                {/* Header */}
                                <div className="p-8 pb-6 flex items-start justify-between">
                                     <div className="space-y-3">
                                          <div className="flex items-center gap-3">
                                               <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${statusConfig[order.status].theme} ${statusConfig[order.status].color}`}>
                                                   {statusConfig[order.status].label}
                                               </span>
                                               <span className="text-slate-300 font-bold text-xs uppercase tracking-widest">#{order.orderNumber}</span>
                                               {order.status === 'preparing' && <CountdownTimer prepEndsAt={order.prepEndsAt} />}
                                          </div>
                                          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">{order.customer.name}</h3>
                                     </div>
                                     <div className="text-right">
                                          <p className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-1">₹{order.total}</p>
                                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[8px] font-black uppercase tracking-widest">{order.paymentMethod}</span>
                                     </div>
                                </div>

                                {/* Order Meta */}
                                <div className="px-8 flex items-center gap-6 py-4 bg-slate-50/50 border-y border-slate-50">
                                     <div className="flex items-center gap-2">
                                          <Timer size={14} className="text-primary" />
                                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{order.time}</span>
                                     </div>
                                     <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                                     <div className="flex items-center gap-2">
                                          <Phone size={14} className="text-emerald-500" />
                                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{order.customer.phone}</span>
                                     </div>
                                </div>

                                {/* Items Container */}
                                <div className="p-8 flex-1">
                                     <div className="mb-6 flex items-center justify-between">
                                          <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                                               <ListFilter size={14} /> Manifest ({order.items.length} units)
                                          </p>
                                     </div>
                                     <div className="grid grid-cols-1 gap-3">
                                          {order.items.map((item, id) => (
                                               <div key={id} className="p-4 rounded-2xl bg-white border border-slate-50 flex items-center justify-between group/item hover:border-primary/20 transition-all">
                                                    <div className="flex items-center gap-4">
                                                         <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-black">x{item.qty}</span>
                                                         <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{item.name}</span>
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-900">₹{item.price}</span>
                                               </div>
                                          ))}
                                     </div>
                                </div>

                                {/* Address Quick View */}
                                <div className="px-8 py-5 border-t border-slate-50 group-hover:bg-slate-50/50 transition-colors">
                                     <div className="flex items-start gap-4">
                                         <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                                         <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-tight line-clamp-2">{order.customer.address}</p>
                                         <button className="ml-auto w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-primary transition-all shadow-sm">
                                              <ExternalLink size={16} />
                                         </button>
                                    </div>
                               </div>

                               {/* Delivery Partner Info */}
                               {order.deliveryPartner && (
                                   <div className="px-8 py-5 bg-emerald-50/50 border-t border-emerald-100/50 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                             <div className="w-12 h-12 rounded-2xl bg-white border-2 border-emerald-200 overflow-hidden shadow-sm">
                                                  {order.deliveryPartner.avatarUrl ? (
                                                      <img src={order.deliveryPartner.avatarUrl} alt="Partner" className="w-full h-full object-cover" />
                                                  ) : (
                                                      <div className="w-full h-full flex items-center justify-center bg-emerald-100 text-emerald-600 font-black text-xs">
                                                           {order.deliveryPartner.fullName.charAt(0)}
                                                      </div>
                                                  )}
                                             </div>
                                             <div className="space-y-1">
                                                  <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{order.deliveryPartner.fullName}</p>
                                                  <div className="flex items-center gap-2">
                                                       <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[8px] font-black uppercase">{order.deliveryPartner.vehicleNumber}</span>
                                                       <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                       <span className="text-[9px] font-bold text-slate-500">{order.deliveryPartner.phone}</span>
                                                  </div>
                                             </div>
                                        </div>
                                        <button className="h-10 px-4 rounded-xl bg-white border border-emerald-200 text-emerald-600 flex items-center gap-2 hover:bg-emerald-600 hover:text-white transition-all shadow-sm">
                                             <Phone size={14} />
                                             <span className="text-[9px] font-black uppercase tracking-widest">Call Partner</span>
                                        </button>
                                   </div>
                               )}

                                {/* Execution Strip */}
                                <div className="p-8 pt-0 flex gap-4">
                                     {order.status === 'pending' && (
                                         <>
                                             <Button variant="secondary" className="flex-1 h-14 rounded-2xl border-slate-100 text-rose-500 font-black text-[9px] uppercase tracking-[0.3em]" onClick={() => handleStatusChange(order.id, 'cancelled')}>Reject Submission</Button>
                                             <Button variant="primary" className="flex-[2] h-14 rounded-2xl font-black text-[9px] uppercase tracking-[0.3em] shadow-xl shadow-primary/20" onClick={() => setPrepModalOrder(order)}>Initiate Prep</Button>
                                         </>
                                     )}
                                     {order.status === 'preparing' && (
                                         <Button variant="primary" fullWidth className="h-16 rounded-[1.5rem] bg-emerald-600 hover:bg-emerald-700 border-none font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-xl shadow-emerald-600/20" onClick={() => handleStatusChange(order.id, 'ready')}>
                                              <CheckCircle2 size={20} /> Finish & Mark Ready
                                         </Button>
                                     )}
                                     {order.status === 'ready' && (
                                         <Button variant="secondary" fullWidth className="h-16 rounded-[1.5rem] border-slate-200 font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3" onClick={() => handleStatusChange(order.id, 'completed')}>
                                              Confirm Handover
                                         </Button>
                                     )}
                                     {order.status === 'completed' && (
                                         <Button variant="ghost" fullWidth className="h-14 rounded-2xl border-slate-100 text-slate-400 hover:bg-slate-50 font-black text-[9px] uppercase tracking-[0.3em] flex items-center justify-center gap-3">
                                              <FileText size={16} /> Archive Log Details
                                         </Button>
                                     )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Preparation Time Selector Modal */}
            <AnimatePresence>
                {prepModalOrder && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border border-slate-100 shadow-2xl space-y-6"
                        >
                            <div className="text-center">
                                <Timer className="mx-auto text-primary mb-4" size={40} />
                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Set Preparation Duration</h3>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Select preparation minutes for order #{prepModalOrder.orderNumber}</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                {[15, 20, 30, 45].map(mins => (
                                    <button 
                                        key={mins}
                                        onClick={() => confirmAcceptOrder(mins)}
                                        className="py-4 rounded-2xl bg-slate-50 hover:bg-primary hover:text-white transition-all font-black text-xs uppercase tracking-widest text-slate-700 border border-slate-100 hover:border-primary"
                                    >
                                        {mins} Minutes
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center gap-3">
                                <input 
                                    type="number"
                                    placeholder="Custom mins (e.g. 25)"
                                    value={customPrepTime}
                                    onChange={e => setCustomPrepTime(e.target.value)}
                                    className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:border-primary font-bold text-xs text-center uppercase tracking-widest"
                                />
                                <Button 
                                    variant="primary"
                                    className="h-12 px-6 rounded-2xl text-[9px] font-black uppercase tracking-widest"
                                    disabled={!customPrepTime || isNaN(Number(customPrepTime)) || Number(customPrepTime) <= 0}
                                    onClick={() => confirmAcceptOrder(Number(customPrepTime))}
                                >
                                    Confirm
                                </Button>
                            </div>

                            <button 
                                onClick={() => { setPrepModalOrder(null); setCustomPrepTime(''); }}
                                className="w-full text-center text-slate-400 hover:text-slate-600 text-[9px] font-black uppercase tracking-widest pt-2"
                            >
                                Cancel
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OrderManagement;

