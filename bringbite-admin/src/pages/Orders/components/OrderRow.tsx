import React from 'react';
import { Eye, Printer, ChevronDown, Settings } from 'lucide-react';
import { Order } from '../types';

interface OrderRowProps {
  order: Order;
  visibleColumns: Record<string, boolean>;
  onView: (order: Order) => void;
  onStatusUpdate: (id: string, newStatus: string) => void;
}

const STATUS_OPTIONS = [
  'PENDING',
  'ACCEPTED',
  'PREPARING',
  'READY',
  'COMPLETED',
  'CANCELLED'
];

export const getOrderStatusStyle = (status: string) => {
  switch (status.toUpperCase()) {
    case 'READY': return 'bg-sky-100 text-sky-700 border-sky-200';
    case 'PENDING': return 'bg-orange-50 text-orange-600 border-orange-100';
    case 'ACCEPTED': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
    case 'PREPARING': return 'bg-blue-50 text-blue-600 border-blue-100';
    case 'FOOD ON THE WAY': return 'bg-amber-50 text-amber-600 border-amber-100';
    case 'DELIVERED':
    case 'COMPLETED': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    case 'CANCELLED BY USER':
    case 'CANCELLED BY RESTAURANT':
    case 'CANCELLED':
    case 'PAYMENT FAILED': return 'bg-rose-50 text-rose-600 border-rose-100';
    case 'REFUNDED': return 'bg-slate-100 text-slate-600 border-slate-200';
    default: return 'bg-slate-50 text-slate-600';
  }
};

const OrderRow: React.FC<OrderRowProps> = ({ order, visibleColumns, onView, onStatusUpdate }) => {
  return (
    <tr className="hover:bg-slate-50/80 transition-colors border-b border-slate-50 group">
      {visibleColumns['Sl'] && (
        <td className="px-3 py-4 text-xs font-medium text-slate-500">{order.sl}</td>
      )}
      {visibleColumns['Order ID'] && (
        <td className="px-3 py-4">
          <span className="text-xs font-black text-slate-900 truncate block max-w-[120px]">{order.orderNumber}</span>
        </td>
      )}
      {visibleColumns['Order Date'] && (
        <td className="px-3 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">{order.date}</td>
      )}
      {visibleColumns['Customer Information'] && (
        <td className="px-3 py-4">
          <div className="space-y-0.5 min-w-[140px]">
            <p className="text-xs font-black text-slate-900 truncate leading-none">{order.customer}</p>
            <p className="text-[10px] font-bold text-slate-400 tracking-tight">{order.phone}</p>
          </div>
        </td>
      )}
      {visibleColumns['Restaurant'] && (
        <td className="px-3 py-4 whitespace-nowrap min-w-[140px]">
          <span className="text-xs font-black text-slate-900">{order.restaurant}</span>
        </td>
      )}
      {visibleColumns['Food Items'] && (
        <td className="px-3 py-4 min-w-[200px]">
          <div className="space-y-1.5">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-2 group/item">
                <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">{item.qty}x</span>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-600 leading-tight group-hover/item:text-slate-900 transition-colors">{item.name}</span>
                  <span className="text-[9px] font-medium text-slate-400 italic">₹{item.price}</span>
                </div>
              </div>
            ))}
          </div>
        </td>
      )}
      {visibleColumns['Total Amount'] && (
        <td className="px-3 py-4">
          <span className="text-sm font-black text-slate-900 whitespace-nowrap">₹{order.totalAmount.toFixed(2)}</span>
        </td>
      )}
      {visibleColumns['Payment Type'] && (
        <td className="px-3 py-4">
          <div className="flex flex-col gap-1">
            <span className={`text-[10px] font-black uppercase tracking-widest ${order.paymentPending ? 'text-orange-500' : 'text-blue-500'}`}>
              {order.paymentType}
            </span>
          </div>
        </td>
      )}
      {visibleColumns['Payment Status'] && (
        <td className="px-3 py-4">
          <span className={`text-[10px] font-black uppercase tracking-widest ${order.paymentStatus === 'Collected' || order.paymentStatus === 'COMPLETED' ? 'text-emerald-500' : 'text-orange-500'}`}>
            {order.paymentStatus}
          </span>
        </td>
      )}
      {visibleColumns['Order Status'] && (
        <td className="px-3 py-4 min-w-[180px]">
          <div className="flex flex-col gap-1.5">
            <span className={`w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getOrderStatusStyle(order.orderStatus)}`}>
              {order.orderStatus}
            </span>
            <span className="text-[10px] font-bold text-slate-400 opacity-60">
              {order.deliveryType}
            </span>
          </div>
          {order.cancelReason && (
            <p className="text-[10px] text-rose-400 italic line-clamp-1 mt-1 font-bold">{order.cancelReason}</p>
          )}
        </td>
      )}
      {visibleColumns['Actions'] && (
        <td className="px-3 py-4 text-right">
          <div className="flex items-center justify-end gap-1.5 pr-2">
            <div className="relative group/status-pick">
              <button 
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                title="Change Status"
              >
                <Settings size={16} />
              </button>
              {/* Simple hidden select for functionality without visual clutter */}
              <select
                onChange={(e) => onStatusUpdate(order.id, e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
                value={order.orderStatus.toUpperCase()}
              >
                {STATUS_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => onView(order)}
              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              title="View Details"
            >
              <Eye size={16} />
            </button>
            <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
              <Printer size={16} />
            </button>
          </div>
        </td>
      )}
    </tr>
  );
};

export default OrderRow;
