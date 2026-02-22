import { RestaurantCard } from "../../../components/ui/component/Card";

interface SimilarRestaurantsProps {
    onRestaurantClick: (restaurant: any) => void;
}

const SimilarRestaurants = ({ onRestaurantClick }: SimilarRestaurantsProps) => {
    const restaurants = [
        { id: 1, name: "Haldiram's", logo: "/images/logos/haldirams.png", bgColor: "#FFF9E5" },
        { id: 2, name: "Bikanervala", logo: "/images/logos/bikanerwala.png", bgColor: "#F5F5F5" },
        { id: 3, name: "Wow! Momo", logo: "/images/logos/Wow! Momo Logo.png", bgColor: "#FFF5F5" },
        { id: 4, name: "Texas Chicken", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/3/3d/Texas_Chicken_Logo.svg/1200px-Texas_Chicken_Logo.svg.png", bgColor: "#FFF9E5" },
        { id: 5, name: "Burger King", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Burger_King_2020.svg/1200px-Burger_King_2020.svg.png", bgColor: "#FFF5F5" },
        { id: 6, name: "Shaurma 1", logo: "https://masterbundles.com/wp-content/uploads/2023/03/shaurma-logo-684.jpg", bgColor: "#F5F5F5" }
    ];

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
