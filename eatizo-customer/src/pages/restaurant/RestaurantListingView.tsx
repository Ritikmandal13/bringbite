import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ChevronRight, Star, SlidersHorizontal } from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import Footer from "../../components/layout/component/Footer";
import FloatingCart from "../../pages/order/component/FloatingCart";
import restaurantService, { Restaurant, Category } from "../../services/restaurant.service";

const RestaurantListingView = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialCategory = searchParams.get('category') || 'all';

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');  // always start with all
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await restaurantService.getAllCategories();
                setCategories(data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    // Fetch restaurants
    useEffect(() => {
        const fetchRestaurants = async () => {
            setLoading(true);
            try {
                const params: any = {};
                if (selectedCategory !== 'all') {
                    params.category = selectedCategory;
                }
                const data = await restaurantService.getAllRestaurants(params);
                setRestaurants(data);
            } catch (error) {
                console.error('Error fetching restaurants:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchRestaurants();
    }, [selectedCategory]);

    const categoryOptions = [
        { name: 'All', slug: 'all' },
        ...categories.map(c => ({ name: c.name, slug: c.slug }))
    ];

    const filteredRestaurants = useMemo(() => {
        return restaurants.filter(res => {
            const matchesSearch = res.businessName.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSearch;
        });
    }, [searchQuery, restaurants]);

    return (
        <div className="min-h-screen bg-white">
            <Navbar />

            <main className="max-w-[1400px] mx-auto px-4 md:px-6 pt-24 md:pt-[160px] pb-20">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-primary transition-colors">Home</button>
                            <ChevronRight size={14} className="text-gray-300" />
                            <span className="text-gray-900 font-bold">Restaurants</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black text-[#03081F] tracking-tighter uppercase">
                            Explore <span className="text-[#FF8A00]">Restaurants</span>
                        </h1>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-[400px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or cuisine..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-primary focus:bg-white focus:outline-none transition-all font-bold text-sm"
                        />
                    </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-col gap-6 mb-10">
                    <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                        <div className="flex items-center gap-2 bg-[#03081F] text-white px-4 py-2.5 rounded-xl shrink-0">
                            <SlidersHorizontal size={16} />
                            <span className="text-xs font-bold uppercase tracking-widest">Filters</span>
                        </div>
                        <div className="h-6 w-px bg-gray-200 mx-2 shrink-0" />
                        {categoryOptions.map(cat => (
                            <button
                                key={cat.slug}
                                onClick={() => setSelectedCategory(cat.slug)}
                                className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2 ${selectedCategory === cat.slug ? 'bg-primary border-primary text-[#03081F]' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}
                            >
                                {cat.name.toUpperCase()}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                            Showing <span className="text-[#03081F]">{filteredRestaurants.length}</span> Results
                        </p>
                    </div>
                </div>

                {/* Restaurant Grid */}
                {loading ? (
                    <div className="py-32 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                            <Search size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-xl font-black text-[#03081F] uppercase mb-2">Loading Restaurants...</h3>
                    </div>
                ) : filteredRestaurants.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                        {filteredRestaurants.map((res, idx) => (
                            <motion.div
                                key={res.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => navigate(`/menu/${res.id}?category=${selectedCategory}`)}
                                className="group cursor-pointer"
                            >
                                <div className="aspect-square rounded-[2rem] overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 mb-4 relative shadow-xl border-4 border-white">
                                    <div className="absolute inset-0 flex items-center justify-center p-0 transition-transform group-hover:scale-110 duration-500">
                                        {res.profileImage ? (
                                            <img src={res.profileImage} alt={res.businessName} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-center">
                                                <h3 className="text-2xl font-black text-[#03081F] mb-2">{res.businessName.substring(0, 2).toUpperCase()}</h3>
                                                <p className="text-xs font-bold text-gray-600">{res.city}</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white rounded-xl px-2 py-1 flex items-center gap-1 shadow-lg">
                                        <Star size={12} className="fill-orange-400 text-orange-400" />
                                        <span className="text-[10px] font-black text-[#03081F]">{res.rating || '4.5'}</span>
                                    </div>
                                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-md">
                                        <span className="text-[10px] font-black text-[#03081F]">{res.minDeliveryTime || 30}-{res.maxDeliveryTime || 45} MIN</span>
                                    </div>
                                </div>
                                <h3 className="font-black text-[#03081F] text-sm mb-1 uppercase tracking-tight group-hover:text-primary transition-colors line-clamp-1">{res.businessName}</h3>
                                <div className="flex flex-col gap-0.5">
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider line-clamp-1">
                                        {res.cuisines || 'Multi-cuisine'}
                                    </p>
                                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                        <span>{res.city}</span>
                                        <span>•</span>
                                        <span>{res.menu_items?.length || 0} Items</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="py-32 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-xl font-black text-[#03081F] uppercase mb-2">No Restaurants Found</h3>
                        <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Try adjusting your search or filters</p>
                    </div>
                )}
            </main>

            <Footer />
            <FloatingCart />
        </div>
    );
};

export default RestaurantListingView;
