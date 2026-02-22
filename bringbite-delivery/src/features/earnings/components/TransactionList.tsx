import { motion } from 'framer-motion';
import { IndianRupee, Clock, Package } from 'lucide-react';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  date: string;
  description: string;
}

interface TransactionListProps {
  transactions: Transaction[];
}

const TransactionList = ({ transactions }: TransactionListProps) => {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <h3 className="text-lg font-black mb-6 text-slate-800">Recent Transactions</h3>
      <div className="space-y-3">
        {transactions.map((transaction, index) => (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-slate-50 rounded-2xl p-4 hover:bg-slate-100 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Package size={20} className="text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-800">{transaction.description}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={12} />
                    <span>{transaction.date}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-emerald-600 flex items-center gap-1">
                  <IndianRupee size={14} />
                  {transaction.amount}
                </p>
                <span className="text-xs text-slate-400 capitalize">{transaction.type}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TransactionList;
