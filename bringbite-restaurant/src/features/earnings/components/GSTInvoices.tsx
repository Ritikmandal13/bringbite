import { FileText, Download } from 'lucide-react';

interface GSTInvoicesProps {
    months: string[];
}

const GSTInvoices = ({ months }: GSTInvoicesProps) => {
    return (
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-bl-[5rem] blur-2xl" />
            <div className="relative z-10">
                <h3 className="text-xl font-semibold uppercase tracking-tight mb-4">
                    GST Invoices
                </h3>
                <p className="text-slate-400 text-xs leading-relaxed mb-6 font-medium">
                    Download your monthly GST and performance invoices for tax filing.
                </p>
                <div className="space-y-3">
                    {months.map((month) => (
                        <button 
                            key={month} 
                            className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-white/10 group"
                        >
                            <div className="flex items-center gap-3">
                                <FileText size={18} className="text-primary" />
                                <span className="text-xs font-bold uppercase tracking-widest">
                                    {month}
                                </span>
                            </div>
                            <Download 
                                size={14} 
                                className="opacity-40 group-hover:opacity-100 transition-opacity" 
                            />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GSTInvoices;
