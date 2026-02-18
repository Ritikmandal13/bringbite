import React from 'react';
import { motion } from 'framer-motion';

const AppDownloadSection = () => {
    return (
        <section className="py-8 md:py-12 bg-white px-4 relative overflow-hidden">
            <div className="max-w-[1400px] mx-auto bg-gradient-to-br from-[#F8F9FA] to-[#F1F3F5] rounded-[24px] md:rounded-[40px] overflow-hidden relative border-2 border-gray-200 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.1)]">

                {/* Decorative Background Elements */}
                <div className="absolute top-[-10%] right-[-5%] w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-orange-500/5 rounded-full blur-[80px]" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[200px] md:w-[400px] h-[200px] md:h-[400px] bg-blue-500/10 rounded-full blur-[80px]" />

                {/* Floating Shapes - Hidden on mobile */}
                <motion.div
                    animate={{ y: [0, -15, 0], rotate: [0, 10, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="hidden md:block absolute top-20 right-[15%] w-4 h-4 rounded-full bg-orange-400/20"
                />
                <motion.div
                    animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="hidden md:block absolute bottom-20 left-[40%] w-6 h-6 rounded-lg bg-blue-400/10"
                />

                {/* Mobile Layout */}
                <div className="md:hidden p-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-[28px] font-bold text-[#03081F] leading-[1.1] tracking-tighter mb-2">
                            BringBite <span className="text-[#485563]/60">is more</span>
                        </h2>

                        <div className="bg-[#03081F] rounded-full px-6 py-3 inline-block shadow-xl mb-4">
                            <h3 className="text-[18px] font-bold text-white leading-none flex items-center justify-center gap-2">
                                <span className="text-[#FF8A00]">Personalised</span>
                                <span className="text-white/70">&</span>
                                Instant
                            </h3>
                        </div>

                        <p className="text-[#1E1E1E] text-sm font-medium mb-6 opacity-90">
                            Get the best experience with our lightning-fast mobile app.
                        </p>

                        {/* App Badges */}
                        <div className="flex gap-3 justify-center mb-6">
                            <a href="#" className="transform hover:scale-105 transition-all shadow-lg rounded-xl overflow-hidden">
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                                    alt="App Store"
                                    className="h-[44px]"
                                />
                            </a>
                            <a href="#" className="transform hover:scale-105 transition-all shadow-lg rounded-xl overflow-hidden">
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                                    alt="Google Play"
                                    className="h-[44px]"
                                />
                            </a>
                        </div>

                        {/* Mobile Image */}
                        <div className="relative h-[200px] overflow-hidden rounded-xl">
                            <img
                                src="/images/logos/download_banner.png"
                                alt="BringBite App"
                                className="w-full h-full object-cover object-top"
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden md:grid md:grid-cols-2 items-center min-h-[480px] relative z-10">
                    {/* Left: Illustration Section */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="h-full flex items-end justify-center pt-12 overflow-hidden relative"
                    >
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-orange-500/5 to-transparent pointer-events-none" />
                        <img
                            src="/images/logos/download_banner.png"
                            alt="BringBite App Illustration"
                            className="max-h-[460px] w-full h-full object-cover object-bottom mt-auto relative z-10 drop-shadow-2xl"
                        />
                    </motion.div>

                    {/* Right: Content Section */}
                    <div className="p-8 md:p-16 flex flex-col justify-center items-center md:items-start text-center md:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="flex flex-col items-center md:items-start"
                        >
                            <div className="mb-6">
                                <h2 className="text-[48px] md:text-[72px] font-bold text-[#03081F] leading-[1.1] tracking-tighter">
                                    BringBite <span className="text-[#485563]/60">is more</span>
                                </h2>
                            </div>

                            <div className="bg-[#03081F] rounded-full px-10 py-5 mb-8 inline-block shadow-2xl shadow-black/30 transition-all duration-300">
                                <h3 className="text-[28px] md:text-[42px] font-bold text-white leading-none flex items-center gap-3">
                                    <span className="text-[#FF8A00] underline underline-offset-[12px] decoration-4">Personalised</span>
                                    <span className="text-white/70 font-bold">&</span>
                                    Instant
                                </h3>
                            </div>

                            <p className="text-[#1E1E1E] text-xl font-medium mb-10 opacity-90 max-w-sm leading-snug">
                                Get the best experience with our lightning-fast mobile application.
                            </p>

                            <div className="flex flex-wrap gap-5 justify-center md:justify-start">
                                <a href="#" className="transform hover:scale-110 active:scale-95 transition-all duration-300 shadow-xl hover:shadow-2xl rounded-2xl overflow-hidden group">
                                    <img
                                        src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                                        alt="App Store"
                                        className="h-[60px] group-hover:brightness-110"
                                    />
                                </a>
                                <a href="#" className="transform hover:scale-110 active:scale-95 transition-all duration-300 shadow-xl hover:shadow-2xl rounded-2xl overflow-hidden group">
                                    <img
                                        src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                                        alt="Google Play"
                                        className="h-[60px] group-hover:brightness-110"
                                    />
                                </a>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AppDownloadSection;
