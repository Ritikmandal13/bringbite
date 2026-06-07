import { Shield } from 'lucide-react';

const PaymentsSettings = () => {
    const paymentMethods = [
        { name: 'Cash on Delivery', enabled: true },
        { name: 'UPI Payments', enabled: true },
        { name: 'Credit/Debit Cards', enabled: true },
        { name: 'Digital Wallets', enabled: false }
    ];

    return (
        <div className="p-6 md:p-10 space-y-12">
            <div className="space-y-8">
                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                    Settlement Methods
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paymentMethods.map((method) => (
                        <div
                            key={method.name}
                            className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between ring-4 ring-white"
                        >
                            <span className="font-semibold text-slate-900 text-xs uppercase tracking-widest">
                                {method.name}
                            </span>
                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-semibold uppercase tracking-widest ${
                                method.enabled
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-slate-200 text-slate-600'
                            }`}>
                                {method.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 ring-4 ring-white">
                <h4 className="font-semibold text-primary text-xl tracking-tight mb-2 flex items-center gap-2 uppercase">
                    <Shield size={24} />
                    Settlement Bank
                </h4>
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.2em] mb-8">
                    Your earnings will be transferred to this secure account
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">
                            Account Number
                        </label>
                        <input
                            type="text"
                            placeholder="XXXX XXXX XXXX 1234"
                            className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">
                            IFSC Code
                        </label>
                        <input
                            type="text"
                            placeholder="SBIN0001234"
                            className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentsSettings;
