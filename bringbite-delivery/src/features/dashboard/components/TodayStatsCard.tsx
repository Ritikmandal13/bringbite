import { motion } from 'framer-motion';
import { IndianRupee, Package, Clock, Star } from 'lucide-react';

interface TodayStatsCardProps {
  stats: {
    earnings: number;
    deliveries: number;
    hours: number;
    rating: number;
  };
}

const TodayStatsCard = ({ stats }: TodayStatsCardProps) => {
  const statItems = [
    { label: 'Earnings', value: `₹${stats.earnings}`, icon: IndianRupee, color: 'emerald' },
    { label: 'Deliveries', value: stats.deliveries, icon: Package, color: 'blue' },
    { label: 'Hours', value: stats.hours, icon: Clock, color: 'orange' },
    { label: 'Rating', value: stats.rating, icon: Star, color: 'yellow' },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <h3 className="text-lg font-black mb-6 text-slate-800">Today's Performance</h3>
      <div className="grid grid-cols-2 gap-4">
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-slate-50 rounded-2xl p-4"
          >
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-10 h-10 bg-${item.color}-100 rounded-xl flex items-center justify-center`}
              >
                <item.icon size={20} className={`text-${item.color}-600`} />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-800">{item.value}</p>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
              {item.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TodayStatsCard;
