import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DealCard } from '../../../components/Card';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DealsCarousel = ({ deals, onDealClick }) => {
    const navigate = useNavigate();
    const scrollRef = useRef(null);
    const [activeCategory, setActiveCategory] = useState('South Indian & Thalis');

    // Mock deals data with categories and restaurant IDs
    const defaultDeals = [
        {
            id: 1,
            restaurantId: 'punjab-grill',
            title: 'Punjab Grill & Tandoor',
            image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=600&auto=format&fit=crop',
            category: 'North Indian',
            discount: 40,
            rating: 4.5,
            deliveryTime: '25-35 min'
        },
        {
            id: 2,
            restaurantId: 'biryani-kilo',
            title: 'Biryani by Kilo Delhi',
            image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop',
            category: 'others',
            discount: 20,
            rating: 4.3,
            deliveryTime: '30-40 min'
        },
        {
            id: 3,
            restaurantId: 'south-indian-delights',
            title: 'South Indian Delights',
            image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?q=80&w=600&auto=format&fit=crop',
            category: 'South Indian & Thalis',
            discount: 17,
            rating: 4.6,
            deliveryTime: '20-30 min'
        },
        {
            id: 4,
            restaurantId: 'great-indian-pizza',
            title: 'The Great Indian Pizza',
            image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=600&auto=format&fit=crop',
            category: 'others',
            discount: 30,
            rating: 4.2,
            deliveryTime: '25-35 min'
        },
        {
            id: 5,
            restaurantId: 'royal-sweets',
            title: 'Royal Sweets & Snacks',
            image: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?q=80&w=600&auto=format&fit=crop',
            category: 'Pure Veg',
            discount: 25,
            rating: 4.4,
            deliveryTime: '15-25 min'
        },
        {
            id: 6,
            restaurantId: 'saravana-bhavan',
            title: 'Saravana Bhavan',
            image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600&auto=format&fit=crop',
            category: 'South Indian & Thalis',
            discount: 15,
            rating: 4.7,
            deliveryTime: '20-30 min'
        },
        {
            id: 7,
            restaurantId: 'haldirams',
            title: 'Haldirams Executive Thali',
            image: '/images/haldiram thali.jpg',
            category: 'South Indian & Thalis',
            discount: 25,
            rating: 4.5,
            deliveryTime: '25-35 min'
        },
        {
            id: 8,
            restaurantId: 'sagar-ratna',
            title: 'Sagar Ratna',
            image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=600&auto=format&fit=crop',
            category: 'Pure Veg',
            discount: 20,
            rating: 4.6,
            deliveryTime: '20-30 min'
        },
        {
            id: 9,
            restaurantId: 'delhi-darbar',
            title: 'Delhi Darbar',
            image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600&auto=format&fit=crop',
            category: 'North Indian',
            discount: 35,
            rating: 4.4,
            deliveryTime: '30-40 min'
        },
        {
            id: 10,
            restaurantId: 'vaishno-dhaba',
            title: 'Vaishno Dhaba',
            image: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?q=80&w=600&auto=format&fit=crop',
            category: 'Pure Veg',
            discount: 30,
            rating: 4.3,
            deliveryTime: '25-35 min'
        }
    ];

    const categories = ['Pure Veg', 'North Indian', 'South Indian & Thalis', 'others'];

    // Filter deals based on active category
    const baseDeals = deals || defaultDeals;
    const filteredDeals = baseDeals.filter(deal => deal.category === activeCategory);

    const handleDealClick = (deal) => {
        // Navigate to the restaurant menu page with the deal info
        navigate(`/menu/${deal.restaurantId}`, {
            state: {
                discount: deal.discount,
                dealTitle: deal.title
            }
        });

        // Also call the passed onDealClick callback if provided
        onDealClick?.(deal);
    };

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = 400;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="py-4 bg-white overflow-hidden px-4">
            <div className="max-w-[1400px] mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-4 gap-4 md:gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-6 md:w-8 h-1 bg-[#FF8A00] rounded-full"></span>
                            <span className="text-[#FF8A00] text-[10px] md:text-[11px] font-bold uppercase tracking-[0.2em]">Featured Offers</span>
                        </div>
                        <h2 className="text-2xl md:text-[42px] font-bold text-[#03081F] tracking-tighter leading-none">
                            Up to <span className="text-[#FF8A00]">-40%</span> Exclusive Deals
                        </h2>
                    </div>

                    {/* Category Pills - Horizontal Scroll on Mobile */}
                    <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
                        <div className="flex items-center gap-2 md:gap-6 text-[12px] md:text-[14px] font-bold text-[#03081F] whitespace-nowrap pb-1">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`transition-all duration-300 cursor-pointer whitespace-nowrap ${activeCategory === cat
                                        ? 'px-4 md:px-6 py-2 md:py-2.5 rounded-full border border-[#FF8A00] text-[#FF8A00] bg-orange-50'
                                        : 'text-[#03081F] hover:text-[#FF8A00] px-2'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Mobile Carousel - Horizontal Scroll */}
                <div className="md:hidden overflow-x-auto scrollbar-hide -mx-4 px-4 pb-2">
                    <div className="flex gap-4" style={{ width: 'max-content' }}>
                        <AnimatePresence>
                            {filteredDeals.map((deal, index) => (
                                <motion.div
                                    key={`${activeCategory}-${deal.id}`}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3, delay: index * 0.05 }}
                                    className="w-[280px] flex-shrink-0"
                                >
                                    <DealCard
                                        image={deal.image}
                                        title={deal.title}
                                        discount={deal.discount}
                                        onClick={() => handleDealClick(deal)}
                                    />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Desktop Grid */}
                <div
                    ref={scrollRef}
                    className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-8 pb-4 min-h-[280px]"
                >
                    <AnimatePresence>
                        {filteredDeals.map((deal, index) => (
                            <motion.div
                                key={`${activeCategory}-${deal.id}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                                className="w-full"
                            >
                                <DealCard
                                    image={deal.image}
                                    title={deal.title}
                                    discount={deal.discount}
                                    onClick={() => handleDealClick(deal)}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Empty State */}
                {filteredDeals.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <span className="text-2xl">🍽️</span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">No deals available</h3>
                        <p className="text-gray-500 text-sm">Check back later for exciting offers in this category!</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default DealsCarousel;
