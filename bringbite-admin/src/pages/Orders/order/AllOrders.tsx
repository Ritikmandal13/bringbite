import { useState, useRef, useEffect } from 'react';
import { Search, Download, SlidersHorizontal, Eye, Printer, Settings, ArrowUpDown, X, MapPin, User, Store, Package, CreditCard, Clock } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const STATUS_TABS = [
  'All', 'Scheduled', 'Pending', 'Accepted', 'Processing',
  'Food On The Way', 'Delivered', 'Canceled', 'Restaurant cancelled', 'Payment Failed',
  'Refunded', 'Offline Payments'
];

const PATH_TO_TAB: Record<string, string> = {
  '/orders': 'All',
  '/orders/scheduled': 'Scheduled',
  '/orders/pending': 'Pending',
  '/orders/accepted': 'Accepted',
  '/orders/processing': 'Processing',
  '/orders/food-on-the-way': 'Food On The Way',
  '/orders/delivered': 'Delivered',
  '/orders/canceled': 'Canceled',
  '/orders/restaurant-cancelled': 'Restaurant cancelled',
  '/orders/payment-failed': 'Payment Failed',
  '/orders/refunded': 'Refunded',
  '/orders/offline-payments': 'Offline Payments',
};

interface OrderItem {
  qty: number;
  name: string;
  price: number;
}

interface Order {
  sl: number;
  orderNumber: string;
  date: string;
  customer: string;
  phone: string;
  restaurant: string;
  items: OrderItem[];
  totalAmount: number;
  paymentPending: boolean;
  paymentType: string;
  paymentStatus: string;
  orderStatus: string;
  deliveryType: string;
  cancelReason: string | null;
}

const MOCK_ORDERS: Order[] = [
  // All / Ready
  { sl: 1, orderNumber: 'ORD-1774016729988-941', date: '20 MAR 2026, 02:25 PM', customer: 'bharmal', phone: '+91 8094672379', restaurant: 'Bherji dabeli', items: [{ qty: 2, name: 'Cheese Dabeli', price: 30 }], totalAmount: 79.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Ready', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 4, orderNumber: 'ORD-1774011665430-544', date: '20 MAR 2026, 01:01 PM', customer: 'Ajay Panchal', phone: '+91 7810416911', restaurant: 'Sagar Restro', items: [{ qty: 1, name: 'Sahi Paneer', price: 249 }], totalAmount: 267.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Ready', deliveryType: 'Home Delivery', cancelReason: null },
  // Scheduled
  { sl: 12, orderNumber: 'ORD-1774020001001-001', date: '21 MAR 2026, 09:00 AM', customer: 'Ravi Kumar', phone: '+91 9876543210', restaurant: 'Spice Garden', items: [{ qty: 2, name: 'Paneer Tikka', price: 180 }], totalAmount: 390.00, paymentPending: true, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Scheduled', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 13, orderNumber: 'ORD-1774020001002-002', date: '21 MAR 2026, 11:30 AM', customer: 'Priya Sharma', phone: '+91 9123456789', restaurant: 'Biryani House', items: [{ qty: 1, name: 'Chicken Biryani', price: 220 }], totalAmount: 245.00, paymentPending: false, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Scheduled', deliveryType: 'Home Delivery', cancelReason: null },
  // Pending
  { sl: 14, orderNumber: 'ORD-1774020002001-003', date: '20 MAR 2026, 03:10 PM', customer: 'Amit Singh', phone: '+91 9988776655', restaurant: 'Tandoor Express', items: [{ qty: 3, name: 'Butter Naan', price: 40 }], totalAmount: 145.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Pending', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 15, orderNumber: 'ORD-1774020002002-004', date: '20 MAR 2026, 03:45 PM', customer: 'Neha Gupta', phone: '+91 9871234560', restaurant: 'Sagar Restro', items: [{ qty: 2, name: 'Dal Makhani', price: 150 }], totalAmount: 330.00, paymentPending: true, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Pending', deliveryType: 'Home Delivery', cancelReason: null },
  // Accepted
  { sl: 16, orderNumber: 'ORD-1774020003001-005', date: '20 MAR 2026, 04:00 PM', customer: 'Suresh Patel', phone: '+91 9765432109', restaurant: 'Bherji dabeli', items: [{ qty: 4, name: 'Dabeli', price: 20 }], totalAmount: 99.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Accepted', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 17, orderNumber: 'ORD-1774020003002-006', date: '20 MAR 2026, 04:15 PM', customer: 'Kavita Joshi', phone: '+91 9654321098', restaurant: 'quick spicy', items: [{ qty: 1, name: 'Veg Thali', price: 120 }], totalAmount: 145.00, paymentPending: false, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Accepted', deliveryType: 'Home Delivery', cancelReason: null },
  // Processing
  { sl: 18, orderNumber: 'ORD-1774020004001-007', date: '20 MAR 2026, 04:30 PM', customer: 'Deepak Verma', phone: '+91 9543210987', restaurant: 'Sagar Restro', items: [{ qty: 2, name: 'Sahi Paneer', price: 249 }], totalAmount: 528.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Processing', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 19, orderNumber: 'ORD-1774020004002-008', date: '20 MAR 2026, 04:45 PM', customer: 'Sunita Rao', phone: '+91 9432109876', restaurant: 'Biryani House', items: [{ qty: 2, name: 'Mutton Biryani', price: 280 }], totalAmount: 590.00, paymentPending: false, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Processing', deliveryType: 'Home Delivery', cancelReason: null },
  // Food On The Way
  { sl: 11, orderNumber: 'ORD-1771916180271-418', date: '24 FEB 2026, 06:56 AM', customer: 'Kasmur Shaik', phone: '+91 918317699826', restaurant: 'quick spicy', items: [{ qty: 1, name: 'VEG BIRYANI', price: 259 }], totalAmount: 278.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Food On The Way', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 20, orderNumber: 'ORD-1774020005001-009', date: '20 MAR 2026, 05:00 PM', customer: 'Rahul Mehta', phone: '+91 9321098765', restaurant: 'Tandoor Express', items: [{ qty: 1, name: 'Chicken Tikka', price: 320 }], totalAmount: 355.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Food On The Way', deliveryType: 'Home Delivery', cancelReason: null },
  // Delivered
  { sl: 21, orderNumber: 'ORD-1774020006001-010', date: '20 MAR 2026, 01:00 PM', customer: 'Pooja Nair', phone: '+91 9210987654', restaurant: 'Spice Garden', items: [{ qty: 2, name: 'Masala Dosa', price: 80 }], totalAmount: 185.00, paymentPending: false, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Delivered', deliveryType: 'Home Delivery', cancelReason: null },
  { sl: 22, orderNumber: 'ORD-1774020006002-011', date: '20 MAR 2026, 12:30 PM', customer: 'Vikram Bose', phone: '+91 9109876543', restaurant: 'Bherji dabeli', items: [{ qty: 5, name: 'Cheese Dabeli', price: 30 }], totalAmount: 175.00, paymentPending: false, paymentType: 'Cash on Delivery', paymentStatus: 'Collected', orderStatus: 'Delivered', deliveryType: 'Home Delivery', cancelReason: null },
  // Canceled
  { sl: 2, orderNumber: 'ORD-1774015793916-764', date: '20 MAR 2026, 02:09 PM', customer: 'bharmal', phone: '+91 8094672379', restaurant: 'Bherji dabeli', items: [{ qty: 2, name: 'Dabeli', price: 20 }], totalAmount: 58.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Cancelled by User', deliveryType: 'Home Delivery', cancelReason: 'Cancelled by User - Not wanted' },
  { sl: 5, orderNumber: 'ORD-1774003201209-413', date: '20 MAR 2026, 10:40 AM', customer: 'Sagar kher', phone: '+91 9009925021', restaurant: 'Sagar Restro', items: [{ qty: 1, name: 'Sahi Paneer', price: 249 }], totalAmount: 241.00, paymentPending: true, paymentType: 'Cash on Delivery', paymentStatus: 'Not Collected', orderStatus: 'Cancelled by User', deliveryType: 'Home Delivery', cancelReason: 'Cancelled by User - Tattshsyyd' },
  // Restaurant cancelled
  { sl: 3, orderNumber: 'ORD-1774015779818-506', date: '20 MAR 2026, 02:09 PM', customer: 'bharmal', phone: '+91 8094672379', restaurant: 'Bherji dabeli', items: [{ qty: 2, name: 'Dabeli', price: 20 }], totalAmount: 58.00, paymentPending: true, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Cancelled by Restaurant', deliveryType: 'Home Delivery', cancelReason: 'Cancelled by Restaurant - Order not accepted within time limit. Restaurant did not respond in time.' },
  { sl: 6, orderNumber: 'ORD-1774003185182-774', date: '20 MAR 2026, 10:39 AM', customer: 'Sagar kher', phone: '+91 9009925021', restaurant: 'Sagar Restro', items: [{ qty: 1, name: 'Sahi Paneer', price: 249 }], totalAmount: 267.00, paymentPending: true, paymentType: 'Online', paymentStatus: 'Collected', orderStatus: 'Cancelled by Restaurant', deliveryType: 'Home Delivery', cancelReason: 'Cancelled by Restaurant - Order not accepted within time limit. Restaurant did not respond in time.' },
  // Payment Failed
  { sl: 23, orderNumber: 'ORD-1774020007001-012', date: '20 MAR 2026, 11:00 AM', customer: 'Anita Desai', phone: '+91 9098765432', restaurant: 'Biryani House', items: [{ qty: 1, name: 'Veg Biryani', price: 180 }], totalAmount: 205.00, paymentPending: true, paymentType: 'Online', paymentStatus: 'Failed', orderStatus: 'Payment Failed', deliveryType: 'Home Delivery', cancelReason: 'Payment gateway timeout' },
  // Refunded
  { sl: 24, orderNumber: 'ORD-1774020008001-013', date: '19 MAR 2026, 03:00 PM', customer: 'Mohan Lal', phone: '+91 8987654321', restaurant: 'Spice Garden', items: [{ qty: 2, name: 'Paneer Butter Masala', price: 200 }], totalAmount: 430.00, paymentPending: false, paymentType: 'Online', paymentStatus: 'Refunded', orderStatus: 'Refunded', deliveryType: 'Home Delivery', cancelReason: null },
];

const TOTAL_ORDERS = 110;
const PER_PAGE = 10;
const TOTAL_PAGES = Math.ceil(TOTAL_ORDERS / PER_PAGE);

const SortTh = ({ children }: { children: React.ReactNode }) => (
  <th className="px-3 py-3 text-left whitespace-nowrap">
    <button className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wide hover:text-slate-700">
      {children} <ArrowUpDown size={10} />
    </button>
  </th>
);

const getOrderStatusStyle = (status: string) => {
  if (status === 'Ready') return 'bg-blue-100 text-blue-700';
  if (status === 'Cancelled by User') return 'bg-red-100 text-red-600';
  if (status === 'Cancelled by Restaurant') return 'bg-orange-100 text-orange-600';
  if (status === 'Delivered') return 'bg-emerald-100 text-emerald-700';
  if (status === 'Pending') return 'bg-yellow-100 text-yellow-700';
  if (status === 'Processing') return 'bg-purple-100 text-purple-700';
  if (status === 'Scheduled') return 'bg-cyan-100 text-cyan-700';
  if (status === 'Accepted') return 'bg-teal-100 text-teal-700';
  if (status === 'Payment Failed') return 'bg-red-100 text-red-700';
  if (status === 'Refunded') return 'bg-violet-100 text-violet-700';
  return 'bg-slate-100 text-slate-600';
};

export default function AllOrders() {
  const location = useLocation();
  const activeTab = PATH_TO_TAB[location.pathname] || 'All';
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // Close export dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExport(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const printOrder = (order: Order) => {
    const subtotal = order.items.reduce((s, i) => s + i.qty * i.price, 0);
    const html = `
      <html><head><title>Order Invoice</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; color: #222; }
        h1 { text-align: center; font-size: 28px; margin-bottom: 4px; }
        .sub { text-align: center; color: #666; font-size: 14px; margin-bottom: 4px; }
        h2 { font-size: 16px; margin: 20px 0 6px; }
        p { margin: 3px 0; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th { background: #4285f4; color: white; padding: 10px 12px; text-align: left; font-size: 14px; }
        td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 14px; }
        td:last-child, th:last-child { text-align: right; }
        td:first-child, th:first-child { text-align: center; width: 60px; }
        .total { font-size: 22px; font-weight: bold; margin: 16px 0 8px; letter-spacing: 1px; }
        .footer p { color: #666; font-size: 13px; }
        hr { border: none; border-top: 1px solid #ddd; margin: 16px 0; }
      </style></head>
      <body>
        <h1>Order Invoice</h1>
        <p class="sub">Order ID: ${order.orderNumber}</p>
        <p class="sub">Date: ${order.date}</p>
        <hr/>
        <h2>Customer Information</h2>
        <p>Name: ${order.customer}</p>
        <p>Phone: ${order.phone}</p>
        <h2>Restaurant</h2>
        <p>${order.restaurant}</p>
        <p>Delivery Type: ${order.deliveryType}</p>
        <table>
          <thead><tr><th>Qty</th><th>Item Name</th><th>Price</th><th>Total</th></tr></thead>
          <tbody>
            ${order.items.map(i => `<tr><td>${i.qty}</td><td>${i.name}</td><td>₹${i.price.toFixed(2)}</td><td>₹${(i.qty * i.price).toFixed(2)}</td></tr>`).join('')}
          </tbody>
        </table>
        <hr/>
        <p class="total">Total Amount: ₹${order.totalAmount.toFixed(2)}</p>
        <div class="footer">
          <p>Payment Status: ${order.paymentPending ? 'Pending' : order.paymentStatus}</p>
          <p>Order Status: ${order.orderStatus}</p>
        </div>
      </body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); }
  };
  const exportToCSV = () => {
    const headers = ['SL', 'Order ID', 'Date', 'Customer', 'Phone', 'Restaurant', 'Items', 'Total', 'Payment Type', 'Payment Status', 'Order Status'];
    const rows = filtered.map(o => [
      o.sl, o.orderNumber, o.date, o.customer, o.phone, o.restaurant,
      o.items.map(i => `${i.qty}x ${i.name}`).join('; '),
      o.totalAmount, o.paymentType, o.paymentStatus, o.orderStatus
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `orders-${activeTab}.csv`; a.click();
    URL.revokeObjectURL(url);
    setShowExport(false);
  };

  const exportToPDF = () => {
    const printContent = `
      <html><head><title>Orders - ${activeTab}</title>
      <style>body{font-family:sans-serif;font-size:11px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px;text-align:left}th{background:#f5f5f5;font-weight:600}</style>
      </head><body>
      <h2>${pageTitle} (${filtered.length})</h2>
      <table><thead><tr><th>SL</th><th>Order ID</th><th>Date</th><th>Customer</th><th>Restaurant</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
      <tbody>${filtered.map(o => `<tr><td>${o.sl}</td><td>${o.orderNumber}</td><td>${o.date}</td><td>${o.customer}<br/>${o.phone}</td><td>${o.restaurant}</td><td>${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td><td>₹${o.totalAmount}</td><td>${o.paymentType}</td><td>${o.orderStatus}</td></tr>`).join('')}
      </tbody></table></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(printContent); w.document.close(); w.print(); }
    setShowExport(false);
  };

  const ALL_COLUMNS = ['Serial Number', 'Order ID', 'Order Date', 'Customer Information', 'Restaurant', 'Food Items', 'Total Amount', 'Payment Type', 'Payment Status', 'Order Status', 'Actions'];
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    Object.fromEntries(ALL_COLUMNS.map(c => [c, true]))
  );
  const [pendingColumns, setPendingColumns] = useState<Record<string, boolean>>({ ...visibleColumns });

  const togglePending = (col: string) => setPendingColumns(p => ({ ...p, [col]: !p[col] }));
  const resetColumns = () => setPendingColumns(Object.fromEntries(ALL_COLUMNS.map(c => [c, true])));
  const applyColumns = () => { setVisibleColumns({ ...pendingColumns }); setShowSettings(false); };

  // Filter state
  const [filterPayment, setFilterPayment] = useState('All');
  const [filterDelivery, setFilterDelivery] = useState('All');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [filterToDate, setFilterToDate] = useState('');
  const [filterRestaurant, setFilterRestaurant] = useState('All Restaurants');

  const resetFilters = () => {
    setFilterPayment('All');
    setFilterDelivery('All');
    setFilterMinAmount('');
    setFilterMaxAmount('');
    setFilterFromDate('');
    setFilterToDate('');
    setFilterRestaurant('All Restaurants');
  };

  const filtered = MOCK_ORDERS.filter(o => {
    let tabMatch = false;
    if (activeTab === 'All') tabMatch = true;
    else if (activeTab === 'Canceled') tabMatch = o.orderStatus === 'Cancelled by User';
    else if (activeTab === 'Restaurant cancelled') tabMatch = o.orderStatus === 'Cancelled by Restaurant';
    else tabMatch = o.orderStatus === activeTab;

    const searchMatch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.toLowerCase().includes(search.toLowerCase()) ||
      o.restaurant.toLowerCase().includes(search.toLowerCase());
    return tabMatch && searchMatch;
  });

  const pageTitle = activeTab === 'All' ? 'All Orders' : `${activeTab} Orders`;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-slate-900">{pageTitle}</h1>
            <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-full">{filtered.length}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search your order..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-52 placeholder:text-slate-400"
              />
            </div>
            <div className="relative" ref={exportRef}>
              <button
                onClick={() => setShowExport(!showExport)}
                className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors font-medium"
              >
                <Download size={14} />
                Export
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" className="ml-0.5">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showExport && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-100 z-30 overflow-hidden">
                  <p className="px-4 py-3 text-sm font-bold text-slate-800 border-b border-slate-100">Export Format</p>
                  <button
                    onClick={exportToCSV}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <span className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 text-base">⊞</span>
                    Excel
                  </button>
                  <button
                    onClick={exportToPDF}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600 text-base">≡</span>
                    PDF
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowFilters(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
              <SlidersHorizontal size={14} />
              Filters
            </button>
            <button
              onClick={() => { setPendingColumns({ ...visibleColumns }); setShowSettings(true); }}
              className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 transition-colors">
              <Settings size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1100px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                {visibleColumns['Serial Number'] && <SortTh>SI</SortTh>}
                {visibleColumns['Order ID'] && <SortTh>Order ID</SortTh>}
                {visibleColumns['Order Date'] && <SortTh>Order Date</SortTh>}
                {visibleColumns['Customer Information'] && (
                  <th className="px-3 py-3 text-left whitespace-nowrap">
                    <button className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                      Customer Information <span className="text-slate-300">↕</span>
                    </button>
                  </th>
                )}
                {visibleColumns['Restaurant'] && <SortTh>Restaurant</SortTh>}
                {visibleColumns['Food Items'] && <SortTh>Food Items</SortTh>}
                {visibleColumns['Total Amount'] && (
                  <th className="px-3 py-3 text-right whitespace-nowrap">
                    <button className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wide ml-auto">
                      Total Amount <ArrowUpDown size={10} />
                    </button>
                  </th>
                )}
                {visibleColumns['Payment Type'] && <SortTh>Payment Type</SortTh>}
                {visibleColumns['Payment Status'] && <SortTh>Payment Status</SortTh>}
                {visibleColumns['Order Status'] && <SortTh>Order Status</SortTh>}
                {visibleColumns['Actions'] && <th className="px-3 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(order => (
                <tr key={order.sl} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  {/* SI */}
                  {visibleColumns['Serial Number'] && <td className="px-3 py-4 text-slate-500 text-sm">{order.sl}</td>}
                  {/* Order ID */}
                  {visibleColumns['Order ID'] && <td className="px-3 py-4"><span className="text-sm font-semibold text-slate-800 whitespace-nowrap">{order.orderNumber}</span></td>}
                  {/* Order Date */}
                  {visibleColumns['Order Date'] && <td className="px-3 py-4 text-sm text-slate-600 whitespace-nowrap">{order.date}</td>}
                  {/* Customer */}
                  {visibleColumns['Customer Information'] && (
                    <td className="px-3 py-4">
                      <p className="text-sm font-semibold text-slate-800">{order.customer}</p>
                      <p className="text-xs text-slate-400">{order.phone}</p>
                    </td>
                  )}
                  {/* Restaurant */}
                  {visibleColumns['Restaurant'] && <td className="px-3 py-4 text-sm text-slate-700 whitespace-nowrap">{order.restaurant}</td>}
                  {/* Food Items */}
                  {visibleColumns['Food Items'] && (
                    <td className="px-3 py-4">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 whitespace-nowrap">
                          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">{item.qty}x</span>
                          <span className="text-sm text-slate-700">{item.name}</span>
                          <span className="text-xs text-slate-400">₹{item.price}</span>
                        </div>
                      ))}
                    </td>
                  )}
                  {/* Total Amount */}
                  {visibleColumns['Total Amount'] && (
                    <td className="px-3 py-4 text-right">
                      <p className="text-sm font-bold text-slate-900 whitespace-nowrap">₹{order.totalAmount.toFixed(2)}</p>
                      {order.paymentPending && <p className="text-xs text-orange-500">Pending</p>}
                    </td>
                  )}
                  {/* Payment Type */}
                  {visibleColumns['Payment Type'] && (
                    <td className="px-3 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${order.paymentType === 'Online' ? 'text-emerald-600' : 'text-orange-500'}`}>{order.paymentType}</span>
                    </td>
                  )}
                  {/* Payment Status */}
                  {visibleColumns['Payment Status'] && (
                    <td className="px-3 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${order.paymentStatus === 'Collected' ? 'text-emerald-600' : 'text-orange-500'}`}>{order.paymentStatus}</span>
                    </td>
                  )}
                  {/* Order Status */}
                  {visibleColumns['Order Status'] && (
                    <td className="px-3 py-4 min-w-[200px]">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${getOrderStatusStyle(order.orderStatus)}`}>{order.orderStatus}</span>
                        <span className="text-xs text-slate-400 whitespace-nowrap">{order.deliveryType}</span>
                      </div>
                      {order.cancelReason && <p className="text-xs text-red-500 leading-tight max-w-[240px]">{order.cancelReason}</p>}
                    </td>
                  )}
                  {/* Actions */}
                  {visibleColumns['Actions'] && (
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setSelectedOrder(order)} className="p-1.5 text-orange-400 hover:bg-orange-50 rounded-lg transition-colors" title="View"><Eye size={15} /></button>
                        <button onClick={() => printOrder(order)} className="p-1.5 text-blue-400 hover:bg-blue-50 rounded-lg transition-colors" title="Print"><Printer size={15} /></button>
                        {order.paymentStatus === 'Collected' && order.orderStatus.includes('Cancelled') && (
                          <button className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap">₹ Refund</button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing {(currentPage - 1) * PER_PAGE + 1} to {Math.min(currentPage * PER_PAGE, TOTAL_ORDERS)} of {TOTAL_ORDERS} orders
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(5, TOTAL_PAGES) }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 text-xs rounded-lg font-semibold transition-colors ${
                  currentPage === page
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(TOTAL_PAGES, p + 1))}
              disabled={currentPage === TOTAL_PAGES}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:rounded-2xl shadow-2xl sm:max-w-2xl max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Eye size={18} className="text-orange-500" />
                  <h2 className="text-lg font-bold text-slate-900">Order Details</h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">View complete information about this order</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 hover:bg-slate-100 rounded-lg mt-0.5">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Order Info Grid */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 pb-5 border-b border-slate-100">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5 mb-1">
                    <Package size={12} /> Order ID
                  </p>
                  <p className="text-sm font-semibold text-slate-800">{selectedOrder.orderNumber}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Order Status</p>
                  <span className={`px-2.5 py-1 rounded text-xs font-semibold ${getOrderStatusStyle(selectedOrder.orderStatus)}`}>
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5 mb-1">
                    <Clock size={12} /> Order Date
                  </p>
                  <p className="text-sm text-slate-700">{selectedOrder.date}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5 mb-1">
                    <CreditCard size={12} /> Payment Status
                  </p>
                  <p className={`text-sm font-semibold ${selectedOrder.paymentStatus === 'Collected' ? 'text-emerald-600' : 'text-orange-500'}`}>
                    {selectedOrder.paymentStatus}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Estimated Delivery</p>
                  <p className="text-sm font-semibold text-slate-800">29 minutes</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Delivery Type</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedOrder.deliveryType}</p>
                </div>
              </div>

              {/* Customer Info */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <User size={15} className="text-slate-500" />
                  <p className="text-sm font-semibold text-slate-700">Customer Information</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Customer Name</p>
                    <p className="text-sm font-semibold text-slate-800">{selectedOrder.customer}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Phone</p>
                    <p className="text-sm font-semibold text-slate-800">{selectedOrder.phone}</p>
                  </div>
                </div>
              </div>

              {/* Restaurant Info */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <Store size={15} className="text-slate-500" />
                  <p className="text-sm font-semibold text-slate-700">Restaurant Information</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">Restaurant Name</p>
                  <p className="text-sm font-semibold text-slate-800">{selectedOrder.restaurant}</p>
                </div>
              </div>

              {/* Order Items */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <Package size={15} className="text-slate-500" />
                  <p className="text-sm font-semibold text-slate-700">Order Items ({selectedOrder.items.length})</p>
                </div>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-700">{item.qty}x</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-800">{item.name}</span>
                            <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-semibold rounded">Veg</span>
                          </div>
                          <p className="text-xs text-slate-400">Best quality</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-800">₹{(item.qty * item.price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin size={15} className="text-slate-500" />
                  <p className="text-sm font-semibold text-slate-700">Delivery Address</p>
                </div>
                <div className="bg-slate-50 rounded-xl px-4 py-3">
                  <p className="text-sm text-slate-700">Other, Ashapurna Colony, QQ3F+WMM, Hadecha Rd, near ICICI Bank, Shivnath Pura, Sanchore, Rajasthan 343041, India</p>
                  <p className="text-xs text-slate-400 mt-1">Coordinates: 24.754452, 71.773962</p>
                  <p className="text-xs text-slate-400">Label: Other</p>
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div>
                <p className="text-sm font-bold text-slate-800 mb-3">Pricing Breakdown</p>
                <div className="space-y-2">
                  {[
                    { label: 'Subtotal', value: selectedOrder.items.reduce((s, i) => s + i.qty * i.price, 0) },
                    { label: 'Delivery Charge', value: 10 },
                    { label: 'Platform Fee', value: 6 },
                    { label: 'Tax (GST)', value: 3 },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between text-sm">
                      <span className="text-slate-500">{row.label}</span>
                      <span className="text-slate-700 font-medium">₹{row.value.toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-bold pt-2 border-t border-slate-100">
                    <span className="text-slate-800">Total Amount</span>
                    <span className="text-emerald-600 text-base">₹{selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Settings size={18} className="text-slate-700" />
                <h2 className="text-lg font-bold text-slate-900">Table Settings</h2>
              </div>
              <button onClick={() => setShowSettings(false)} className="p-1.5 hover:bg-slate-100 rounded-lg">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="px-6 py-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-semibold text-slate-700">Visible Columns</span>
              </div>
              <div className="space-y-3">
                {ALL_COLUMNS.map(col => (
                  <div key={col} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => togglePending(col)}
                        className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${pendingColumns[col] ? 'bg-blue-600' : 'border-2 border-slate-300'}`}
                      >
                        {pendingColumns[col] && (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </button>
                      <span className="text-sm text-slate-700">{col}</span>
                    </div>
                    {pendingColumns[col] && (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M2 7L5.5 10.5L12 3" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
              <button onClick={resetColumns} className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                Reset
              </button>
              <button onClick={applyColumns} className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors">
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">Filter Orders</h2>
              <button onClick={() => setShowFilters(false)} className="p-1.5 hover:bg-slate-100 rounded-lg">
                <X size={18} className="text-slate-500" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Payment Status */}
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">Payment Status</p>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Paid', 'Unpaid', 'Failed', 'Refunded'].map(opt => (
                    <button key={opt} onClick={() => setFilterPayment(opt)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterPayment === opt ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Type */}
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">Delivery Type</p>
                <div className="flex flex-wrap gap-2">
                  {['All', 'Home Delivery', 'Take Away', 'Dine In'].map(opt => (
                    <button key={opt} onClick={() => setFilterDelivery(opt)}
                      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filterDelivery === opt ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Min Amount (₹)</label>
                  <input type="number" value={filterMinAmount} onChange={e => setFilterMinAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Max Amount (₹)</label>
                  <input type="number" value={filterMaxAmount} onChange={e => setFilterMaxAmount(e.target.value)}
                    placeholder="10000"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">From Date</label>
                  <input type="date" value={filterFromDate} onChange={e => setFilterFromDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1.5 block">To Date</label>
                  <input type="date" value={filterToDate} onChange={e => setFilterToDate(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
              </div>

              {/* Restaurant */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1.5 block">Restaurant</label>
                <select value={filterRestaurant} onChange={e => setFilterRestaurant(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white">
                  <option>All Restaurants</option>
                  <option>Bherji dabeli</option>
                  <option>Sagar Restro</option>
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
              <button onClick={() => { resetFilters(); setShowFilters(false); }}
                className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-white transition-colors">
                Reset
              </button>
              <button onClick={() => setShowFilters(false)}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
