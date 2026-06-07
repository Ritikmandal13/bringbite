import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search } from 'lucide-react';
import { Order } from '../types';

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ order, onClose }) => {
  if (!order) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative overflow-hidden z-10"
        >
          <div className="flex items-center justify-between p-8 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-sm">
                <Search size={22} />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-xl font-black text-slate-900">Order Context</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Transaction Identity & Status</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl transition-all border border-transparent hover:border-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto no-scrollbar">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Order Number', value: order.orderNumber },
                { label: 'Date Time', value: order.date },
                { label: 'Payment Type', value: order.paymentType },
                { label: 'Payment Status', value: order.paymentStatus }
              ].map((info, idx) => (
                <div key={idx} className="space-y-1.5 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-slate-100 transition-all cursor-default">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{info.label}</p>
                  <p className="text-xs font-black text-slate-800 leading-tight">{info.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-slate-50/30 rounded-[2rem] border border-slate-100/50 p-6 md:p-8 space-y-6">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Cart Inventory</h4>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{order.items.length} Unique Items</span>
              </div>
              <div className="space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-black group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                        {item.qty}
                      </div>
                      <span className="text-xs font-black text-slate-900">{item.name}</span>
                    </div>
                    <span className="text-xs font-black text-slate-900 bg-slate-50 px-4 py-2 rounded-xl group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">₹{item.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 md:space-y-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500 opacity-10 rounded-full group-hover:scale-110 transition-transform"></div>
              <div className="flex items-center justify-between relative z-10 px-2">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Revenue Settlement</h4>
                <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/10 ${order.paymentStatus === 'Collected' || order.paymentStatus === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
                {[
                  { label: 'Items Sum', value: order.subtotal },
                  { label: 'Logistics', value: order.deliveryCharge },
                  { label: 'Platform', value: order.platformFee },
                  { label: 'Taxation', value: order.tax }
                ].map((price, idx) => (
                  <div key={idx} className="space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">{price.label}</p>
                    <p className="text-sm font-black text-white">₹{price.value.toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <div className="pt-8 border-t border-white/10 flex items-center justify-between px-2 relative z-10">
                <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">Total Billed Capacity</span>
                <span className="text-3xl font-black text-white tracking-tight">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="p-8 border-t border-slate-100 flex gap-4">
            <button className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-[0.98]">
              Archive Statement
            </button>
            <button
              onClick={onClose}
              className="px-8 py-4 bg-slate-50 text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default OrderDetailsModal;
