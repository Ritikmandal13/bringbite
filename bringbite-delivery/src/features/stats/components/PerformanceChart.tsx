import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface PerformanceChartProps {
  data: {
    label: string;
    value: number;
  }[];
}

const PerformanceChart = ({ data }: PerformanceChartProps) => {
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="text-primary" size={20} />
        <h3 className="text-lg font-black text-slate-800">Weekly Performance</h3>
      </div>

      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={item.label}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-600">{item.label}</span>
              <span className="text-sm font-black text-slate-800">{item.value}</span>
            </div>
            <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / maxValue) * 100}%` }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="h-full bg-gradient-to-r from-primary to-orange-500 rounded-full"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PerformanceChart;
