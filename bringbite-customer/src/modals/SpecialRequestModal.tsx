import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, MessageSquare, Plus, Sparkles } from 'lucide-react';

interface SpecialRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: any;
    onAdd: (instructions: string) => void;
}

const SpecialRequestModal = ({ isOpen, onClose, product, onAdd }: SpecialRequestModalProps) => {
    const [instructions, setInstructions] = useState('');
    const maxChars = 500;

    // Quick suggestions for special requests
    const suggestions = [
        'No onions please',
        'Extra spicy',
        'Less oil',
        'No garlic',
        'Well done',
        'Cut in small pieces'
    ];

    const handleAdd = () => {
        onAdd?.(instructions);
        onClose();
    };

    const addSuggestion = (suggestion: string) => {
        if (instructions.length + suggestion.length + 2 <= maxChars) {
            setInstructions(prev => prev ? `${prev}, ${suggestion}` : suggestion);
        }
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
                            {/* Header Image - Dynamic based on product */}
                            <div className="h-36 relative overflow-hidden">
                                <img
                                    src={product?.image || 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?q=80&w=800&auto=format&fit=crop'}
                                    alt={product?.name || 'Order'}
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
                                <div className="flex items-center gap-2 text-sm mb-5 flex-wrap">
                                    <span className="text-gray-400">Special Offers</span>
                                    <ChevronRight size={14} className="text-gray-300" />
                                    <span className="text-gray-400">Meal Deal 1</span>
                                    <ChevronRight size={14} className="text-gray-300" />
                                    <span className="text-gray-400">Customise Pizza 1</span>
                                    <ChevronRight size={14} className="text-gray-300" />
                                    <span className="text-[#FF8A00] font-bold">Instructions</span>
                                </div>

                                {/* Product info */}
                                <div className="flex items-start gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#FF8A00] flex-shrink-0">
                                        <img
                                            src={product?.image || 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=200&auto=format&fit=crop'}
                                            alt={product?.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-[#1E1E1E] mb-1">
                                            Customise your {product?.name || 'chicken Pizza'}
                                        </h3>
                                        <div className="flex items-center gap-2 text-[#FF8A00]">
                                            <MessageSquare size={16} />
                                            <span className="font-bold">Add your special request</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick suggestions */}
                                <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Sparkles size={14} className="text-[#FF8A00]" />
                                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quick Add</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {suggestions.map((suggestion) => (
                                            <motion.button
                                                key={suggestion}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => addSuggestion(suggestion)}
                                                className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 hover:bg-[#FF8A00]/10 hover:text-[#FF8A00] border border-gray-200 hover:border-[#FF8A00]/30 transition-all flex items-center gap-1"
                                            >
                                                <Plus size={12} />
                                                {suggestion}
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>

                                {/* Textarea */}
                                <div className="relative mb-6">
                                    <textarea
                                        value={instructions}
                                        onChange={(e) => setInstructions(e.target.value.slice(0, maxChars))}
                                        placeholder="Write your special instructions here..."
                                        className="w-full h-40 p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl resize-none focus:border-[#FF8A00] focus:bg-white focus:outline-none transition-all text-[#1E1E1E] placeholder:text-gray-400"
                                    />
                                    <div className="absolute bottom-4 right-4 text-xs text-gray-400">
                                        {instructions.length}/{maxChars}
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="pt-5 border-t border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm text-gray-500">Subtotal</span>
                                                <span className="text-2xl font-black text-[#FF8A00]">₹{product?.price || '127.90'}</span>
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
                                                onClick={handleAdd}
                                                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-2"
                                            >
                                                <Plus size={16} />
                                                Add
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

export default SpecialRequestModal;
