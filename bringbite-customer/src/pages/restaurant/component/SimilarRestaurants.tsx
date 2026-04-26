import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { RestaurantCard } from "../../../components/ui/component/Card";
import restaurantService from "../../../services/restaurant.service";

interface SimilarRestaurantsProps {
    onRestaurantClick: (restaurant: any) => void;
    currentRestaurantCuisines?: string[];
}

const SimilarRestaurants = ({ onRestaurantClick, currentRestaurantCuisines }: SimilarRestaurantsProps) => {
    const { id: currentRestaurantId } = useParams<{ id: string }>();
    const [restaurants, setRestaurants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSimilar = async () => {
            try {
                const allRes = await restaurantService.getAllRestaurants();
                
                // Filter out current restaurant
                let filtered = allRes.filter(r => r.id !== currentRestaurantId);

                // Map to required format
                let formatted = filtered.map(r => ({
                    id: r.id,
                    name: r.businessName,
                    logo: r.profileImage || "/logo.svg",
                    bgColor: ["#FFF9E5", "#F5F5F5", "#FFF5F5"][Math.floor(Math.random() * 3)],
                    cuisines: r.cuisines?.split(',').map(c => c.trim()) || []
                }));

                // Sort by matching cuisines if available
                if (currentRestaurantCuisines && currentRestaurantCuisines.length > 0) {
                    formatted.sort((a, b) => {
                        const aMatch = a.cuisines.filter(c => currentRestaurantCuisines.includes(c)).length;
                        const bMatch = b.cuisines.filter(c => currentRestaurantCuisines.includes(c)).length;
                        return bMatch - aMatch;
                    });
                }

                // Take top 6
                setRestaurants(formatted.slice(0, 6));
            } catch (error) {
                console.error("Error fetching similar restaurants:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSimilar();
    }, [currentRestaurantId, currentRestaurantCuisines]);

    if (loading || restaurants.length === 0) return null;

    return (
        <section className="bg-gray-100 py-10 md:py-20">
            <div className="max-w-[1400px] mx-auto px-4 md:px-6">
                <h2 className="text-2xl md:text-4xl font-black text-[#1E1E1E] mb-6 md:mb-12">Similar Restaurants</h2>

                {/* Mobile Horizontal Scroll */}
                <div className="md:hidden overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
                    <div className="flex gap-4" style={{ width: 'max-content' }}>
                        {restaurants.map((res) => (
                            <div key={res.id} className="w-[140px]">
                                <RestaurantCard
                                    {...res}
                                    onClick={() => onRestaurantClick?.(res)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Desktop Grid */}
                <div className="hidden md:grid grid-cols-3 lg:grid-cols-6 gap-6">
                    {restaurants.map((res) => (
                        <RestaurantCard
                            key={res.id}
                            {...res}
                            onClick={() => onRestaurantClick?.(res)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SimilarRestaurants;
