import { CreditCard } from 'lucide-react';

interface BankAccount {
    bankName: string;
    accountNumber: string;
}

interface PayoutAccountProps {
    account: BankAccount;
}

const PayoutAccount = ({ account }: PayoutAccountProps) => {
    return (
        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all">
            <div className="flex items-center gap-3 mb-4 text-slate-900">
                <CreditCard size={20} className="text-primary" />
                <h3 className="font-semibold uppercase tracking-tight">
                    Payout Account
                </h3>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
                    Primary Bank
                </p>
                <p className="text-sm font-semibold text-slate-900 uppercase tracking-tight">
                    {account.bankName}
                </p>
                <p className="text-xs font-medium text-slate-500 mb-4">
                    Account: {account.accountNumber}
                </p>
                <button className="text-[10px] font-semibold text-primary uppercase tracking-[0.2em] hover:underline transition-all">
                    Update Details
                </button>
            </div>
        </div>
    );
};

export default PayoutAccount;
