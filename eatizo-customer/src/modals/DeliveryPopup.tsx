import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bike, Store, MapPin, Check, AlertCircle } from 'lucide-react';

interface DeliveryPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (details: { method: string; postcode: string | null }) => void;
    minimumOrder?: number;
    currency?: string;
}

const DeliveryPopup = ({
    isOpen,
    onClose,
    onComplete,
    minimumOrder = 10,
    currency = '₹'
}: DeliveryPopupProps) => {
    const [step, setStep] = useState(1); // 1: postcode, 2: success/order method
    const [postcode, setPostcode] = useState('');
    const [status, setStatus] = useState('initial'); // initial, loading, error, success
    const [errorMessage, setErrorMessage] = useState('');

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setPostcode('');
            setStatus('initial');
            setErrorMessage('');
        }
    }, [isOpen]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const handleFind = async () => {
        if (!postcode.trim()) return;

        setStatus('loading');

        // Simulate API call for postcode validation
        setTimeout(() => {
            // Mock validation - valid Indian PIN codes (6 digits)
            const isValidFormat = /^[1-9][0-9]{5}$/.test(postcode.replace(/\s/g, ''));
            const serviceablePincodes = ['122001', '122002', '122003', '110001', '110002', '201301'];
            const isServiceable = serviceablePincodes.includes(postcode.replace(/\s/g, ''));

            if (!isValidFormat) {
                setStatus('error');
                setErrorMessage('Please enter a valid 6-digit PIN code.');
            } else if (!isServiceable) {
                setStatus('error');
                setErrorMessage("Sorry, we don't deliver to your area yet.");
            } else {
                setStatus('success');
                setTimeout(() => {
                    setStep(2);
                }, 800);
            }
        }, 1000);
    };

    const handleChange = () => {
        setStep(1);
        setStatus('initial');
        setPostcode('');
        setErrorMessage('');
    };

    const handleDelivery = () => {
        onComplete?.({ method: 'delivery', postcode });
        onClose();
    };

    const handleCollection = () => {
        onComplete?.({ method: 'collection', postcode: null });
        onClose();
    };

    const handleCollectFromStep1 = () => {
        setStep(2);
        setStatus('collection');
    };

    // Images for different states
    const images = {
        initial: '/images/delivery_postcode.png',
        loading: '/images/delivery_postcode.png',
        error: '/images/delivery_postcode.png',
        success: '/images/delivery_postcode.png',
        orderNow: '/images/delivery_postcode.png'
    };

    const getCurrentImage = () => {
        if (step === 2) return images.orderNow;
        return (images as any)[status] || images.initial;
    };

    if (!isOpen) return null;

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
                        className="fixed inset-0 bg-[#03081F]/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            transition={{ type: 'spring', duration: 0.4 }}
                            className="relative bg-white rounded-[24px] shadow-2xl w-full max-w-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 z-20 w-10 h-10 bg-[#FF8A00] rounded-full flex items-center justify-center text-white hover:bg-[#E67700] transition-all shadow-lg hover:scale-105"
                            >
                                <X size={20} strokeWidth={2.5} />
                            </button>

                            <div className="flex flex-col md:flex-row">
                                {/* Left Side - Image */}
                                <div className="hidden md:block md:w-2/5 relative">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={`${step}-${status}`}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="absolute inset-0"
                                        >
                                            <img
                                                src={getCurrentImage()}
                                                alt="Delivery"
                                                className="w-full h-full object-cover"
                                            />
                                            {/* Gradient overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                        </motion.div>
                                    </AnimatePresence>
                                </div>

                                {/* Right Side - Content */}
                                <div className="md:w-3/5 p-8 md:p-10 min-h-[420px] flex flex-col">
                                    <AnimatePresence mode="wait">
                                        {step === 1 ? (
                                            <motion.div
                                                key="step1"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="flex-1 flex flex-col"
                                            >
                                                {status === 'success' ? (
                                                    /* Success State */
                                                    <div className="flex-1 flex flex-col">
                                                        <div className="flex-1">
                                                            <h2 className="text-2xl md:text-3xl font-bold mb-1">
                                                                <span className="text-green-500">You're All Set!</span>
                                                            </h2>
                                                            <p className="text-2xl md:text-3xl font-bold text-[#1E1E1E] mb-3">
                                                                <span className="text-[#FF8A00]">PIN Code</span> Verified
                                                            </p>
                                                            <p className="text-gray-500 text-sm mb-6">
                                                                Great news! We deliver to your area.
                                                            </p>

                                                            {/* Postcode display */}
                                                            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4 mb-4">
                                                                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                                                                    <Check className="text-green-600" size={20} />
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-gray-500">Delivery PIN Code</p>
                                                                    <p className="text-lg font-bold text-[#1E1E1E]">{postcode}</p>
                                                                </div>
                                                                <button
                                                                    onClick={handleChange}
                                                                    className="ml-auto text-[#FF8A00] text-sm font-semibold hover:underline"
                                                                >
                                                                    Change
                                                                </button>
                                                            </div>

                                                            <p className="text-green-600 text-sm font-medium flex items-center gap-2">
                                                                <Check size={16} />
                                                                We deliver to your area.
                                                            </p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    /* Initial/Error State */
                                                    <div className="flex-1 flex flex-col">
                                                        <div className="flex-1">
                                                            <h2 className="text-2xl md:text-3xl font-bold text-[#1E1E1E] mb-1">
                                                                Please Enter Your
                                                            </h2>
                                                            <p className="text-2xl md:text-3xl font-bold text-[#FF8A00] mb-3">
                                                                PIN Code
                                                            </p>
                                                            <p className="text-gray-500 text-sm mb-6">
                                                                To start placing delivery order, please enter your area PIN code
                                                            </p>

                                                            {/* Input with button */}
                                                            <div className="relative mb-3">
                                                                <div className="flex items-center gap-2 bg-gray-50 rounded-xl border-2 border-gray-100 focus-within:border-[#FF8A00] transition-colors overflow-hidden">
                                                                    <div className="pl-4">
                                                                        <MapPin size={20} className="text-gray-400" />
                                                                    </div>
                                                                    <input
                                                                        type="text"
                                                                        placeholder="e.g. 122001"
                                                                        value={postcode}
                                                                        onChange={(e) => {
                                                                            setPostcode(e.target.value);
                                                                            if (status === 'error') {
                                                                                setStatus('initial');
                                                                                setErrorMessage('');
                                                                            }
                                                                        }}
                                                                        onKeyPress={(e) => e.key === 'Enter' && handleFind()}
                                                                        className="flex-1 py-4 px-2 bg-transparent text-[#1E1E1E] font-medium text-lg focus:outline-none"
                                                                        maxLength={6}
                                                                    />
                                                                    <button
                                                                        onClick={handleFind}
                                                                        disabled={status === 'loading' || !postcode.trim()}
                                                                        className={`px-6 py-4 font-semibold text-white transition-all ${status === 'loading' || !postcode.trim()
                                                                            ? 'bg-gray-300 cursor-not-allowed'
                                                                            : 'bg-[#FF8A00] hover:bg-[#E67700]'
                                                                            }`}
                                                                    >
                                                                        {status === 'loading' ? (
                                                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                                        ) : (
                                                                            'Find'
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            {/* Error message */}
                                                            {status === 'error' && (
                                                                <motion.div
                                                                    initial={{ opacity: 0, y: -10 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    className="flex items-center gap-2 text-red-500 text-sm mb-4"
                                                                >
                                                                    <AlertCircle size={16} />
                                                                    {errorMessage}
                                                                </motion.div>
                                                            )}
                                                        </div>

                                                        {/* Divider */}
                                                        <div className="relative my-6">
                                                            <div className="absolute inset-0 flex items-center">
                                                                <div className="w-full border-t border-gray-200" />
                                                            </div>
                                                            <div className="relative flex justify-center">
                                                                <span className="bg-white px-4 text-sm text-gray-400 font-medium">or</span>
                                                            </div>
                                                        </div>

                                                        {/* Collection link */}
                                                        <button
                                                            onClick={handleCollectFromStep1}
                                                            className="text-[#FF8A00] font-semibold text-sm hover:underline transition-all"
                                                        >
                                                            I want to come and collect
                                                        </button>
                                                    </div>
                                                )}
                                            </motion.div>
                                        ) : (
                                            /* Step 2: Order Method Selection */
                                            <motion.div
                                                key="step2"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="flex-1 flex flex-col text-center"
                                            >
                                                <div className="flex-1 flex flex-col justify-center">
                                                    <h2 className="text-3xl md:text-4xl font-bold text-[#1E1E1E] mb-2">
                                                        Order Now
                                                    </h2>
                                                    <p className="text-gray-500 mb-8">
                                                        Minimum Delivery: {currency}{minimumOrder}
                                                    </p>

                                                    <div className="space-y-4">
                                                        {/* Delivery Option */}
                                                        <button
                                                            onClick={handleDelivery}
                                                            className="w-full flex items-center gap-4 bg-[#03081F] text-white p-4 rounded-xl font-semibold hover:bg-[#1a2540] transition-all group"
                                                        >
                                                            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-colors">
                                                                <Bike size={24} />
                                                            </div>
                                                            <span className="text-lg">Deliver my order</span>
                                                        </button>

                                                        {/* Collection Option */}
                                                        <button
                                                            onClick={handleCollection}
                                                            className="w-full flex items-center gap-4 bg-[#FF8A00] text-white p-4 rounded-xl font-semibold hover:bg-[#E67700] transition-all group"
                                                        >
                                                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-colors">
                                                                <Store size={24} />
                                                            </div>
                                                            <span className="text-lg">I will come & Collect</span>
                                                        </button>
                                                    </div>

                                                    {/* Divider */}
                                                    <div className="relative my-6">
                                                        <div className="absolute inset-0 flex items-center">
                                                            <div className="w-full border-t border-gray-200" />
                                                        </div>
                                                        <div className="relative flex justify-center">
                                                            <span className="bg-white px-4 text-sm text-gray-400 font-medium">or</span>
                                                        </div>
                                                    </div>

                                                    {/* Cancel link */}
                                                    <button
                                                        onClick={onClose}
                                                        className="text-gray-500 font-medium text-sm hover:text-[#1E1E1E] transition-colors"
                                                    >
                                                        Cancel & Go back
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default DeliveryPopup;
