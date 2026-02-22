import { motion } from 'framer-motion';
import { RestaurantCard } from "../../../components/ui/component/Card";
import { restaurants as defaultRestaurants } from "../../../data/mockData";

import { Restaurant } from "../../../types";

interface PopularRestaurantsProps {
    restaurants?: Restaurant[];
    onRestaurantClick?: (restaurant: Restaurant) => void;
}

const PopularRestaurants = ({ restaurants, onRestaurantClick }: PopularRestaurantsProps) => {
    const displayRestaurants = restaurants || defaultRestaurants;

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
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6 items-stretch">
                    {displayRestaurants.map((restaurant, index) => (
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
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PopularRestaurants;
