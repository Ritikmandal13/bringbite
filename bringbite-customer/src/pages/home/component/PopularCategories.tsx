import { useRef } from 'react';
import { motion } from 'framer-motion';
import { CategoryCard } from "../../../components/ui/component/Card";
import { categories as defaultCategories } from "../../../data/mockData";

import { Category } from "../../../types";

interface PopularCategoriesProps {
    categories?: Category[];
    onCategoryClick?: (category: Category) => void;
}

const PopularCategories = ({ categories, onCategoryClick }: PopularCategoriesProps) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const displayCategories = categories || defaultCategories;

    return (
        <section className="py-10 md:py-12 bg-white px-4">
            <div className="max-w-[1400px] mx-auto">
                {/* Header Section - Matches Image Style */}
                <div className="flex flex-col mb-8 md:mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-1 bg-[#FF8A00] rounded-full"></div>
                        <span className="text-[#FF8A00] text-[13px] font-black uppercase tracking-[0.3em]">Browse Our</span>
                    </div>
                    <h2 className="text-4xl md:text-[56px] font-black tracking-tight leading-none text-[#03081F]">
                        Popular <span className="text-[#FF8A00]">Categories</span>
                    </h2>
                </div>

                {/* Categories Grid - 2 columns on mobile, 6 on large screens */}
                <div
                    ref={scrollRef}
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-8"
                >
                    {displayCategories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <CategoryCard
                                image={category.image}
                                name={category.name}
                                count={category.restaurants}
                                bgColor={category.bgColor}
                                onClick={() => onCategoryClick?.(category)}
                                className="border border-gray-100/50"
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default PopularCategories;
