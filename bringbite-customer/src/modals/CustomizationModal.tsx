import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Check, ShoppingBag } from 'lucide-react';

interface CustomizationModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: any;
    onNext: (selectedOptions: any) => void;
}

const CustomizationModal = ({ isOpen, onClose, product, onNext }: CustomizationModalProps) => {
    const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>({});

    // Get customization options from the product, or use a default fallback
    const customizationOptions = product?.customizationOptions || {
        title: `Customize your ${product?.name || 'order'}`,
        maxFree: 3,
        categories: [
            {
                id: 'portion',
                name: 'Portion Size',
                type: 'single',
                options: [
                    { id: 'regular', name: 'Regular' },
                    { id: 'large', name: 'Large', price: '+₹50' },
                ]
            },
            {
                id: 'spice',
                name: 'Spice Level',
                type: 'single',
                options: [
                    { id: 'mild', name: 'Mild' },
                    { id: 'medium', name: 'Medium' },
                    { id: 'spicy', name: 'Spicy' },
                ]
            }
        ]
    };

    const { title, maxFree, categories } = customizationOptions;

    // Calculate total selected items
    const getTotalSelected = () => {
        return Object.values(selectedOptions).reduce((sum, opts) => {
            if (Array.isArray(opts)) return sum + opts.length;
            return sum + (opts ? 1 : 0);
        }, 0);
    };

    // Handle option selection
    const handleOptionSelect = (categoryId: string, optionId: string, type: 'single' | 'multiple') => {
        if (type === 'single') {
            setSelectedOptions(prev => ({
                ...prev,
                [categoryId]: optionId
            }));
        } else {
            // Multiple selection
            setSelectedOptions(prev => {
                const current = prev[categoryId] || [];
                if (current.includes(optionId)) {
                    return {
                        ...prev,
                        [categoryId]: current.filter((id: string) => id !== optionId)
                    };
                } else if (getTotalSelected() < maxFree || current.includes(optionId)) {
                    return {
                        ...prev,
                        [categoryId]: [...current, optionId]
                    };
                }
                return prev;
            });
        }
    };

    const isOptionSelected = (categoryId: string, optionId: string, type: 'single' | 'multiple') => {
        if (type === 'single') {
            return selectedOptions[categoryId] === optionId;
        }
        return (selectedOptions[categoryId] || []).includes(optionId);
    };

    const handleNext = () => {
        onNext?.(selectedOptions);
    };

    // Get category colors based on index
    const getCategoryStyle = (index: number) => {
        const styles = [
            { bg: 'bg-emerald-50', border: 'border-emerald-200', gradient: 'from-emerald-500 to-green-600' },
            { bg: 'bg-orange-50', border: 'border-orange-200', gradient: 'from-orange-500 to-amber-600' },
            { bg: 'bg-blue-50', border: 'border-blue-200', gradient: 'from-blue-500 to-cyan-600' },
            { bg: 'bg-purple-50', border: 'border-purple-200', gradient: 'from-purple-500 to-pink-600' },
        ];
        return styles[index % styles.length];
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", duration: 0.5 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    >
                        <div className="bg-white rounded-[28px] w-full max-w-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
                            {/* Header Image - Dynamic based on product */}
                            <div className="h-36 relative overflow-hidden flex-shrink-0">
                                <img
                                    src={product?.image || 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?q=80&w=800&auto=format&fit=crop'}
                                    alt={product?.name || 'Customize'}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                                {/* Close button */}
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={onClose}
                                    className="absolute top-4 right-4 w-10 h-10 bg-[#FF8A00] rounded-full flex items-center justify-center text-white shadow-lg shadow-[#FF8A00]/30"
                                >
                                    <X size={20} />
                                </motion.button>

                                {/* Title overlay */}
                                <div className="absolute bottom-4 left-6">
                                    <p className="text-[#FF8A00] text-sm font-bold mb-1">Customize Order</p>
                                    <h2 className="text-2xl font-black text-white">{product?.name}</h2>
                                </div>
                            </div>

                            <div className="p-6 overflow-y-auto flex-1">
                                {/* Breadcrumb */}
                                <div className="flex items-center gap-2 text-sm mb-5 flex-wrap">
                                    <span className="text-gray-400">Menu</span>
                                    <ChevronRight size={14} className="text-gray-300" />
                                    <span className="text-gray-400">{product?.name}</span>
                                    <ChevronRight size={14} className="text-gray-300" />
                                    <span className="text-[#FF8A00] font-bold">Customize</span>
                                </div>

                                {/* Product info and selection counter */}
                                <div className="flex items-start gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#FF8A00] flex-shrink-0">
                                        <img
                                            src={product?.image || 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?q=80&w=200&auto=format&fit=crop'}
                                            alt={product?.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-[#1E1E1E] mb-1">
                                            {title}
                                        </h3>
                                        <p className="text-[#FF8A00] font-bold mb-1">
                                            Select up to {maxFree} options
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-semibold ${getTotalSelected() >= maxFree ? 'text-emerald-600' : 'text-gray-500'}`}>
                                                {getTotalSelected()}/{maxFree} Selected
                                            </span>
                                            {getTotalSelected() < maxFree && (
                                                <span className="text-xs text-gray-400">
                                                    • {maxFree - getTotalSelected()} more available
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Categories */}
                                <div className="space-y-5 mb-6">
                                    {categories.map((category: any, categoryIndex: number) => {
                                        const style = getCategoryStyle(categoryIndex);

                                        return (
                                            <motion.div
                                                key={category.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: categoryIndex * 0.1 }}
                                            >
                                                {/* Category Header */}
                                                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${style.bg} ${style.border} border mb-3`}>
                                                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${style.gradient} flex items-center justify-center shadow-md`}>
                                                        <span className="text-white text-xs font-bold">{categoryIndex + 1}</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-[#1E1E1E]">{category.name}</span>
                                                        <span className="text-xs text-gray-500 ml-2">
                                                            {category.type === 'single' ? '(Select one)' : '(Select multiple)'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Options Grid */}
                                                <div className="grid grid-cols-2 gap-2 px-1">
                                                    {category.options.map((option: any) => {
                                                        const isSelected = isOptionSelected(category.id, option.id, category.type);
                                                        const isDisabled = !isSelected && getTotalSelected() >= maxFree && category.type === 'multiple';

                                                        return (
                                                            <motion.button
                                                                key={option.id}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() => handleOptionSelect(category.id, option.id, category.type)}
                                                                disabled={isDisabled}
                                                                className={`flex items-center justify-between p-3 rounded-xl transition-all text-left ${isDisabled
                                                                    ? 'opacity-40 cursor-not-allowed bg-gray-50'
                                                                    : isSelected
                                                                        ? 'bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-400 shadow-sm'
                                                                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                                                                    }`}
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    {/* Radio or Checkbox visual */}
                                                                    {category.type === 'single' ? (
                                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected
                                                                            ? 'border-emerald-500 bg-emerald-500'
                                                                            : 'border-gray-300 bg-white'
                                                                            }`}>
                                                                            {isSelected && (
                                                                                <motion.div
                                                                                    initial={{ scale: 0 }}
                                                                                    animate={{ scale: 1 }}
                                                                                    className="w-2 h-2 rounded-full bg-white"
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${isSelected
                                                                            ? 'bg-emerald-500 border-emerald-500'
                                                                            : 'border-gray-300 bg-white'
                                                                            }`}>
                                                                            {isSelected && (
                                                                                <motion.div
                                                                                    initial={{ scale: 0 }}
                                                                                    animate={{ scale: 1 }}
                                                                                >
                                                                                    <Check size={12} className="text-white" />
                                                                                </motion.div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    <span className={`text-sm font-medium ${isSelected ? 'text-emerald-700' : 'text-[#1E1E1E]'}`}>
                                                                        {option.name}
                                                                    </span>
                                                                </div>
                                                                {option.price && (
                                                                    <span className="text-xs font-bold text-[#FF8A00]">{option.price}</span>
                                                                )}
                                                            </motion.button>
                                                        );
                                                    })}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Footer - Fixed at bottom */}
                            <div className="p-6 border-t border-gray-100 flex-shrink-0 bg-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-sm text-gray-500">Subtotal</span>
                                            <span className="text-2xl font-black text-[#FF8A00]">₹{product?.price || '299'}</span>
                                        </div>
                                        <p className="text-xs text-gray-400">Extras will be added to final price</p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={onClose}
                                            className="text-gray-500 hover:text-[#1E1E1E] font-medium transition-colors text-sm"
                                        >
                                            Take me back
                                        </button>
                                        <motion.button
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={handleNext}
                                            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-2"
                                        >
                                            <ShoppingBag size={16} />
                                            Next Step
                                        </motion.button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CustomizationModal;
