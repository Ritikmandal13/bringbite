import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, IndianRupee, AlertCircle, CheckCircle2 } from 'lucide-react';
import Button from '../../../shared/Button';

interface PayoutRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  onSubmit: (amount: number) => Promise<void>;
}

const PayoutRequestModal = ({ isOpen, onClose, availableBalance, onSubmit }: PayoutRequestModalProps) => {
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const amountNum = parseFloat(amount);

    if (!amountNum || amountNum < 100) {
      setError('Minimum withdrawal amount is ₹100');
      return;
    }

    if (amountNum > availableBalance) {
      setError('Insufficient balance');
      return;
    }

    setIsLoading(true);
    try {
      await onSubmit(amountNum);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setAmount('');
      }, 2000);
    } catch (err: any) {
      setError(err || 'Failed to request payout');
    } finally {
      setIsLoading(false);
    }
  };

  const quickAmounts = [500, 1000, 2000, availableBalance];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 relative">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <X size={20} />
              </button>

              {success ? (
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="text-emerald-600" size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Request Submitted!</h3>
                  <p className="text-slate-500">Your payout request is being processed</p>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Request Payout</h2>
                    <p className="text-slate-500 text-sm">Withdraw your earnings to your bank account</p>
                  </div>

                  {/* Available Balance */}
                  <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-4 mb-6">
                    <p className="text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1">Available Balance</p>
                    <p className="text-3xl font-black text-emerald-900 flex items-center gap-1">
                      <IndianRupee size={24} />
                      {availableBalance.toLocaleString('en-IN')}
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit}>
                    {/* Amount Input */}
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Enter Amount
                      </label>
                      <div className="relative">
                        <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0"
                          className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-lg font-bold"
                          min="100"
                          max={availableBalance}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Minimum: ₹100 | Maximum: ₹{availableBalance.toLocaleString('en-IN')}</p>
                    </div>

                    {/* Quick Amount Buttons */}
                    <div className="mb-6">
                      <p className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">Quick Select</p>
                      <div className="grid grid-cols-4 gap-2">
                        {quickAmounts.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setAmount(amt.toString())}
                            disabled={amt > availableBalance}
                            className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                              amt > availableBalance
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-emerald-700'
                            }`}
                          >
                            ₹{amt >= 1000 ? `${amt / 1000}k` : amt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-sm">
                        <AlertCircle size={16} />
                        {error}
                      </div>
                    )}

                    {/* Info */}
                    <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700">
                      <p className="font-bold mb-1">Processing Time</p>
                      <p>Payouts are processed within 1-2 business days</p>
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isLoading || !amount}
                      className="w-full py-4 rounded-xl text-base font-bold"
                    >
                      {isLoading ? 'Processing...' : 'Request Payout'}
                    </Button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PayoutRequestModal;
