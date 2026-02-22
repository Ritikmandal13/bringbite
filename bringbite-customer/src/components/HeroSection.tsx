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
            <div className="md:hidden">
                <div className="rounded-[16px] bg-gradient-to-b from-gray-50 to-white border border-gray-200 overflow-hidden">
                    {/* Mobile Content */}
                    <div className="px-5 pt-6 pb-4 text-center">
                        <p className="text-[#1E1E1E] text-xs font-medium mb-2">Order Restaurant food, takeaway and groceries.</p>
                        <h1 className="text-[28px] font-black leading-[1.1] text-[#03081F] mb-4 tracking-tight">
                            Feast Your Senses,<br />
                            <span className="text-[#FF8A00]">Fast and Fresh</span>
                        </h1>

                        {/* Mobile Postcode Input */}
                        <form onSubmit={handleSubmit} className="flex items-center bg-white border border-gray-300 rounded-full p-1 shadow-sm mb-4">
                            <input
                                type="text"
                                placeholder="Enter your postcode"
                                className="flex-1 px-4 py-2 bg-transparent outline-none text-[#1E1E1E] font-medium placeholder-gray-400 text-sm"
                                value={postcode}
                                onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                            />
                            <button
                                type="submit"
                                className="bg-[#FF8A00] text-white px-5 py-2 rounded-full font-bold text-sm hover:bg-[#E67700] transition-all"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {/* Mobile Food Collage Grid */}
                    <div className="px-3 pb-4">
                        <div className="grid grid-cols-3 gap-2">
                            {foodImages.map((img, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.4, delay: index * 0.1 }}
                                    className={`rounded-xl overflow-hidden shadow-md ${index === 2 || index === 5 ? 'row-span-1' : ''}`}
                                >
                                    <img
                                        src={img.src}
                                        alt={img.alt}
                                        className="w-full h-24 object-cover"
                                    />
                                </motion.div>
                            ))}
                        </div>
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
                        <div className="absolute right-4 top-16 bottom-0 flex flex-col justify-between py-12 z-50">
                            {/* Notification 1 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="relative -translate-x-[40px] group z-10"
                            >
                                <span className="absolute -top-16 right-6 text-[64px] font-bold text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.6)] leading-none select-none z-0">1</span>
                                <div className="bg-white/95 backdrop-blur-md rounded-[20px] py-3 px-5 shadow-[0_10px_45px_rgba(0,0,0,0.04)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-3 left-0 w-1 h-8 bg-[#FF8A00] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-2 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#FF8A00] animate-pulse" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[8px] text-[#FF8A00] font-bold uppercase tracking-widest">just now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[14px] font-semibold text-[#03081F] mb-0.5">We've Received your order!</p>
                                        <p className="text-[11px] text-gray-500 font-medium">Awaiting Restaurant acceptance...</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 2 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="relative translate-x-[60px] group z-10"
                            >
                                <span className="absolute -top-16 right-6 text-[64px] font-bold text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.6)] leading-none select-none z-0">2</span>
                                <div className="bg-white/95 backdrop-blur-md rounded-[20px] py-3 px-5 shadow-[0_10px_45px_rgba(0,0,0,0.04)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-3 left-0 w-1 h-8 bg-[#028643] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-2 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#028643]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-[8px] text-[#028643] font-bold uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <p className="text-[14px] font-semibold text-[#03081F]">Order Accepted!</p>
                                            <div className="w-3.5 h-3.5 bg-[#028643] rounded-full flex items-center justify-center">
                                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            </div>
                                        </div>
                                        <p className="text-[11px] text-gray-500 font-medium">Your order will be delivered shortly.</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 3 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 1.0 }}
                                className="relative -translate-x-[30px] group z-10"
                            >
                                <span className="absolute -top-16 right-6 text-[64px] font-bold text-transparent [-webkit-text-stroke:1.2px_rgba(255,255,255,0.6)] leading-none select-none z-0">3</span>
                                <div className="bg-white/95 backdrop-blur-md rounded-[20px] py-3 px-5 shadow-[0_10px_45px_rgba(0,0,0,0.04)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-3 left-0 w-1 h-8 bg-[#2563eb] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-2 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[8px] text-[#2563eb] font-bold uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[14px] font-semibold text-[#03081F] mb-0.5">Your rider's nearby</p>
                                        <p className="text-[11px] text-gray-500 font-medium">They're almost there - get ready!</p>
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
