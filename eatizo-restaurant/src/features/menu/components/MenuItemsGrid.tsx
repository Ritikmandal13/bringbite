import { AnimatePresence } from 'framer-motion';
import { Package } from 'lucide-react';
import MenuItemCard from './MenuItemCard';

interface MenuItem {
    id: string;
    name: string;
    category?: { id: string; name: string };
    price: number;
    description: string;
    image: string;
    available: boolean;
    veg: boolean;
    popular: boolean;
}

interface MenuItemsGridProps {
    items: MenuItem[];
    onToggleAvailability: (id: string) => void;
    onEdit: (item: MenuItem) => void;
    onDelete: (id: string) => void;
}

const MenuItemsGrid = ({
    items,
    onToggleAvailability,
    onEdit,
    onDelete
}: MenuItemsGridProps) => {
    if (items.length === 0) {
        return (
            <div className="bg-white rounded-[3rem] p-16 text-center border border-slate-100 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Package className="text-slate-300" size={32} />
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 uppercase tracking-tight mb-2">
                    No items found
                </h3>
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest max-w-xs mx-auto">
                    Try adjusting your filters or add a new item to the menu.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            <AnimatePresence mode="popLayout">
                {items.map((item, idx) => (
                    <MenuItemCard
                        key={item.id}
                        item={item}
                        index={idx}
                        onToggleAvailability={onToggleAvailability}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default MenuItemsGrid;
