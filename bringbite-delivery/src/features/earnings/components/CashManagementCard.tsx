import { motion } from 'framer-motion';
import { Wallet, TrendingUp, AlertCircle, ArrowUpRight, Clock } from 'lucide-react';
import Button from '../../../shared/Button';
import { useState } from 'react';

interface CashManagementCardProps {
  cashInHand: number;
  todayCashCollected: number;
  cashLimit: number;
  onDeposit: () => void;
}

const CashManagementCard = ({ 
  cashInHand, 
  todayCashCollected, 
  cashLimit,
  onDeposit 
}: CashManagementCardProps) => {
  const [showHistory, setShowHistory] = useState(false);
  
  const cashPercentage = (cashInHand / cashLimit) * 100;
  const isNearLimit = cashPercentage >= 80;
  const isOverLimit = cashPercentage >= 100;

  // Mock deposit history - in real app, fetch from API
  const depositHistory = [
    { id: 1, amount: 2500, date: '2024-03-24 14:30', status: 'COMPLETED' },
    { id: 2, amount: 3200, date: '2024-03-23 16:45', status: 'COMPLETED' },
    { id: 3, amount: 1800, date: '2024-03-22 18:20', status: 'COMPLETED' },
  ];

  return (
    <div className="space-y-4">
      {/* Main Cash Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-3xl p-6 shadow-xl ${
          isOverLimit 
            ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-200' 
            : isNearLimit
            ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-orange-200'
            : 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-200'
        } text-white`}
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-white/80 text-xs font-bold uppercase tracking-widest mb-2">
              Cash in Hand
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold mb-1">
              ₹{cashInHand.toLocaleString('en-IN')}
            </h2>
            <p className="text-white/80 text-sm">
              Limit: ₹{cashLimit.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Wallet size={28} />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-white/80">Cash Collected</span>
            <span className="font-bold">{cashPercentage.toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(cashPercentage, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isOverLimit ? 'bg-white' : 'bg-white/90'
              }`}
            />
          </div>
        </div>

        {/* Warning Message */}
        {isNearLimit && (
          <div className="flex items-start gap-2 bg-white/20 rounded-xl p-3 mb-4 backdrop-blur-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold mb-1">
                {isOverLimit ? 'Cash Limit Exceeded!' : 'Approaching Cash Limit'}
              </p>
              <p className="text-white/90">
                {isOverLimit 
                  ? 'Please deposit cash immediately to continue accepting COD orders.'
                  : 'Consider depositing cash soon to avoid reaching your limit.'}
              </p>
            </div>
          </div>
        )}

        <div className="h-px bg-white/20 mb-4" />

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Today's Collection</p>
            <p className="text-xl font-bold flex items-center gap-1">
              <TrendingUp size={16} />
              ₹{todayCashCollected.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-white/70 text-xs uppercase tracking-wider mb-1">Available Space</p>
            <p className="text-xl font-bold">
              ₹{Math.max(0, cashLimit - cashInHand).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            onClick={onDeposit}
            className="py-3 bg-white text-slate-900 hover:bg-white/90 font-bold rounded-xl"
          >
            Deposit Cash
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowHistory(!showHistory)}
            className="py-3 bg-white/20 text-white hover:bg-white/30 font-bold rounded-xl backdrop-blur-sm"
          >
            {showHistory ? 'Hide' : 'View'} History
          </Button>
        </div>
      </motion.div>

      {/* Deposit History */}
      {showHistory && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
        >
          <div className="p-4 border-b border-slate-200">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Clock size={18} />
              Deposit History
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {depositHistory.map((deposit) => (
              <div key={deposit.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <p className="font-semibold text-slate-900">₹{deposit.amount.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500">{deposit.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                    {deposit.status}
                  </span>
                  <ArrowUpRight size={16} className="text-emerald-600" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
            <AlertCircle className="text-blue-600" size={20} />
          </div>
          <div className="text-sm text-blue-900">
            <p className="font-bold mb-1">About Cash Management</p>
            <ul className="space-y-1 text-blue-800">
              <li>• Deposit cash at any BringBite hub or partner location</li>
              <li>• Cash limit helps ensure safe handling of funds</li>
              <li>• Deposits are instantly reflected in your account</li>
              <li>• Keep receipts for all cash deposits</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashManagementCard;
