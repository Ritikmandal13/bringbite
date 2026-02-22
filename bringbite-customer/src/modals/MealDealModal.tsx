import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, X, ChevronRight, ShoppingBag } from 'lucide-react';

interface MealDealModalProps {
    isOpen: boolean;
    onClose: () => void;
    deal: any;
    onNext: (selectedItems: any) => void;
}

const MealDealModal = ({ isOpen, onClose, deal, onNext }: MealDealModalProps) => {
    const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});

    // Mock meal deal items with pizza images
    const items = deal?.items || [
        { id: 1, name: 'Margherita', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=200&auto=format&fit=crop', price: 8.99 },
        { id: 2, name: 'Polo', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=200&auto=format&fit=crop', price: 9.99 },
        { id: 3, name: 'Meat Fiesta', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=200&auto=format&fit=crop', price: 11.99 },
        { id: 4, name: 'Hawaiian', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=200&auto=format&fit=crop', price: 10.99 },
        { id: 5, name: 'Toscana', image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?q=80&w=200&auto=format&fit=crop', price: 10.49 },
        { id: 6, name: 'Toscana', image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?q=80&w=200&auto=format&fit=crop', price: 10.49 },
    ];

    const incrementItem = (itemId: string | number) => {
        setSelectedItems({
            ...selectedItems,
            [itemId]: (selectedItems[itemId] || 0) + 1
        });
    };

    const decrementItem = (itemId: string | number) => {
        if (selectedItems[itemId] > 0) {
            setSelectedItems({
                ...selectedItems,
                [itemId]: selectedItems[itemId] - 1
            });
        }
    };

    const getTotal = () => {
        return Object.entries(selectedItems).reduce((total, [itemId, quantity]) => {
            const item = items.find((i: any) => i.id === parseInt(itemId));
            return total + (item?.price || 0) * quantity;
        }, 0).toFixed(2);
    };

    const getTotalItems = () => {
        return Object.values(selectedItems).reduce((sum, qty) => sum + qty, 0);
    };

    const handleNext = () => {
        onNext?.(selectedItems);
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
                        <div className="bg-white rounded-[28px] w-full max-w-xl overflow-hidden shadow-2xl">
                            {/* Header Image - Dynamic */}
                            <div className="h-36 relative overflow-hidden">
                                <img
                                    src={deal?.image || 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?q=80&w=800&auto=format&fit=crop'}
                                    alt={deal?.name || 'Meal Deal'}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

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
                                    <h2 className="text-2xl font-black text-white">Orders</h2>
                                </div>
                            </div>

                            <div className="p-6">
                                {/* Breadcrumb */}
                                <div className="flex items-center gap-2 text-sm mb-5">
                                    <span className="text-[#FF8A00] font-semibold">Special Offers</span>
                                    <ChevronRight size={14} className="text-gray-400" />
                                    <span className="text-[#1E1E1E] font-bold">Meal Deal 1</span>
                                </div>

                                {/* Title */}
                                <h3 className="text-xl font-bold text-[#1E1E1E] mb-6">
                                    Please select your first Pizza
                                </h3>

                                {/* Items List */}
                                <div className="space-y-2.5 mb-6 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                                    {items.map((item: any, index: number) => {
                                        const quantity = selectedItems[item.id] || 0;
                                        const isSelected = quantity > 0;

                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className={`flex items-center justify-between p-3 rounded-2xl transition-all duration-300 ${isSelected
                                                    ? 'bg-gradient-to-r from-[#03081F] to-[#1a2742] shadow-lg'
                                                    : 'bg-gray-50 hover:bg-gray-100'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-12 h-12 rounded-xl overflow-hidden border-2 ${isSelected ? 'border-[#FF8A00]' : 'border-gray-200'}`}>
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <span className={`font-bold ${isSelected ? 'text-[#FF8A00]' : 'text-[#1E1E1E]'}`}>
                                                        {item.name}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <motion.button
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => decrementItem(item.id)}
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isSelected
                                                            ? 'bg-white/20 text-white hover:bg-white/30'
                                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        <Minus size={14} />
                                                    </motion.button>

                                                    <span className={`min-w-[28px] text-center font-bold text-sm ${isSelected ? 'text-white' : 'text-[#1E1E1E]'}`}>
                                                        {quantity}
                                                    </span>

                                                    <motion.button
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => incrementItem(item.id)}
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isSelected
                                                            ? 'bg-[#FF8A00] text-white hover:bg-[#FF7A00]'
                                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        <Plus size={14} />
                                                    </motion.button>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Footer */}
                                <div className="pt-5 border-t border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm text-gray-500">Subtotal</span>
                                                <span className="text-2xl font-black text-[#FF8A00]">₹{getTotal()}</span>
                                            </div>
                                            <p className="text-xs text-gray-400">Delivery & Tax will be calculated in the next step</p>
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
                                                disabled={getTotalItems() === 0}
                                                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:from-emerald-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                            >
                                                <ShoppingBag size={16} />
                                                Next Step
                                            </motion.button>
                                        </div>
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

export default MealDealModal;
