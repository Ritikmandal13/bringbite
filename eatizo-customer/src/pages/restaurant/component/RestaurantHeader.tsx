import { motion } from 'framer-motion';
import { Star, Clock, Bike, ReceiptText, MapPin, Leaf } from 'lucide-react';

interface RestaurantHeaderProps {
    restaurant: any;
    onSearch?: (query: string) => void;
}

const RestaurantHeader = ({ restaurant }: RestaurantHeaderProps) => {
    return (
        <section className="relative">
            {/* Banner Container */}
            <div className="max-w-[1400px] mx-auto px-4 mt-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="relative h-[480px] rounded-[40px] overflow-hidden"
                    style={{
                        background: 'linear-gradient(135deg, #03081F 0%, #0A1628 50%, #03081F 100%)'
                    }}
                >
                    {/* Background Pattern/Images - Dynamic with gradient overlay */}
                    <div className="absolute inset-0">
                        <img
                            src={restaurant?.bannerImage || 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=1200&auto=format&fit=crop'}
                            alt="Background"
                            className="w-full h-full object-cover opacity-30"
                        />
                        {/* Premium gradient overlays */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#03081F] via-[#03081F]/80 to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#03081F] via-transparent to-transparent" />
                        {/* Subtle pattern overlay */}
                        <div className="absolute inset-0 opacity-5" style={{
                            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                            backgroundSize: '40px 40px'
                        }} />
                    </div>

                    {/* Content Overlay */}
                    <div className="absolute inset-0 flex items-center px-16">
                        <div className="flex-1 text-white z-10">
                            {/* Top badges */}
                            <div className="flex items-center gap-3 mb-4">
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FF8A00]/20 to-[#FF8A00]/10 border border-[#FF8A00]/30"
                                >
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                    <span className="text-sm font-semibold text-[#FF8A00]">Open Now</span>
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10"
                                >
                                    <Leaf size={14} className="text-green-400" />
                                    <span className="text-sm font-medium text-white/80">Pure Veg Options</span>
                                </motion.div>
                            </div>

                            {/* Restaurant Name with gradient */}
                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-6xl font-black mb-4 leading-tight"
                                style={{
                                    background: 'linear-gradient(135deg, #FFFFFF 0%, #E0E0E0 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text'
                                }}
                            >
                                {restaurant?.name}
                            </motion.h1>

                            {/* Cuisine type */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="text-white/60 text-lg mb-6 flex items-center gap-2"
                            >
                                <MapPin size={16} className="text-[#FF8A00]" />
                                North Indian • Chinese • Sweets & Desserts
                            </motion.p>

                            {/* Info badges with glassmorphism */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="flex flex-wrap gap-4 mb-8"
                            >
                                <div className="group bg-white/5 backdrop-blur-xl rounded-2xl px-6 py-4 flex items-center gap-4 border border-white/10 hover:border-[#FF8A00]/30 hover:bg-white/10 transition-all duration-300">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF8A00]/20">
                                        <ReceiptText size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white/50 text-xs font-medium uppercase tracking-wider">Min Order</p>
                                        <p className="font-bold text-white text-lg">{restaurant?.minOrder}</p>
                                    </div>
                                </div>
                                <div className="group bg-white/5 backdrop-blur-xl rounded-2xl px-6 py-4 flex items-center gap-4 border border-white/10 hover:border-[#FF8A00]/30 hover:bg-white/10 transition-all duration-300">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF8A00]/20">
                                        <Bike size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white/50 text-xs font-medium uppercase tracking-wider">Delivery</p>
                                        <p className="font-bold text-white text-lg">{restaurant?.deliveryTime} mins</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Side Image & Rating */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3, duration: 0.5 }}
                            className="relative flex items-center gap-8"
                        >
                            {/* Featured Meal with premium styling */}
                            <motion.div
                                whileHover={{ rotate: 0, scale: 1.02 }}
                                className="w-[420px] h-[300px] bg-gradient-to-br from-white to-gray-50 rounded-[32px] p-3 shadow-2xl shadow-black/30 relative overflow-hidden transform rotate-2"
                            >
                                {/* Decorative corner */}
                                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#FF8A00]/20 to-transparent rounded-bl-[60px]" />

                                <img
                                    src={restaurant?.featuredMeal}
                                    alt="Featured Meal"
                                    className="w-full h-full object-cover rounded-[24px]"
                                />

                                {/* Restaurant logo badge */}
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="absolute bottom-4 right-4 bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] p-2 rounded-2xl shadow-xl shadow-[#FF8A00]/40 border-4 border-white"
                                >
                                    <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl overflow-hidden p-1.5">
                                        <img src={restaurant?.logo} alt="Logo" className="w-full h-full object-contain" />
                                    </div>
                                </motion.div>

                                {/* Bestseller tag */}
                                <div className="absolute top-6 left-6 bg-gradient-to-r from-[#03081F] to-[#1a2742] text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg flex items-center gap-2">
                                    <Star size={12} className="fill-[#FF8A00] text-[#FF8A00]" />
                                    Bestseller
                                </div>
                            </motion.div>

                            {/* Rating Box - Premium design */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                whileHover={{ scale: 1.05 }}
                                className="absolute -bottom-6 -left-6 bg-white rounded-[20px] p-6 shadow-2xl shadow-black/20 text-center min-w-[160px] border border-gray-100"
                            >
                                {/* Gradient accent line */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-[#FF8A00] to-[#FF6B00] rounded-full -translate-y-1/2" />

                                <span className="block text-5xl font-black bg-gradient-to-br from-[#1E1E1E] to-[#4A4A4A] bg-clip-text text-transparent leading-tight">
                                    {restaurant?.rating}
                                </span>
                                <div className="flex justify-center gap-1 my-2">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <Star
                                            key={i}
                                            size={14}
                                            className={i <= Math.floor(restaurant?.rating || 3)
                                                ? "fill-[#FF8A00] text-[#FF8A00]"
                                                : "text-gray-200 fill-gray-200"
                                            }
                                        />
                                    ))}
                                </div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em]">
                                    {restaurant?.reviews} reviews
                                </p>
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Bottom Left Status - Premium styling */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 }}
                        className="absolute bottom-8 left-16 flex items-center gap-4"
                    >
                        <div className="bg-gradient-to-r from-[#FF8A00] to-[#FF6B00] text-white px-6 py-3 rounded-full flex items-center gap-3 font-bold shadow-lg shadow-[#FF8A00]/30">
                            <Clock size={18} />
                            <span>Open until 11:00 PM</span>
                        </div>
                        <div className="bg-white/10 backdrop-blur-lg text-white px-6 py-3 rounded-full flex items-center gap-3 font-medium border border-white/20">
                            <span className="text-white/60">Closes in</span>
                            <span className="font-bold text-[#FF8A00]">4h 30m</span>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

export default RestaurantHeader;
