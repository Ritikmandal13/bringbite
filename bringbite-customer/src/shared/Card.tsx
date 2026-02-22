import { motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

interface RestaurantCardProps {
    logo: string;
    name: string;
    bgColor?: string;
    onClick?: () => void;
    className?: string;
}

// Restaurant Card (for homepage grid)
export const RestaurantCard = ({
    logo,
    name,
    bgColor = '#F5F5F5',
    onClick,
    className = ''
}: RestaurantCardProps) => {
    return (
        <motion.div
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClick}
            className={`flex flex-col h-full cursor-pointer group rounded-[15px] overflow-hidden shadow-sm hover:shadow-xl transition-all ${className}`}
        >
            {/* Logo Section */}
            <div
                style={{ backgroundColor: bgColor }}
                className={`flex-1 aspect-square flex items-center justify-center overflow-hidden transition-all duration-300 relative group-hover:scale-[1.02] ${bgColor.toLowerCase() === '#ffffff' ? 'border border-gray-100' : ''}`}
            >
                <motion.img
                    src={logo}
                    alt={name}
                    className="w-full h-full object-cover z-10"
                />
            </div>

            {/* Orange Label Section */}
            <div className="bg-[#FF8A00] py-2.5 px-3 text-center transition-colors group-hover:bg-[#E67700] mt-auto">
                <p className="text-white text-[13px] font-semibold truncate tracking-tight">{name}</p>
            </div>
        </motion.div>
    );
};

interface DealCardProps {
    image: string;
    title: string;
    discount?: number | string;
    onClick?: () => void;
    className?: string;
}

// Deal Card (for carousel)
export const DealCard = ({
    image,
    title,
    discount,
    onClick,
    className = ''
}: DealCardProps) => {
    return (
        <motion.div
            whileHover={{ y: -8 }}
            onClick={onClick}
            className={`group relative rounded-[28px] overflow-hidden cursor-pointer bg-black shadow-xl hover:shadow-2xl transition-all ${className}`}
        >
            {/* Image Container with Zoom effect */}
            <div className="aspect-[16/10] overflow-hidden relative">
                <motion.img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                />
            </div>

            {/* Discount Badge - Top Right */}
            {discount && (
                <div className="absolute top-0 right-0 z-20">
                    <div className="bg-[#03081F] text-white font-bold text-sm px-6 py-2.5 rounded-bl-[20px] shadow-lg">
                        -{discount}%
                    </div>
                </div>
            )}

            {/* Content Overlay */}
            <div className="absolute inset-x-0 bottom-0 p-8 z-20">
                <span className="text-[#FF8A00] text-[10px] font-bold uppercase tracking-widest mb-1 shadow-sm block">Restaurant</span>
                <h3 className="text-white font-semibold text-lg leading-tight group-hover:text-[#FF8A00] transition-colors">{title}</h3>
            </div>

            {/* Master Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
        </motion.div>
    );
};

interface CategoryCardProps {
    image: string;
    name: string;
    count?: number | string;
    bgColor?: string;
    onClick?: () => void;
    className?: string;
}

// Category Card (Square-ish with circular image)
export const CategoryCard = ({
    image,
    name,
    count = 21,
    bgColor = '#FFF9E5',
    onClick,
    className = ''
}: CategoryCardProps) => {
    return (
        <motion.div
            whileHover={{ y: -8 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={`flex flex-col w-full rounded-[15px] overflow-hidden cursor-pointer group shadow-sm hover:shadow-xl transition-all ${className}`}
        >
            {/* Image Container */}
            <div
                style={{ backgroundColor: bgColor }}
                className="aspect-square flex items-center justify-center p-3"
            >
                <div className="w-full h-full rounded-full flex items-center justify-center overflow-hidden">
                    <motion.img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                </div>
            </div>

            {/* Label Section */}
            <div className="bg-white p-3.5 transition-colors">
                <span className="text-sm font-black text-[#03081F] block mb-0.5 uppercase tracking-tight">{name}</span>
                <span className="text-[#FF8A00] text-[11px] font-black">{count} Restaurants</span>
            </div>
        </motion.div>
    );
};

interface MenuProductCardProps {
    image: string;
    name: string;
    description: string;
    price: number | string;
    originalPrice?: number | string;
    onAdd?: () => void;
    quantity?: number;
    onIncrement?: () => void;
    onDecrement?: () => void;
    isVeg?: boolean;
    isBestseller?: boolean;
    isSpicy?: boolean;
    customizable?: boolean;
    className?: string;
}

// Menu Product Card (Horizontal style for restaurant menu)
export const MenuProductCard = ({
    image,
    name,
    description,
    price,
    originalPrice,
    onAdd,
    quantity = 0,
    onIncrement,
    onDecrement,
    isVeg = true,
    isBestseller = false,
    isSpicy = false,
    customizable = false,
    className = ''
}: MenuProductCardProps) => {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className={`bg-white rounded-[20px] md:rounded-[24px] border border-gray-100 flex flex-col sm:flex-row p-4 md:p-5 gap-4 md:gap-5 relative group hover:shadow-xl hover:shadow-black/5 hover:border-gray-200 transition-all duration-300 ${className}`}
        >
            {/* Content Left (or Top on mobile) */}
            <div className="flex-1 flex flex-col min-w-0 order-2 sm:order-1">
                {/* Top badges */}
                <div className="flex items-center gap-2 mb-2 md:mb-3">
                    {/* Veg/Non-veg indicator */}
                    <div className={`w-4 h-4 md:w-5 md:h-5 border-2 rounded-[4px] flex items-center justify-center ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
                        <div className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                    </div>

                    {isBestseller && (
                        <span className="px-2 py-0.5 md:px-2.5 md:py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 border border-amber-200">
                            ★ Bestseller
                        </span>
                    )}

                    {isSpicy && (
                        <span className="px-1.5 py-0.5 md:px-2 md:py-1 rounded-full text-[9px] md:text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">
                            🌶️ Spicy
                        </span>
                    )}
                </div>

                {/* Name and description */}
                <div className="flex-1">
                    <h3 className="text-base md:text-lg font-bold text-[#1E1E1E] mb-1 leading-tight">{name}</h3>
                    <p className="text-xs md:text-sm text-gray-500 line-clamp-2 leading-relaxed mb-3">{description}</p>

                    {customizable && (
                        <p className="text-[10px] md:text-xs text-[#FF8A00] font-semibold mb-2">Customizable</p>
                    )}
                </div>

                {/* Price section */}
                <div className="flex items-center gap-2 mt-auto">
                    <span className="text-lg md:text-xl font-black text-[#1E1E1E]">₹{price}</span>
                    {originalPrice && (
                        <>
                            <span className="text-xs text-gray-400 line-through">₹{originalPrice}</span>
                            <span className="text-[10px] md:text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                {Math.round((1 - Number(price) / Number(originalPrice)) * 100)}% OFF
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* Image Right (or Top on mobile) */}
            <div className="w-full sm:w-[130px] h-[160px] sm:h-[130px] rounded-xl md:rounded-2xl overflow-hidden flex-shrink-0 relative bg-gradient-to-br from-gray-50 to-gray-100 order-1 sm:order-2">
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Add button overlaid on image */}
                <div className="absolute bottom-2 sm:-bottom-1 left-1/2 -translate-x-1/2 z-20">
                    {quantity > 0 ? (
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="flex items-center bg-white rounded-xl p-1 shadow-lg shadow-black/10 border border-gray-100"
                        >
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={onDecrement}
                                className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center hover:from-gray-100 hover:to-gray-200 transition-all"
                            >
                                <Minus size={12} className="text-[#03081F]" />
                            </motion.button>
                            <span className="font-bold min-w-[28px] md:min-w-[32px] text-center text-[#03081F] text-xs md:text-sm">{quantity}</span>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={onIncrement}
                                className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-[#FF8A00] to-[#FF6B00] rounded-lg flex items-center justify-center hover:from-[#FF7A00] hover:to-[#FF5B00] transition-all shadow-md shadow-[#FF8A00]/20"
                            >
                                <Plus size={12} className="text-white" />
                            </motion.button>
                        </motion.div>
                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onAdd}
                            className="px-4 md:px-6 py-1.5 md:py-2 bg-white rounded-xl border-2 border-[#03081F] font-bold text-xs md:text-sm text-[#03081F] hover:bg-[#03081F] hover:text-white shadow-lg shadow-black/10 transition-all duration-200 flex items-center gap-1"
                        >
                            ADD
                            <Plus size={14} className="ml-0.5" />
                        </motion.button>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default { RestaurantCard, DealCard, CategoryCard, MenuProductCard };
