import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, BadgeCheck, MessageSquare } from 'lucide-react';

interface ReviewsSectionProps {
    restaurant: any;
}

const ReviewsSection = ({ restaurant }: ReviewsSectionProps) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    const reviews = [
        {
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
            name: 'Sture S.',
            date: '24th September, 2023',
            rating: 5,
            review: 'The food was amazing and the delivery was very fast. I will definitely order again! The paneer butter masala was to die for.',
            verified: true,
            orderCount: 12
        },
        {
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
            name: 'Amar S.',
            date: '10th October, 2023',
            rating: 4,
            review: 'Great service and very friendly delivery person. The food was still hot when it arrived. Highly recommended!',
            verified: true,
            orderCount: 8
        },
        {
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
            name: 'Kira B.',
            date: '15th November, 2023',
            rating: 5,
            review: 'Best thali I have had in a long time. The packaging was also very professional. Will order again soon!',
            verified: true,
            orderCount: 5
        },
        {
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
            name: 'Sarah J.',
            date: '1st December, 2023',
            rating: 4,
            review: 'Really enjoyed the food. Portions were generous and spices were just right.',
            verified: true,
            orderCount: 3
        }
    ];

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
            scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    return (
        <section className="py-12 md:py-20 bg-white">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                {/* Section Title */}
                <div className="flex items-center gap-2 mb-10 md:mb-12">
                    <div className="w-10 h-10 rounded-xl bg-[#03081F] flex items-center justify-center">
                        <MessageSquare size={20} className="text-white" />
                    </div>
                    <h2 className="text-xl md:text-3xl font-black text-[#03081F]">Customer Reviews</h2>
                </div>

                {/* Rating Summary Card */}
                <div className="bg-gray-50 rounded-[32px] p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center gap-8 md:gap-16">
                    <div className="text-center">
                        <span className="text-7xl md:text-8xl font-black text-[#03081F] leading-none">
                            {restaurant?.rating || '4.5'}
                        </span>
                        <div className="flex justify-center gap-1 my-4">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={24}
                                    className={i < Math.floor(restaurant?.rating || 4)
                                        ? 'fill-[#FF8A00] text-[#FF8A00]'
                                        : 'text-gray-200 fill-gray-200'
                                    }
                                />
                            ))}
                        </div>
                        <p className="text-gray-500 font-bold uppercase tracking-wider text-sm">
                            {restaurant?.reviews || '1.2k'} Reviews
                        </p>
                    </div>

                    <div className="flex-1 w-full space-y-3">
                        {[5, 4, 3, 2, 1].map((star) => (
                            <div key={star} className="flex items-center gap-4">
                                <span className="text-sm font-bold text-gray-400 w-4">{star}</span>
                                <div className="flex-1 h-3 bg-white rounded-full overflow-hidden border border-gray-100">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${star === 5 ? 85 : star === 4 ? 45 : star === 3 ? 15 : 5}%` }}
                                        viewport={{ once: true }}
                                        className="h-full bg-gradient-to-r from-[#FF8A00] to-[#FF6B00]"
                                    />
                                </div>
                                <span className="text-sm text-gray-400 font-medium w-8">
                                    {star === 5 ? '85' : star === 4 ? '45' : star === 3 ? '15' : '5'}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reviews List / Slider */}
                <div className="relative">
                    {/* Navigation Buttons - Visible on Desktop */}
                    <div className="hidden md:flex absolute -top-24 right-0 gap-3">
                        <button
                            onClick={() => scroll('left')}
                            className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-all"
                        >
                            <ChevronLeft size={24} />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            className="w-12 h-12 rounded-xl bg-[#03081F] flex items-center justify-center text-white hover:bg-[#1a2540] transition-all"
                        >
                            <ChevronRight size={24} />
                        </button>
                    </div>

                    {/* Scroll Container */}
                    <div
                        ref={scrollRef}
                        className="flex gap-4 md:gap-6 overflow-x-auto pb-6 scrollbar-hide snap-x"
                    >
                        {reviews.map((review, index) => (
                            <motion.div
                                key={index}
                                className="min-w-[280px] md:min-w-[400px] bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm snap-start"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-[#03081F] flex items-center justify-center text-white text-xs font-black">
                                            {review.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-[#03081F] text-sm">{review.name}</h4>
                                            <p className="text-[10px] text-gray-400 font-medium">{review.date}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
                                        <Star size={12} className="fill-green-600 text-green-600" />
                                        <span className="text-xs font-bold text-green-600">{review.rating}</span>
                                    </div>
                                </div>

                                <p className="text-gray-600 text-sm leading-relaxed italic line-clamp-3">
                                    "{review.review}"
                                </p>

                                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <BadgeCheck size={14} className="text-green-500" />
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Verified Purchase</span>
                                    </div>
                                    <span className="text-[10px] text-gray-300">{review.orderCount} orders placed</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* View All Button */}
                <div className="mt-8 text-center md:hidden">
                    <button className="w-full bg-[#03081F] text-white py-4 rounded-2xl font-bold">
                        Read All {restaurant?.reviews || '1.2k'} Reviews
                    </button>
                </div>
            </div>
        </section>
    );
};

export default ReviewsSection;
