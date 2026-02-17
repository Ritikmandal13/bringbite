import React from 'react';
import { motion } from 'framer-motion';
import Button from '../../../components/Button';
import { Link } from 'react-router-dom';
import { Store, Bike } from 'lucide-react';

const PartnerCTAs = () => {
    return (
        <section className="py-8 md:py-12 bg-gray-50 px-4">
            <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    {/* Partner with us */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="relative rounded-[12px] overflow-hidden h-[280px] md:h-[420px] group shadow-2xl"
                    >
                        {/* Background Photography */}
                        <div className="absolute inset-0">
                            <img
                                src="/images/logos/partner.png"
                                alt="Restaurant Partner"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
                        </div>

                        {/* Top White Badge */}
                        <div className="absolute top-0 left-3 md:left-8 bg-white px-3 md:px-8 py-1.5 md:py-4 rounded-b-[12px] md:rounded-b-[20px] shadow-xl z-20">
                            <p className="text-[#03081F] text-[10px] md:text-[15px] font-bold tracking-tight">Earn more with lower fees</p>
                        </div>

                        {/* Content Overlay */}
                        <div className="relative h-full flex flex-col justify-end p-6 md:p-10 pb-8 md:pb-16 text-white z-10 text-left">
                            <p className="text-[#FF8A00] text-sm md:text-lg font-bold mb-1 tracking-tight">Signup as a business</p>
                            <h3 className="text-[28px] md:text-[48px] font-bold mb-4 md:mb-8 leading-none tracking-tighter">Partner with us</h3>
                            <div>
                                <Link to="/partner-with-us">
                                    <button className="bg-[#FF8A00] text-white px-6 md:px-10 py-3 md:py-4 rounded-full font-bold text-sm md:text-lg hover:bg-[#E67700] transition-all transform hover:scale-105 shadow-[0_10px_30px_rgba(255,138,0,0.3)]">
                                        Get Started
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>

                    {/* Ride with us */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="relative rounded-[12px] overflow-hidden h-[280px] md:h-[420px] group shadow-2xl"
                    >
                        {/* Background Photography */}
                        <div className="absolute inset-0">
                            <img
                                src="/images/logos/rider.png"
                                alt="Delivery Partner"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent"></div>
                        </div>

                        {/* Top White Badge */}
                        <div className="absolute top-0 left-3 md:left-8 bg-white px-3 md:px-8 py-1.5 md:py-4 rounded-b-[12px] md:rounded-b-[20px] shadow-xl z-20">
                            <p className="text-[#03081F] text-[10px] md:text-[15px] font-bold tracking-tight">Avail exclusive perks</p>
                        </div>

                        {/* Content Overlay */}
                        <div className="relative h-full flex flex-col justify-end p-6 md:p-10 pb-8 md:pb-16 text-white z-10 text-left">
                            <p className="text-[#FF8A00] text-sm md:text-lg font-bold mb-1 tracking-tight">Signup as a rider</p>
                            <h3 className="text-[28px] md:text-[48px] font-bold mb-4 md:mb-8 leading-none tracking-tighter">Ride with us</h3>
                            <div>
                                <Link to="/drive-with-us">
                                    <button className="bg-[#FF8A00] text-white px-6 md:px-10 py-3 md:py-4 rounded-full font-bold text-sm md:text-lg hover:bg-[#E67700] transition-all transform hover:scale-105 shadow-[0_10px_30px_rgba(255,138,0,0.3)]">
                                        Get Started
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default PartnerCTAs;
