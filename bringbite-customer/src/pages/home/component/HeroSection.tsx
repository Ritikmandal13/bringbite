import { useState } from 'react';
import { motion } from 'framer-motion';

interface HeroSectionProps {
    onPostcodeSubmit?: (data: { method: any; postcode: string }) => void;
}

const HeroSection = ({ onPostcodeSubmit }: HeroSectionProps) => {
    const [postcode, setPostcode] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (postcode.trim()) {
            onPostcodeSubmit?.({ method: 'delivery', postcode });
        }
    };

    // Food images for mobile collage
    const foodImages = [
        { src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', alt: 'Pizza' },
        { src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', alt: 'Burger' },
        { src: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', alt: 'Biryani' },
        { src: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400', alt: 'Dosa' },
        { src: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', alt: 'Noodles' },
        { src: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', alt: 'Pancakes' },
    ];

    return (
        <section className="bg-white px-4 pb-2">
            {/* Mobile Hero */}
            <div className="block md:hidden pb-4">
                <div className="rounded-[24px] bg-[#03081F] relative overflow-hidden shadow-xl">
                    {/* Decorative Background */}
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(#FF8A00 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}
                    />
                    <div className="absolute -top-24 -right-24 w-60 h-60 bg-[#FF8A00]/20 rounded-full blur-[60px]" />
                    <div className="absolute top-1/2 -left-12 w-40 h-40 bg-emerald-500/15 rounded-full blur-[50px]" />

                    {/* Mobile Content (Pushed down to prevent navbar overlap) */}
                    <div className="px-6 pt-[100px] pb-4 relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-white/80 text-[9px] font-black uppercase tracking-widest mb-5 border border-white/10 shadow-sm">
                                Premium Food Delivery
                            </span>
                            <h1 className="text-[36px] sm:text-[42px] font-black leading-[1.05] text-white mb-4 tracking-[-0.02em]">
                                Feast Your Senses,<br />
                                <span className="text-[#FF8A00] pr-2">Fast</span><span className="text-white">and Fresh</span>
                            </h1>
                            <p className="text-white/60 text-[13px] font-semibold mb-8 max-w-[280px] mx-auto leading-relaxed">
                                Curated restaurant meals, takeaway, and fresh groceries.
                            </p>
                        </motion.div>

                        {/* Mobile Postcode Input */}
                        <motion.form
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            onSubmit={handleSubmit}
                            className="flex items-center bg-white/10 backdrop-blur-xl border border-white/20 rounded-full p-1.5 shadow-2xl relative z-20 w-full max-w-[340px] mx-auto"
                        >
                            <input
                                type="text"
                                placeholder="Enter your postcode..."
                                className="flex-1 px-4 py-2.5 bg-transparent outline-none text-white font-bold placeholder-white/40 text-sm"
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                            />
                            <button
                                type="submit"
                                className="bg-[#FF8A00] text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:bg-[#E67700] transition-all shadow-[0_4px_14px_rgba(255,138,0,0.4)] active:scale-95"
                            >
                                Search
                            </button>
                        </motion.form>
                    </div>

                    {/* Dynamic Mobile Food Graphic */}
                    <div className="px-4 pb-6 pt-4 relative z-10 w-full overflow-hidden flex justify-center">
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="relative"
                        >
                            <img
                                src="/bringbite_hero2.png"
                                alt="Delicious gourmet noodles"
                                className="w-[280px] h-auto max-h-[250px] object-cover rounded-[28px] shadow-2xl border-2 border-white/5"
                            />

                            {/* Floating Badge */}
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="absolute -right-2 top-8 bg-white/10 backdrop-blur-md rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.3)] z-20 border border-white/10"
                            >
                                <div className="bg-emerald-500 text-white text-[10px] sm:text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full whitespace-nowrap shadow-inner flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                                    30 Min Delivery
                                </div>
                            </motion.div>

                            {/* Decorative blur blob behind image */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] bg-[#FF8A00]/20 rounded-full blur-[40px] -z-10" />
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Desktop Hero (unchanged) */}
            <div className="hidden md:block max-w-[1400px] mx-auto rounded-[12px] bg-white border-2 border-gray-200 relative overflow-hidden h-[600px]">
                {/* Background Orange Shape */}
                <div className="absolute top-10 right-0 bottom-0 w-[45%] pointer-events-none z-0">
                    <img
                        src="/orange_hero.png"
                        alt=""
                        className="absolute top-0 right-0 h-full w-auto min-w-full object-cover object-left"
                    />
                </div>

                <div className="relative w-full h-full flex z-10 px-10 lg:px-14 items-center">
                    {/* Left Side: Content (45%) */}
                    <div className="w-[45%] flex flex-col justify-center z-40">
                        <p className="text-[#1E1E1E] font-medium mb-3">Order Restaurant food, takeaway and groceries.</p>
                        <h1 className="text-[40px] lg:text-[48px] font-black leading-[1.05] text-[#03081F] mb-12 tracking-tight">
                            Feast Your Senses,<br />
                            <span className="text-[#FF8A00]">Fast and Fresh</span>
                        </h1>

                        <div className="max-w-xs">
                            <p className="text-[#1E1E1E] text-sm mb-4 font-semibold">Enter a postcode to see what we deliver</p>
                            <form onSubmit={handleSubmit} className="flex items-center bg-white border border-gray-300 rounded-full p-1.5 shadow-sm">
                                <input
                                    type="text"
                                    placeholder="e.g. EC4R 3TE"
                                    className="flex-1 px-5 py-2.5 bg-transparent outline-none text-[#1E1E1E] font-medium placeholder-gray-400 text-sm"
                                    value={postcode}
                                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                                />
                                <button
                                    type="submit"
                                    className="bg-[#FF8A00] text-white px-8 py-2.5 rounded-full font-bold text-sm hover:bg-[#E67700] transition-all active:scale-95"
                                >
                                    Search
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Visual Composition (55%) */}
                    <div className="w-[55%] relative h-full">
                        {/* Noodle Woman */}
                        <motion.div
                            initial={{ x: 60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="absolute right-[32%] bottom-0 z-10 w-[380px] shadow-2xl rounded-[28px] overflow-hidden"
                        >
                            <img src="/bringbite_hero2.png" alt="Eating noodles" className="w-full h-auto" />
                        </motion.div>

                        {/* Pizza Woman */}
                        <motion.div
                            initial={{ y: 60, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8 }}
                            className="absolute left-[-58%] bottom-0 z-30 pointer-events-none"
                        >
                            <img src="/bringbite_hero.png" alt="Woman eating pizza" className="h-[520px] w-auto object-contain" />
                        </motion.div>

                        {/* Notification Stack */}
                        <div className="absolute right-12 top-[150px] flex flex-col gap-6 z-50">
                            {/* Notification 1 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">1</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#FF8A00] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#FF8A00] animate-pulse" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[10px] text-[#FF8A00] font-black uppercase tracking-widest">just now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[15px] font-black text-[#03081F] mb-1">We've Received your order!</p>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">Awaiting acceptance</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 2 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">2</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#028643] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#028643]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-[10px] text-[#028643] font-black uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="text-[15px] font-black text-[#03081F]">Order Accepted!</p>
                                            <div className="w-4 h-4 bg-[#028643] rounded-full flex items-center justify-center">
                                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            </div>
                                        </div>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">Ready for pickup</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 3 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 1.0 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">3</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#2563eb] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] text-[#2563eb] font-black uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[15px] font-black text-[#03081F] mb-1">Your rider's nearby</p>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">In transit</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
