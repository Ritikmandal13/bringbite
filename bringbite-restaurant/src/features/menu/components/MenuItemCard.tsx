import { motion } from 'framer-motion';
import { Edit2, Trash2, Eye, EyeOff } from 'lucide-react';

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

interface MenuItemCardProps {
    item: MenuItem;
    index: number;
    onToggleAvailability: (id: string) => void;
    onEdit: (item: MenuItem) => void;
    onDelete: (id: string) => void;
}

const MenuItemCard = ({
    item,
    index,
    onToggleAvailability,
    onEdit,
    onDelete
}: MenuItemCardProps) => {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            className="bg-white rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group"
        >
            {/* Image */}
            <div className="relative h-56 md:h-64 bg-slate-100 overflow-hidden">
                <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-5 left-5 flex gap-2.5">
                    {item.popular && (
                        <span className="px-4 py-1.5 bg-primary text-white text-[9px] font-semibold uppercase tracking-[0.2em] rounded-xl shadow-lg shadow-primary/30">
                            Popular
                        </span>
                    )}
                    <span className={`px-4 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] rounded-xl shadow-lg ${
                        item.veg 
                            ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                            : 'bg-rose-500 text-white shadow-rose-500/20'
                    }`}>
                        {item.veg ? 'Veg' : 'Meat'}
                    </span>
                </div>
                {!item.available && (
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-6 text-center">
                        <span className="px-6 py-3 bg-white text-slate-900 font-semibold text-xs uppercase tracking-[0.2em] rounded-2xl shadow-2xl">
                            Temporarily <br /> Unavailable
                        </span>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-8 md:p-10">
                <div className="flex items-start justify-between gap-6 mb-4">
                    <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tighter truncate group-hover:text-primary transition-colors leading-tight">
                            {item.name}
                        </h3>
                        <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1 opacity-60">
                            {item.category?.name || 'Uncategorized'}
                        </p>
                    </div>
                    <p className="text-3xl font-semibold text-slate-900 tracking-tighter">
                        ₹{item.price}
                    </p>
                </div>
                <p className="text-slate-500 text-xs font-medium leading-relaxed mb-8 line-clamp-2">
                    {item.description}
                </p>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={() => onToggleAvailability(item.id)}
                        className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-[10px] font-semibold uppercase tracking-widest transition-all shadow-sm ${
                            item.available
                                ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white ring-1 ring-inset ring-emerald-500/10'
                                : 'bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white ring-1 ring-inset ring-rose-500/10'
                        }`}
                    >
                        {item.available ? <Eye size={16} /> : <EyeOff size={16} />}
                        {item.available ? 'In Stock' : 'Out of Stock'}
                    </button>
                    <button
                        onClick={() => onEdit(item)}
                        className="w-14 h-14 flex items-center justify-center bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all ring-1 ring-inset ring-slate-200/50"
                    >
                        <Edit2 size={18} />
                    </button>
                    <button
                        onClick={() => onDelete(item.id)}
                        className="w-14 h-14 flex items-center justify-center bg-rose-50 text-rose-400 rounded-2xl hover:bg-rose-500 hover:text-white transition-all ring-1 ring-inset ring-rose-500/10"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default MenuItemCard;
