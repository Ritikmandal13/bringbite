import { motion } from 'framer-motion';
import { Plus, Clock, Sparkles, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface RestaurantOffersProps {
    restaurant: any;
}

const RestaurantOffers = ({ restaurant }: RestaurantOffersProps) => {
    const { addToCart } = useCart();

    const offers = [
        {
            id: 'offer-1',
            discount: "20",
            discountType: "FLAT",
            title: "Welcome Offer",
            subtitle: "On your first order",
            image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?q=80&w=800&auto=format&fit=crop",
            code: "WELCOME20",
            minOrder: "₹299",
            validTill: "2h 30m",
            price: "0",
        },
        {
            id: 'offer-2',
            discount: "15",
            discountType: "%",
            title: "Lunch Special",
            subtitle: "Valid 12PM - 3PM",
            image: "https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=800&auto=format&fit=crop",
            code: "LUNCH15",
            minOrder: "₹199",
            validTill: "Today only",
            price: "0",
        },
        {
            id: 'offer-3',
            discount: "FREE",
            discountType: "DELIVERY",
            title: "Free Delivery",
            subtitle: "No minimum order",
            image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?q=80&w=800&auto=format&fit=crop",
            code: "FREEDELIVERY",
            minOrder: "No min",
            validTill: "Limited time",
            price: "0",
        }
    ];

    const handleAddOffer = (offer: any) => {
        addToCart({
            id: offer.id,
            name: `${offer.title} (${restaurant?.name})`,
            price: Number(offer.price),
            qty: 1,
            note: `Use code: ${offer.code}`,
            restaurantId: restaurant?.id
        });
    };

    return (
        <section className="mb-8 md:mb-16 min-w-0">
            {/* Section header */}
            <div className="flex items-center justify-between mb-4 md:mb-6">
                <div className="flex items-center gap-2 md:gap-4">
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] flex items-center justify-center shadow-lg shadow-[#FF8A00]/20">
                        <Sparkles size={16} className="text-white md:hidden" />
                        <Sparkles size={18} className="text-white hidden md:block" />
                    </div>
                    <div>
                        <h3 className="text-base md:text-lg font-bold text-[#1E1E1E]">Exclusive Deals</h3>
                        <p className="text-[10px] md:text-sm text-gray-500">Limited time offers just for you</p>
                    </div>
                </div>
                <button className="text-[#FF8A00] font-bold text-xs md:text-sm flex items-center gap-1 hover:underline">
                    View All <ChevronRight size={14} />
                </button>
            </div>

            {/* Offers Slider / Grid */}
            <div className="flex overflow-x-auto pb-4 gap-4 scrollbar-hide -mx-4 px-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:px-0 md:mx-0">
                {offers.map((offer, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -4 }}
                        className="min-w-[280px] md:min-w-0 w-full h-[180px] md:h-[220px] relative rounded-[24px] md:rounded-[28px] overflow-hidden group cursor-pointer shrink-0"
                    >
                        {/* Background image */}
                        <img
                            src={offer.image}
                            alt={offer.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />

                        {/* Gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                        {/* Discount badge - Top right */}
                        <div className="absolute top-0 right-0">
                            <div className="bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] text-white font-black text-lg md:text-xl px-4 py-2 md:px-5 md:py-3 rounded-bl-[20px] md:rounded-bl-[24px] shadow-lg shadow-[#FF8A00]/30 flex items-center gap-1">
                                {offer.discountType === "FLAT" && <span className="text-[8px] md:text-xs font-bold">FLAT</span>}
                                <span>
                                    {offer.discount}{offer.discountType === "%" && "%"}
                                </span>
                                {offer.discountType === "DELIVERY" && (
                                    <span className="text-[8px] md:text-xs font-medium ml-1">DELIVERY</span>
                                )}
                            </div>
                        </div>

                        {/* Timer badge - Top left */}
                        <div className="absolute top-3 left-3 md:top-4 md:left-4">
                            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md text-white text-[10px] md:text-xs font-semibold px-2 py-1 md:px-3 md:py-2 rounded-full border border-white/20">
                                <Clock size={12} />
                                <span>{offer.validTill}</span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="absolute inset-x-0 bottom-0 p-4 md:p-6 text-white">
                            <div className="flex items-end justify-between">
                                <div className="flex-1">
                                    <h3 className="text-xl md:text-2xl font-black mb-0.5 md:mb-1">{offer.title}</h3>
                                    <p className="text-white/70 text-[10px] md:text-sm line-clamp-1">{offer.subtitle}</p>

                                    {/* Code badge */}
                                    <div className="mt-2 inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-2 py-1 rounded-lg border border-dashed border-white/30">
                                        <span className="text-[8px] md:text-xs text-white/60">CODE:</span>
                                        <span className="font-bold text-[10px] md:text-sm">{offer.code}</span>
                                    </div>
                                </div>

                                {/* Add button */}
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddOffer(offer);
                                    }}
                                    className="w-10 h-10 md:w-14 md:h-14 bg-white rounded-xl md:rounded-2xl flex items-center justify-center shadow-xl hover:shadow-2xl transition-all shrink-0 ml-2"
                                >
                                    <Plus className="text-[#03081F]" size={24} />
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
};

export default RestaurantOffers;
