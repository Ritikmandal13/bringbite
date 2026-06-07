import { Search } from 'lucide-react';

interface MenuFiltersProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    selectedCategory: string;
    onCategoryChange: (category: string) => void;
    categories: string[];
}

const MenuFilters = ({
    searchQuery,
    onSearchChange,
    selectedCategory,
    onCategoryChange,
    categories
}: MenuFiltersProps) => {
    return (
        <div className="flex flex-col gap-6">
            {/* Search */}
            <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                <input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary font-semibold text-xs uppercase tracking-widest placeholder:text-slate-300 shadow-sm"
                />
            </div>

            {/* Category Filter */}
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 mask-fade-right">
                {['all', ...categories].map((category) => (
                    <button
                        key={category}
                        onClick={() => onCategoryChange(category)}
                        className={`px-8 py-3.5 rounded-2xl text-[9px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap transition-all border ${
                            selectedCategory === category
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/20'
                                : 'bg-white text-slate-500 border-slate-100 hover:text-slate-900 hover:border-slate-300'
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default MenuFilters;
