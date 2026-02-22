import { motion } from 'framer-motion';
import { Tag, Utensils, Coffee, Cake, Pizza, Salad, HeadphonesIcon, MessageCircle, LucideIcon } from 'lucide-react';

interface CategoryTabsProps {
    categories?: string[];
    activeCategory: string;
    onCategoryChange: (category: string) => void;
}

const CategoryTabs = ({ categories, activeCategory, onCategoryChange }: CategoryTabsProps) => {
    const defaultCategories = ["Offers", "Main Course", "Snacks", "Beverages"];
    const displayCategories = categories || defaultCategories;

    // Category icons mapping
    const getCategoryIcon = (category: string): LucideIcon => {
        const iconMap: Record<string, LucideIcon> = {
            "Offers": Tag,
            "Main Course": Utensils,
            "Snacks": Pizza,
            "Beverages": Coffee,
            "Desserts": Cake,
            "Salads": Salad
        };
        return iconMap[category] || Utensils;
    };

    // Mock item counts
    const getItemCount = (category: string): number => {
        const countMap: Record<string, number> = {
            "Offers": 3,
            "Main Course": 12,
            "Snacks": 8,
            "Beverages": 6,
            "Desserts": 4,
            "Salads": 5
        };
        return countMap[category] || 5;
    };

    return (
        <nav className="flex flex-col pb-4">
            {/* Section header */}
            <div className="flex items-center justify-between mb-6 px-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Menu</p>
                <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent ml-4" />
            </div>

            {/* Category buttons */}
            <div className="space-y-1.5">
                {displayCategories.map((category, index) => {
                    const isActive = activeCategory === category;
                    const IconComponent = getCategoryIcon(category);
                    const itemCount = getItemCount(category);

                    return (
                        <motion.button
                            key={category}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => onCategoryChange?.(category)}
                            className={`w-full px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all text-left flex items-center gap-3 group relative overflow-hidden ${isActive
                                ? 'text-white shadow-lg shadow-[#03081F]/20'
                                : 'text-slate-600 hover:bg-slate-50'
                                }`}
                            style={isActive ? {
                                background: 'linear-gradient(135deg, #03081F 0%, #1a2742 100%)'
                            } : {}}
                        >
                            {/* Icon container */}
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isActive
                                ? 'bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] shadow-md shadow-[#FF8A00]/30'
                                : 'bg-slate-100 group-hover:bg-slate-200'
                                }`}>
                                <IconComponent
                                    size={16}
                                    className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'}
                                />
                            </div>

                            {/* Category name */}
                            <span className="flex-1">{category}</span>

                            {/* Item count badge */}
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full transition-all ${isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                                }`}>
                                {itemCount}
                            </span>

                            {/* Active indicator dot */}
                            {isActive && (
                                <motion.div
                                    layoutId="activeCategoryDot"
                                    className="absolute right-3 w-1.5 h-1.5 rounded-full bg-[#FF8A00] shadow-[0_0_8px_rgba(255,138,0,0.6)]"
                                />
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Divider */}
            <div className="my-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

            {/* Quick filters */}
            <div className="px-2 mb-6">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Quick Filters</p>
                <div className="flex flex-wrap gap-2">
                    {['Veg Only', 'Bestseller', 'Spicy'].map((filter) => (
                        <button
                            key={filter}
                            className="px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-50 text-slate-600 hover:bg-[#FF8A00]/10 hover:text-[#FF8A00] border border-slate-100 hover:border-[#FF8A00]/30 transition-all"
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Help section - Premium styling */}
            <div className="mt-auto p-5 rounded-3xl border border-slate-100 relative overflow-hidden" style={{
                background: 'linear-gradient(135deg, #FAFAFA 0%, #F5F5F5 100%)'
            }}>
                {/* Decorative gradient */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#FF8A00]/10 to-transparent rounded-bl-[40px]" />

                <div className="relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] flex items-center justify-center mb-3 shadow-lg shadow-[#FF8A00]/20">
                        <HeadphonesIcon size={18} className="text-white" />
                    </div>
                    <p className="text-sm font-bold text-slate-900 mb-1">Need help?</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                        Chat with our support if you have issues with your order.
                    </p>
                    <button className="flex items-center gap-2 text-[11px] font-bold text-[#FF8A00] uppercase tracking-widest hover:gap-3 transition-all group">
                        <MessageCircle size={14} />
                        <span className="group-hover:underline">Start Chat</span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default CategoryTabs;
