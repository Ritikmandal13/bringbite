import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, X } from 'lucide-react';
import { useUser } from '../hooks/useUser';
import { useNavigate } from 'react-router-dom';

const AuthRequiredModal: React.FC = () => {
    const { showAuthModal, closeAuthModal } = useUser();
    const navigate = useNavigate();

    if (!showAuthModal) return null;

    const handleLoginClick = () => {
        closeAuthModal();
        navigate('/auth');
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={closeAuthModal} // Close on backdrop click
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
                    className="relative w-full max-w-md p-6 overflow-hidden bg-white shadow-2xl rounded-2xl"
                >
                    {/* Close Button */}
                    <button
                        onClick={closeAuthModal}
                        className="absolute right-4 top-4 p-2 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X size={20} />
                    </button>

                    {/* Content */}
                    <div className="flex flex-col items-center text-center">
                        <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-primary/10 text-primary">
                            <LogIn size={32} />
                        </div>
                        
                        <h2 className="mb-2 text-2xl font-bold font-display text-dark">
                            Sign in Required
                        </h2>
                        <p className="mb-6 text-gray-600">
                            Please sign in or create an account to start adding items to your cart and placing orders.
                        </p>

                        <div className="flex flex-col w-full gap-3 sm:flex-row">
                            <button
                                onClick={closeAuthModal}
                                className="flex-1 px-4 py-2.5 text-form font-medium transition-colors border-2 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleLoginClick}
                                className="flex-1 px-4 py-2.5 text-form font-medium text-white transition-colors border-2 rounded-xl bg-primary border-primary hover:bg-primary-dark hover:border-primary-dark"
                            >
                                Sign In
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default AuthRequiredModal;
