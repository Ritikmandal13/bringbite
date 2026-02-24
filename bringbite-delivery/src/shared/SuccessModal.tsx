import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import Button from './Button';

interface SuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    amount?: number;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose, title, message, amount }) => {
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
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-[101] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl pointer-events-auto relative border border-slate-100"
                        >
                            {/* Decoration */}
                            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-emerald-500/10 to-transparent" />

                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
                            >
                                <X size={20} />
                            </button>

                            <div className="p-8 pt-12 text-center">
                                <div className="w-20 h-20 bg-emerald-100 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner relative">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", damping: 12, delay: 0.2 }}
                                    >
                                        <CheckCircle2 size={40} className="text-emerald-600" />
                                    </motion.div>

                                    {/* Pulse Effect */}
                                    <motion.div
                                        className="absolute inset-0 rounded-[2rem] bg-emerald-500/20"
                                        animate={{ scale: [1, 1.4], opacity: [0.5, 0] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                    />
                                </div>

                                <h3 className="text-2xl font-semibold text-slate-900 mb-2 uppercase tracking-tight">{title}</h3>

                                <div className="space-y-1 mb-8">
                                    <p className="text-slate-500 font-medium text-sm leading-relaxed">
                                        {message}
                                    </p>
                                    {amount !== undefined && (
                                        <p className="text-3xl font-black text-emerald-600 tracking-tighter">
                                            ₹{amount}
                                        </p>
                                    )}
                                </div>

                                <Button
                                    variant="primary"
                                    fullWidth
                                    onClick={onClose}
                                    className="py-4 rounded-2xl font-black uppercase tracking-[0.2em] bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-200"
                                >
                                    Awesome!
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SuccessModal;
