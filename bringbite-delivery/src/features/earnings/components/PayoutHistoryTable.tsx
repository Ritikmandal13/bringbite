import { motion } from 'framer-motion';
import { Clock, CheckCircle2, XCircle, AlertCircle, Loader } from 'lucide-react';

interface PayoutHistoryTableProps {
  payouts: any[];
  isLoading: boolean;
  onCancel?: (payoutId: string) => void;
}

const PayoutHistoryTable = ({ payouts, isLoading, onCancel }: PayoutHistoryTableProps) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle2 className="text-emerald-600" size={18} />;
      case 'PROCESSING':
        return <Loader className="text-blue-600 animate-spin" size={18} />;
      case 'PENDING':
        return <Clock className="text-amber-600" size={18} />;
      case 'REJECTED':
      case 'FAILED':
        return <XCircle className="text-red-600" size={18} />;
      default:
        return <AlertCircle className="text-slate-400" size={18} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-700';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-700';
      case 'PENDING':
        return 'bg-amber-100 text-amber-700';
      case 'REJECTED':
      case 'FAILED':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm font-medium">Loading payout history...</p>
      </div>
    );
  }

  if (payouts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Clock className="text-slate-300" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Payout History</h3>
        <p className="text-slate-500 text-sm">Your payout requests will appear here</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200">
        <h3 className="font-semibold text-slate-900">Payout History</h3>
        <p className="text-xs text-slate-500 mt-0.5">{payouts.length} requests</p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                Settlement Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-slate-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {payouts.map((payout, index) => (
              <motion.tr
                key={payout.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="hover:bg-slate-50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-slate-900">
                    {new Date(payout.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(payout.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-base font-bold text-slate-900">
                    ₹{payout.amount.toLocaleString('en-IN')}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(payout.status)}
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${getStatusColor(payout.status)}`}>
                      {payout.status}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                  {payout.settlementDate
                    ? new Date(payout.settlementDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })
                    : '—'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  {payout.status === 'PENDING' && onCancel && (
                    <button
                      onClick={() => onCancel(payout.id)}
                      className="text-red-600 hover:text-red-700 font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  {payout.adminNote && (
                    <div className="text-xs text-slate-500 mt-1">{payout.adminNote}</div>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PayoutHistoryTable;
