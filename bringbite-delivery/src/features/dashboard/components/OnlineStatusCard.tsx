import { motion } from 'framer-motion';
import { Power, PowerOff } from 'lucide-react';
import Button from '../../../shared/Button';

interface OnlineStatusCardProps {
  isOnline: boolean;
  onToggle: () => void;
  isLoading?: boolean;
}

const OnlineStatusCard = ({ isOnline, onToggle, isLoading }: OnlineStatusCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-3xl p-8 shadow-lg border-2 transition-all ${
        isOnline
          ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200'
          : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
            STATUS
          </p>
          <h2
            className={`text-3xl font-black ${
              isOnline ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            {isOnline ? 'Online' : 'Offline'}
          </h2>
        </div>
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
            isOnline ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        >
          {isOnline ? (
            <Power className="text-white" size={32} />
          ) : (
            <PowerOff className="text-white" size={32} />
          )}
        </div>
      </div>

      {isOnline && (
        <div className="bg-emerald-500 text-white px-4 py-2 rounded-xl inline-flex items-center gap-2 mb-6">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          <span className="text-xs font-bold">Ready for orders</span>
        </div>
      )}

      <Button
        variant={isOnline ? 'secondary' : 'primary'}
        fullWidth
        className="py-4 text-base font-bold rounded-2xl h-16"
        onClick={onToggle}
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
        ) : (
          isOnline ? 'Go Offline' : 'Go Online'
        )}
      </Button>
    </motion.div>
  );
};

export default OnlineStatusCard;
