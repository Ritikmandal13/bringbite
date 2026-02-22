import { motion } from 'framer-motion';
import { IndianRupee, TrendingUp, ArrowUpRight } from 'lucide-react';

interface EarningsSummaryProps {
  today: number;
  week: number;
  month: number;
}

const EarningsSummary = ({ today, week, month }: EarningsSummaryProps) => {
  return (
    <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <IndianRupee size={20} />
          <span className="text-sm font-bold uppercase tracking-wider opacity-90">
            Total Earnings
          </span>
        </div>
        
        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-5xl font-black mb-6"
        >
          ₹{month.toLocaleString()}
        </motion.h2>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">Today</p>
            <p className="text-2xl font-black">₹{today}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">This Week</p>
            <p className="text-2xl font-black">₹{week}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 w-fit">
          <TrendingUp size={16} />
          <span className="text-sm font-bold">+12% from last month</span>
          <ArrowUpRight size={16} />
        </div>
      </div>
    </div>
  );
};

export default EarningsSummary;
