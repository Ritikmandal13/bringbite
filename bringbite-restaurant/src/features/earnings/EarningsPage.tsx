import { Download } from 'lucide-react';
import Button from '../../shared/Button';
import EarningsSummary from './components/EarningsSummary';
import PayoutHistory from './components/PayoutHistory';
import GSTInvoices from './components/GSTInvoices';
import PayoutAccount from './components/PayoutAccount';

const Earnings = () => {
    // Mock data
    const summaryStats = [
        { label: "Today's Earnings", value: "₹4,250", change: "+12%", trend: 'up' as const },
        { label: "Weekly Revenue", value: "₹28,400", change: "+8%", trend: 'up' as const },
        { label: "Pending Payout", value: "₹12,200", change: "Due in 2 days", trend: 'neutral' as const },
        { label: "Total Commission", value: "₹5,680", change: "20% Avg", trend: 'neutral' as const }
    ];

    const payoutHistory = [
        { id: 'PAY-8821', date: '21 Jan 2026', amount: 14200, status: 'Settled', bank: 'HDFC ****4291' },
        { id: 'PAY-8815', date: '14 Jan 2026', amount: 12850, status: 'Settled', bank: 'HDFC ****4291' },
        { id: 'PAY-8809', date: '07 Jan 2026', amount: 15600, status: 'Settled', bank: 'HDFC ****4291' }
    ];

    const gstMonths = ['Dec 2025', 'Nov 2025', 'Oct 2025'];

    const bankAccount = {
        bankName: 'HDFC Bank India',
        accountNumber: '****4291'
    };

    return (
        <div className="space-y-10">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl md:text-6xl font-semibold text-slate-900 tracking-tighter uppercase">
                        Earnings & <span className="text-primary">Payouts.</span>
                    </h1>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-2">Manage your revenue and payout history</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" className="px-6 h-14 rounded-2xl text-[10px] font-semibold uppercase tracking-widest border-slate-100 shadow-sm">
                        <Download size={18} className="mr-2" /> Download Report
                    </Button>
                </div>
            </header>

            {/* Stats Grid */}
            <EarningsSummary stats={summaryStats} />

            {/* Payout History & Side Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <PayoutHistory payouts={payoutHistory} />

                {/* Side Panel - GST & Bank Account */}
                <div className="space-y-6">
                    <GSTInvoices months={gstMonths} />
                    <PayoutAccount account={bankAccount} />
                </div>
            </div>
        </div>
    );
};

export default Earnings;
