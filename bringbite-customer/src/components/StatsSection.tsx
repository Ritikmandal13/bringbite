import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const StatsSection = () => {
    const [counters, setCounters] = useState({
        riders: 0,
        orders: 0,
        restaurants: 0,
        foodItems: 0
    });

    const finalStats = {
        riders: 546,
        orders: 789900,
        restaurants: 690,
        foodItems: 17457
    };

    useEffect(() => {
        const duration = 2000; // 2 seconds
        const steps = 60;
        const interval = duration / steps;

        let currentStep = 0;
        const timer = setInterval(() => {
            currentStep++;
            const progress = currentStep / steps;

            setCounters({
                riders: Math.floor(finalStats.riders * progress),
                orders: Math.floor(finalStats.orders * progress),
                restaurants: Math.floor(finalStats.restaurants * progress),
                foodItems: Math.floor(finalStats.foodItems * progress)
            });

            if (currentStep >= steps) {
                clearInterval(timer);
                setCounters(finalStats);
            }
        }, interval);

        return () => clearInterval(timer);
    }, []);

    const stats = [
        {
            value: `${counters.riders}+`,
            label: 'Registered Riders',
        },
        {
            value: counters.orders.toLocaleString() + '+',
            label: 'Orders Delivered',
        },
        {
            value: `${counters.restaurants}+`,
            label: 'Restaurants Partnered',
        },
        {
            value: counters.foodItems.toLocaleString() + '+',
            label: 'Food items',
        }
    ];

    return (
        <section className="py-6 md:py-10 bg-white">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <div className="bg-[#FF8A00] rounded-[16px] md:rounded-[24px] overflow-hidden shadow-2xl shadow-orange-500/10">
                    <div className="grid grid-cols-2 md:grid-cols-4 items-center">
                        {stats.map((stat, index) => (
                            <div
                                key={stat.label}
                                className={`relative py-6 md:py-10 px-4 md:px-6 ${
                                    /* Add bottom border for top row on mobile */
                                    index < 2 ? 'border-b md:border-b-0 border-white/20' : ''
                                    } ${
                                    /* Add right border except for last item in each row on mobile */
                                    index % 2 === 0 ? 'border-r border-white/20' : ''
                                    }`}
                            >
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="text-center"
                                >
                                    <h3 className="text-[22px] md:text-3xl lg:text-[48px] font-semibold text-white mb-0.5 md:mb-1 tracking-tight tabular-nums">
                                        {stat.value}
                                    </h3>
                                    <p className="text-[10px] md:text-[13px] lg:text-[14px] text-white font-semibold tracking-tight opacity-90">
                                        {stat.label}
                                    </p>
                                </motion.div>

                                {/* Vertical Divider - Desktop only */}
                                {index < stats.length - 1 && (
                                    <div className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-12 bg-white/30"></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
