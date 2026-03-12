
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { useCart } from "../../../hooks/useCart";
import { useAppSelector } from "../../../store/hooks";

const FloatingCart = () => {
    const { cartCount, cartTotal, setIsCartOpen } = useCart();
    const { user } = useAppSelector(state => state.user);

    return (
        <AnimatePresence>
            {user && cartCount > 0 && (
                <div className="fixed bottom-6 md:bottom-10 left-0 right-0 flex justify-center z-[90] pointer-events-none px-4">
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="bg-[#03081F] text-white pl-4 pr-3 py-3 rounded-[20px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] flex items-center gap-8 border border-white/10 backdrop-blur-xl pointer-events-auto max-w-max"
                    >
                        {/* Stats Section */}
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-[#FF8A00] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,138,0,0.2)] shrink-0">
                                <ShoppingBag size={20} className="text-white" />
                            </div>

                            <div className="flex flex-col">
                                <span className="text-[9px] font-semibold text-[#FF8A00] uppercase tracking-widest mb-0.5">
                                    {cartCount} {cartCount > 1 ? 'Items' : 'Item'} Added
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xl font-bold tracking-tight leading-none text-white">₹{cartTotal}</span>
                                    <span className="text-[8px] font-medium text-white/30 uppercase tracking-widest">plus taxes</span>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="bg-white hover:bg-slate-50 text-[#03081F] px-6 py-3 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all flex items-center gap-2 group shadow-sm active:scale-95 whitespace-nowrap"
                        >
                            View Basket
                            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default FloatingCart;
