import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RestaurantCard } from "../../../components/ui/component/Card";
import restaurantService, { Restaurant as APIRestaurant } from "../../../services/restaurant.service";

import { Restaurant } from "../../../types";

interface PopularRestaurantsProps {
    restaurants?: Restaurant[];
    onRestaurantClick?: (restaurant: Restaurant) => void;
}

const PopularRestaurants = ({ restaurants: initialRestaurants, onRestaurantClick }: PopularRestaurantsProps) => {
    const [fetchedRestaurants, setFetchedRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(!initialRestaurants);

    useEffect(() => {
        if (initialRestaurants) return;

        const fetchPopular = async () => {
            try {
                const data = await restaurantService.getAllRestaurants();
                const mapped = data.map((res: APIRestaurant) => ({
                    id: res.id,
                    name: res.businessName,
                    logo: res.profileImage || '/logo.svg',
                    bgColor: '#FFFFFF', // Default
                    rating: res.rating || 4.5,
                    reviews: `${res.reviewsCount || 100}+`,
                    deliveryTime: `${res.minDeliveryTime || 30}-${res.maxDeliveryTime || 45}`,
                    cuisines: res.cuisines?.split(',').map(c => c.trim()) || ['Multi-cuisine']
                }));
                setFetchedRestaurants(mapped);
            } catch (error) {
                console.error("Error fetching popular restaurants:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPopular();
    }, [initialRestaurants]);

    const displayRestaurants = initialRestaurants || fetchedRestaurants;

    return (
        <section className="pt-8 md:pt-12 pb-10 md:pb-16 bg-[#FAFAFA] px-4">
            <div className="max-w-[1400px] mx-auto">
                {/* Header Section */}
                <div className="flex flex-col mb-8 md:mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-1 bg-[#FF8A00] rounded-full"></div>
                        <span className="text-[#FF8A00] text-[13px] font-black uppercase tracking-[0.3em]">Top Rated</span>
                    </div>
                    <h2 className="text-4xl md:text-[56px] font-black tracking-tight leading-none text-[#03081F]">
                        Popular <span className="text-[#FF8A00]">Restaurants</span>
                    </h2>
                </div>

                {/* Restaurant Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6 items-stretch min-h-[160px]">
                    {loading ? (
                        [1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="aspect-square bg-gray-100 animate-pulse rounded-[2rem] border border-gray-100" />
                        ))
                    ) : (
                        displayRestaurants.map((restaurant, index) => (
                            <motion.div
                                key={restaurant.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: index * 0.05 }}
                                className="flex flex-col h-full"
                            >
                                <RestaurantCard
                                    logo={restaurant.logo}
                                    name={restaurant.name}
                                    bgColor={restaurant.bgColor}
                                    onClick={() => onRestaurantClick?.(restaurant)}
                                    className="h-full border border-gray-100/50"
                                />
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </section>
    );
};

export default PopularRestaurants;
