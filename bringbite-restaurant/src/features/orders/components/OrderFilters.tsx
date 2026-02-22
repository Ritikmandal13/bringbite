import { Search } from 'lucide-react';

interface StatusConfig {
    label: string;
    color: string;
    count: number;
}

interface OrderFiltersProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    selectedStatus: string;
    onStatusChange: (status: string) => void;
    statusConfig: Record<string, StatusConfig>;
}

const OrderFilters = ({
    searchQuery,
    onSearchChange,
    selectedStatus,
    onStatusChange,
    statusConfig
}: OrderFiltersProps) => {
    return (
        <div className="flex flex-col gap-6 md:gap-8">
            {/* Search */}
            <div className="relative group">
                <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={24} />
                <input
                    type="text"
                    placeholder="Search by Order ID or Customer Name..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-16 pr-8 py-6 bg-white border border-slate-100 rounded-[2.5rem] focus:outline-none focus:ring-8 focus:ring-primary/5 focus:border-primary font-semibold text-xs uppercase tracking-[0.2em] placeholder:text-slate-300 shadow-sm transition-all"
                />
            </div>

            {/* Status Tabs */}
            <div className="flex gap-3 overflow-x-auto pb-6 no-scrollbar -mx-4 px-4 scroll-smooth">
                {Object.entries(statusConfig).map(([key, config]) => (
                    <button
                        key={key}
                        onClick={() => onStatusChange(key)}
                        className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-4 border ${
                            selectedStatus === key
                                ? 'bg-slate-900 text-white border-slate-900 shadow-2xl shadow-slate-900/30 ring-4 ring-slate-900/10'
                                : 'bg-white text-slate-400 border-slate-100 hover:text-slate-900 hover:border-slate-300'
                        }`}
                    >
                        {config.label}
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] leading-none ${
                            selectedStatus === key ? 'bg-white/20' : 'bg-slate-100 text-slate-500'
                        }`}>
                            {config.count}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default OrderFilters;
