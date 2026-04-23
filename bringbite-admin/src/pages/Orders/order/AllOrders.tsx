import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

// Types
import { Order } from '../types';

// Components
import OrderHeader from '../components/OrderHeader';
import OrderRow from '../components/OrderRow';
import OrderDetailsModal from '../components/OrderDetailsModal';
import OrderPagination from '../components/OrderPagination';

const PATH_TO_TAB: Record<string, string> = {
  '/orders': 'All',
  '/orders/all': 'All',
  '/orders/scheduled': 'Scheduled',
  '/orders/pending': 'Pending',
  '/orders/accepted': 'Accepted',
  '/orders/processing': 'Processing',
  '/orders/food-on-the-way': 'Food On The Way',
  '/orders/delivered': 'Delivered',
  '/orders/canceled': 'Canceled',
  '/orders/restaurant-cancelled': 'Restaurant cancelled',
  '/orders/payment-failed': 'Payment Failed',
  '/orders/refunded': 'Refunded'
};

const PER_PAGE = 10;

const SortTh = ({ children }: { children: React.ReactNode }) => (
  <th className="px-3 py-3 text-left whitespace-nowrap">
    <div className="flex items-center gap-1 group cursor-pointer">
      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors uppercase tracking-widest">{children}</span>
    </div>
  </th>
);

import axios from 'axios';

// API Configuration
const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
const getAuthToken = () => localStorage.getItem('admin_token');

const AllOrders = () => {
  const location = useLocation();
  const activeTab = PATH_TO_TAB[location.pathname] || 'All';
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showColumnFilter, setShowColumnFilter] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    'Sl': true,
    'Order ID': true,
    'Order Date': true,
    'Customer Information': true,
    'Restaurant': true,
    'Food Items': true,
    'Total Amount': true,
    'Payment Type': true,
    'Payment Status': true,
    'Order Status': true,
    'Actions': true,
  });

  const columns = Object.keys(visibleColumns);

  // Fetch real orders from backend using Axios
  useEffect(() => {
    const fetchOrders = async (isBackground = false) => {
      if (!isBackground) setLoading(true);
      try {
        const token = getAuthToken();
        const response = await axios.get(`${API_URL}/api/admin/orders`, {
          params: { 
            status: activeTab,
            page: currentPage,
            limit: PER_PAGE
          },
          headers: { Authorization: `Bearer ${token}` }
        });

        const result = response.data;
        if (result.success) {
          setTotalOrders(result.pagination.total);
          const mappedOrders = result.data.map((o: any, index: number) => ({
            id: o.id,
            sl: index + 1,
            orderNumber: o.orderNumber,
            date: new Date(o.createdAt).toLocaleString(),
            customer: o.customerName,
            phone: o.customerPhone,
            restaurant: o.restaurant?.businessName || 'Unknown',
            items: (o.order_items || []).map((item: any) => ({
              qty: item.quantity,
              name: item.name,
              price: item.price
            })),
            subtotal: o.subtotal,
            tax: o.tax,
            deliveryCharge: o.deliveryCharge,
            platformFee: o.platformCommission,
            totalAmount: o.totalAmount,
            paymentPending: o.paymentStatus === 'PENDING',
            paymentType: o.paymentMethod || 'COD',
            paymentStatus: o.paymentStatus || 'Not Collected',
            orderStatus: o.status,
            deliveryType: o.deliveryType || 'Home Delivery',
            cancelReason: o.cancelReason || null
          }));
          setOrders(mappedOrders);
        }
      } catch (err: any) {
        console.error("Axios API Error:", err.response?.data?.message || err.message);
      } finally {
        if (!isBackground) setLoading(false);
      }
    };
    
    fetchOrders(false);

    // Poll every 15 seconds for real-time updates
    const interval = setInterval(() => fetchOrders(true), 15000);
    return () => clearInterval(interval);
  }, [activeTab, currentPage]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setShowExport(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleColumn = (column: string) => {
    setVisibleColumns(prev => ({ ...prev, [column]: !prev[column] }));
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const token = getAuthToken();
      const response = await axios.patch(`${API_URL}/api/admin/orders/${id}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        // Refresh the list locally
        setOrders(prev => prev.map(o => o.id === id ? { ...o, orderStatus: newStatus } : o));
      }
    } catch (err: any) {
      console.error("Update Error:", err.response?.data?.message || err.message);
    }
  };

  const filtered = orders.filter(o => {
    let tabMatch = false;
    const currentStatus = o.orderStatus.toUpperCase();
    const active = activeTab.toLowerCase();

    if (active === 'all') {
      tabMatch = true;
    } else if (active === 'pending') {
      tabMatch = currentStatus === 'PENDING';
    } else if (active === 'accepted') {
      tabMatch = currentStatus === 'ACCEPTED';
    } else if (active === 'processing') {
      tabMatch = currentStatus === 'PREPARING';
    } else if (active === 'food on the way') {
      tabMatch = currentStatus === 'READY';
    } else if (active === 'delivered') {
      tabMatch = currentStatus === 'COMPLETED';
    } else if (active === 'canceled') {
      tabMatch = currentStatus === 'CANCELLED' && (!o.cancelReason || !o.cancelReason.toLowerCase().includes('restaurant'));
    } else if (active === 'restaurant cancelled') {
      tabMatch = currentStatus === 'CANCELLED' && o.cancelReason && o.cancelReason.toLowerCase().includes('restaurant');
    } else if (active === 'payment failed') {
      tabMatch = o.paymentStatus.toUpperCase() === 'FAILED';
    } else if (active === 'offline payments') {
      tabMatch = o.paymentType.toUpperCase() === 'CASH';
    } else {
      tabMatch = true; // Fallback
    }

    const searchMatch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.toLowerCase().includes(search.toLowerCase()) ||
      o.restaurant.toLowerCase().includes(search.toLowerCase());
    return tabMatch && searchMatch;
  });

  const totalPages = Math.ceil(totalOrders / PER_PAGE);
  const pageTitle = activeTab === 'All' ? 'All Orders' : `${activeTab} Orders`;

  return (
    <div className="max-w-[1700px] mx-auto p-4 md:p-8 space-y-10 min-h-screen bg-slate-50/30">
      <OrderHeader
        title={pageTitle}
        totalCount={totalOrders}
        search={search}
        onSearchChange={setSearch}
        showExport={showExport}
        setShowExport={setShowExport}
        onExport={(type) => console.log('Exporting as', type)}
        showColumnFilter={showColumnFilter}
        setShowColumnFilter={setShowColumnFilter}
        columns={columns}
        visibleColumns={visibleColumns}
        onToggleColumn={handleToggleColumn}
        exportRef={exportRef}
      />

      {loading ? (
        <div className="flex items-center justify-center h-64 bg-white rounded-[3rem] shadow-sm border border-slate-100">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden group/table"
        >
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100/50">
                  {columns.map(col => visibleColumns[col] && (
                    <SortTh key={col}>{col}</SortTh>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(order => (
                  <OrderRow
                    key={order.orderNumber}
                    order={order}
                    visibleColumns={visibleColumns}
                    onView={setSelectedOrder}
                    onStatusUpdate={handleStatusUpdate}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <OrderPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalOrders={totalOrders}
            perPage={PER_PAGE}
            onPageChange={setCurrentPage}
          />
        </motion.div>
      )}

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
};

export default AllOrders;
