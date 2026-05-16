import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DealCard } from "../../../components/ui/component/Card";
import { Deal } from "../../../types";
import { dealsService, Deal as BackendDeal } from "../../../services/dealsService";

interface DealsCarouselProps {
    deals?: Deal[];
    onDealClick?: (deal: Deal) => void;
}

const DealsCarousel = ({ deals: initialDeals, onDealClick }: DealsCarouselProps) => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeCategory, setActiveCategory] = useState('Pure Veg');
    const [fetchedDeals, setFetchedDeals] = useState<Deal[]>([]);
    const [loading, setLoading] = useState(true);

    const categories = ['Pure Veg', 'North Indian', 'South Indian & Thalis', 'others'];

    useEffect(() => {
        const fetchDeals = async () => {
            setLoading(true);
            try {
                const params: any = {};
                if (activeCategory === 'Pure Veg') {
                    params.veg = true;
                } else {
                    params.category = activeCategory;
                }

                const data = await dealsService.getDeals(params);
                
                // Map backend data to frontend Deal interface
                const mappedDeals: Deal[] = data.map((item: BackendDeal) => ({
                    id: parseInt(item.id.split('-')[0]) || Math.floor(Math.random() * 1000), // Hack for number id if needed
                    restaurantId: item.restaurantId,
                    title: item.name,
                    image: item.image,
                    category: item.categories?.name || 'Food',
                    discount: item.discountPercentage || 0,
                    rating: 4.5, // Default rating if not in menu item
                    deliveryTime: '25-35 min'
                }));

                setFetchedDeals(mappedDeals);
            } catch (error) {
                console.error("Error fetching deals:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDeals();
    }, [activeCategory]);

    const displayDeals = (initialDeals || fetchedDeals).slice(0, 3);

    const handleDealClick = (deal: any) => {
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
                    {loading ? (
                        <div className="flex gap-4 py-8">
                             {[1,2,3].map(i => (
                                 <div key={i} className="w-[280px] h-[180px] bg-gray-100 animate-pulse rounded-2xl shrink-0" />
                             ))}
                        </div>
                    ) : (
                        <div className="flex gap-4" style={{ width: 'max-content' }}>
                            <AnimatePresence mode="wait">
                                {displayDeals.map((deal, index) => (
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
                    )}
                </div>

                {/* Desktop Grid */}
                <div
                    ref={scrollRef}
                    className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-8 pb-4 min-h-[280px]"
                >
                    {loading ? (
                        <>
                            {[1,2,3].map(i => (
                                <div key={i} className="w-full h-[220px] bg-gray-50 animate-pulse rounded-3xl" />
                            ))}
                        </>
                    ) : (
                        <AnimatePresence mode="wait">
                            {displayDeals.map((deal, index) => (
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
                    )}
                </div>

                {/* Empty State */}
                {!loading && displayDeals.length === 0 && (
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
