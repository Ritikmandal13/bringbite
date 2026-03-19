import { motion } from 'framer-motion';
import { CheckCircle2, IndianRupee, Package } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Delivery {
  id: string;
  restaurant: string;
  customer: string;
  amount: number;
  time: string;
  status: string;
}

interface RecentDeliveriesListProps {
  deliveries: Delivery[];
}

const RecentDeliveriesList = ({ deliveries }: RecentDeliveriesListProps) => {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-black text-slate-800">Recent Deliveries</h3>
        <Link
          to="/delivery/tasks"
          className="text-xs font-bold text-primary hover:text-primary/80 uppercase tracking-wider"
        >
          View All →
        </Link>
      </div>

      {deliveries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
            <Package size={28} className="text-slate-300" />
          </div>
          <p className="text-sm font-bold text-slate-400">No deliveries yet</p>
          <p className="text-xs text-slate-300 mt-1">Complete your first delivery to see history here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery, index) => (
            <motion.div
              key={delivery.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-50 rounded-2xl p-4 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <CheckCircle2 size={20} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-800">{delivery.restaurant}</p>
                    <p className="text-xs text-slate-500">{delivery.customer}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-sm text-slate-800 flex items-center gap-1">
                    <IndianRupee size={14} />
                    {delivery.amount}
                  </p>
                  <p className="text-xs text-slate-400">{delivery.time}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentDeliveriesList;
