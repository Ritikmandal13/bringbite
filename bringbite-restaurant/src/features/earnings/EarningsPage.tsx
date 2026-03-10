import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import Button from '../../shared/Button';
import EarningsSummary from './components/EarningsSummary';
import PayoutHistory from './components/PayoutHistory';
import GSTInvoices from './components/GSTInvoices';
import PayoutAccount from './components/PayoutAccount';
import api from '../../services/api';

const Earnings = () => {
    const [loading, setLoading] = useState(true);
    const [summaryStats, setSummaryStats] = useState([
        { label: "Today's Earnings", value: "₹0", change: "+0%", trend: 'up' as const },
        { label: "Weekly Revenue", value: "₹0", change: "+0%", trend: 'up' as const },
        { label: "Pending Payout", value: "₹0", change: "Due soon", trend: 'neutral' as const },
        { label: "Total Commission", value: "₹0", change: "0%", trend: 'neutral' as const }
    ]);
    const [payoutHistory, setPayoutHistory] = useState<any[]>([]);
    const [bankAccount, setBankAccount] = useState({
        bankName: 'Not Set',
        accountNumber: '****'
    });

    useEffect(() => {
        fetchEarningsData();
        fetchBankDetails();
    }, []);

    const fetchBankDetails = async () => {
        try {
            const response = await api.get('/restaurant/settings/bank');
            const data = response.data.data.bankDetails;
            
            if (data.bankName && data.accountNumber) {
                const maskedAccount = '****' + data.accountNumber.slice(-4);
                setBankAccount({
                    bankName: data.bankName,
                    accountNumber: maskedAccount
                });
            }
        } catch (error) {
            console.error('Error fetching bank details:', error);
        }
    };

    const fetchEarningsData = async () => {
        try {
            setLoading(true);
            
            // Fetch summary
            const summaryRes = await api.get('/restaurant/earnings/summary');
            const data = summaryRes.data.data;
            
            // Format settlement message
            const daysText = data.daysUntilSettlement === 1 
                ? 'Due tomorrow' 
                : `Due in ${data.daysUntilSettlement} days`;

            setSummaryStats([
                { 
                    label: "Today's Earnings", 
                    value: `₹${data.todayEarnings.toLocaleString('en-IN')}`, 
                    change: `+${data.todayGrowth}%`, 
                    trend: 'up' as const 
                },
                { 
                    label: "Weekly Revenue", 
                    value: `₹${data.weeklyRevenue.toLocaleString('en-IN')}`, 
                    change: `+${data.weeklyGrowth}%`, 
                    trend: 'up' as const 
                },
                { 
                    label: "Pending Payout", 
                    value: `₹${data.pendingPayout.toLocaleString('en-IN')}`, 
                    change: daysText, 
                    trend: 'neutral' as const 
                },
                { 
                    label: "Total Commission", 
                    value: `₹${data.totalCommission.toLocaleString('en-IN')}`, 
                    change: "20% Avg", 
                    trend: 'neutral' as const 
                }
            ]);

            // Fetch payout history
            const payoutsRes = await api.get('/restaurant/earnings/payouts');
            const payouts = payoutsRes.data.data.payouts;
            
            setPayoutHistory(payouts.map((p: any) => ({
                id: p.payoutId,
                date: new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
                amount: p.amount,
                status: p.status === 'SETTLED' ? 'Settled' : p.status === 'PENDING' ? 'Pending' : 'Processing',
                bank: p.bankAccount
            })));

            setLoading(false);
        } catch (error) {
            console.error('Error fetching earnings:', error);
            setLoading(false);
        }
    };

    const gstMonths = ['Dec 2025', 'Nov 2025', 'Oct 2025'];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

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
                    <PayoutAccount account={bankAccount} onUpdate={fetchBankDetails} />
                </div>
            </div>
        </div>
    );
};

export default Earnings;
