import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Search, Edit2, Trash2, Eye, EyeOff, Upload,
    X, Save, Package, Tag, Image as ImageIcon,
    Layers, GripVertical, TrendingUp, RefreshCw
} from 'lucide-react';
import Button from '../../shared/Button';

interface MenuItem {
    id: number;
    name: string;
    category: string;
    price: number;
    description: string;
    image: string;
    available: boolean;
    veg: boolean;
    popular: boolean;
    isTiffin?: boolean;
    mealType?: 'Lunch' | 'Dinner' | 'Both';
    planType?: 'Daily' | 'Weekly' | 'Monthly';
    customizations?: Array<{ name: string; price: number }>;
}

const MenuManagement = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

    // Mock menu data
    const [menuItems, setMenuItems] = useState<MenuItem[]>([
        {
            id: 1,
            name: 'Cheese Burger',
            category: 'Burgers',
            price: 180,
            description: 'Juicy beef patty with melted cheese',
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop',
            available: true,
            veg: false,
            popular: true
        },
        {
            id: 2,
            name: 'Margherita Pizza',
            category: 'Pizza',
            price: 450,
            description: 'Classic tomato and mozzarella',
            image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=800&auto=format&fit=crop',
            available: true,
            veg: true,
            popular: true
        },
        {
            id: 3,
            name: 'Paneer Tikka',
            category: 'Starters',
            price: 320,
            description: 'Grilled cottage cheese with spices',
            image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?q=80&w=800&auto=format&fit=crop',
            available: true,
            veg: true,
            popular: false
        },
        {
            id: 4,
            name: 'Chicken Biryani',
            category: 'Main Course',
            price: 300,
            description: 'Aromatic rice with tender chicken',
            image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=800&auto=format&fit=crop',
            available: false,
            veg: false,
            popular: true
        },
        {
            id: 5,
            name: 'Garlic Bread',
            category: 'Sides',
            price: 120,
            description: 'Toasted bread with garlic butter',
            image: 'https://images.unsplash.com/photo-1619535860434-cf9b902a0a14?q=80&w=800&auto=format&fit=crop',
            available: true,
            veg: true,
            popular: false
        }
    ]);

    const [categories] = useState(['Burgers', 'Pizza', 'Starters', 'Main Course', 'Tiffin Plans', 'Sides', 'Beverages', 'Desserts']);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    const filteredItems = menuItems.filter(item => {
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const toggleAvailability = (id: number) => {
        setMenuItems(items =>
            items.map(item =>
                item.id === id ? { ...item, available: !item.available } : item
            )
        );
    };

    const deleteItem = (id: number) => {
        if (confirm('Are you sure you want to delete this item?')) {
            setMenuItems(items => items.filter(item => item.id !== id));
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">Menu <span className="text-primary font-bold">Editor</span></h1>
                    <p className="text-slate-500 text-[10px] md:text-xs font-semibold uppercase tracking-widest border-l-2 border-primary pl-3">Manage your restaurant menu and items</p>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                    <Button
                        variant="secondary"
                        className="flex items-center gap-3 px-6 py-4 rounded-2xl h-14 md:h-16 group flex-1 md:flex-none"
                        onClick={() => setIsCategoryModalOpen(true)}
                    >
                        <Layers size={18} />
                        <span className="font-semibold text-[9px] uppercase tracking-[0.2em]">Manage Categories</span>
                    </Button>
                    <Button
                        variant="primary"
                        className="flex items-center gap-3 px-8 py-4 shadow-2xl shadow-primary/30 rounded-2xl h-14 md:h-16 group flex-[2] md:flex-none"
                        onClick={() => setIsAddModalOpen(true)}
                    >
                        <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                        <span className="font-semibold text-[10px] md:text-xs uppercase tracking-[0.2em]">Add New Item</span>
                    </Button>
                </div>
            </header>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {[
                    { label: 'Total Items', value: menuItems.length, color: 'text-slate-900', bg: 'bg-white' },
                    { label: 'Available', value: menuItems.filter(i => i.available).length, color: 'text-emerald-600', bg: 'bg-emerald-50/30' },
                    { label: 'Out of Stock', value: menuItems.filter(i => !i.available).length, color: 'text-orange-600', bg: 'bg-orange-50/30' },
                    { label: 'Popular', value: menuItems.filter(i => i.popular).length, color: 'text-primary', bg: 'bg-primary/5' }
                ].map((stat, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className={`${stat.bg} rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm transition-all hover:shadow-md group`}
                    >
                        <p className="text-slate-500 text-[8px] font-semibold uppercase tracking-widest mb-2 opacity-70">{stat.label}</p>
                        <p className={`text-2xl md:text-3xl font-semibold tracking-tight ${stat.color}`}>{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-6">
                {/* Search */}
                <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search menu items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-14 pr-6 py-5 bg-white border border-slate-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary font-semibold text-xs uppercase tracking-widest placeholder:text-slate-300 shadow-sm"
                    />
                </div>

                {/* Category Filter */}
                <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4 mask-fade-right">
                    {['all', ...categories].map((category) => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`px-8 py-3.5 rounded-2xl text-[9px] font-semibold uppercase tracking-[0.2em] whitespace-nowrap transition-all border ${selectedCategory === category
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/20'
                                : 'bg-white text-slate-500 border-slate-100 hover:text-slate-900 hover:border-slate-300'
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
                <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.05 }}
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
                                    <span className={`px-4 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] rounded-xl shadow-lg ${item.veg ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-rose-500 text-white shadow-rose-500/20'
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
                                        <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tighter truncate group-hover:text-primary transition-colors leading-tight">{item.name}</h3>
                                        <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1 opacity-60">{item.category}</p>
                                    </div>
                                    <p className="text-3xl font-semibold text-slate-900 tracking-tighter">₹{item.price}</p>
                                </div>
                                <p className="text-slate-500 text-xs font-medium leading-relaxed mb-8 line-clamp-2">{item.description}</p>

                                {/* Actions */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => toggleAvailability(item.id)}
                                        className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-[10px] font-semibold uppercase tracking-widest transition-all shadow-sm ${item.available
                                            ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white ring-1 ring-inset ring-emerald-500/10'
                                            : 'bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white ring-1 ring-inset ring-rose-500/10'
                                            }`}
                                    >
                                        {item.available ? <Eye size={16} /> : <EyeOff size={16} />}
                                        {item.available ? 'In Stock' : 'Out of Stock'}
                                    </button>
                                    <button
                                        onClick={() => setEditingItem(item)}
                                        className="w-14 h-14 flex items-center justify-center bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all ring-1 ring-inset ring-slate-200/50"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        onClick={() => deleteItem(item.id)}
                                        className="w-14 h-14 flex items-center justify-center bg-rose-50 text-rose-400 rounded-2xl hover:bg-rose-500 hover:text-white transition-all ring-1 ring-inset ring-rose-500/10"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredItems.length === 0 && (
                <div className="bg-white rounded-[3rem] p-16 text-center border border-slate-100 shadow-sm">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <Package className="text-slate-300" size={32} />
                    </div>
                    <h3 className="text-2xl font-semibold text-slate-900 uppercase tracking-tight mb-2">No items found</h3>
                    <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest max-w-xs mx-auto">Try adjusting your filters or add a new item to the menu.</p>
                </div>
            )}

            {/* Add/Edit Modal */}
            <AddEditModal
                isOpen={isAddModalOpen || editingItem !== null}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditingItem(null);
                }}
                item={editingItem}
                onSave={(item) => {
                    if (editingItem) {
                        setMenuItems(items =>
                            items.map(i => i.id === item.id ? item : i)
                        );
                    } else {
                        setMenuItems(items => [...items, { ...item, id: Date.now() }]);
                    }
                    setIsAddModalOpen(false);
                    setEditingItem(null);
                }}
                categories={categories}
            />

            {/* Category Management Modal */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[2.5rem] max-w-md w-full shadow-2xl overflow-hidden"
                    >
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <h2 className="text-xl font-bold uppercase tracking-tight">Manage Categories</h2>
                            <button onClick={() => setIsCategoryModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8 space-y-4">
                            {categories.map((cat) => (
                                <div key={cat} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <GripVertical size={16} className="text-slate-300 cursor-move" />
                                    <span className="flex-1 text-xs font-semibold uppercase tracking-widest">{cat}</span>
                                    <button className="text-slate-400 hover:text-red-500 transition-colors">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                            <Button variant="ghost" className="w-full h-12 rounded-xl text-[10px] uppercase font-semibold tracking-widest border-2 border-dashed border-slate-200 hover:border-primary hover:text-primary">
                                <Plus size={16} className="mr-2" /> Add New Category
                            </Button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

// Add/Edit Modal Component
interface AddEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: MenuItem | null;
    onSave: (item: MenuItem) => void;
    categories: string[];
}

const AddEditModal: React.FC<AddEditModalProps> = ({ isOpen, onClose, item, onSave, categories }) => {
    const [formData, setFormData] = useState<Partial<MenuItem>>(item || {
        name: '',
        category: 'Burgers',
        price: 0,
        description: '',
        image: '',
        available: true,
        veg: true,
        popular: false,
        isTiffin: false,
        mealType: 'Lunch',
        planType: 'Daily',
        customizations: []
    });

    React.useEffect(() => {
        if (item) setFormData({ ...item, customizations: item.customizations || [] });
        else setFormData({
            name: '',
            category: 'Burgers',
            price: 0,
            description: '',
            image: '',
            available: true,
            veg: true,
            popular: false,
            isTiffin: false,
            mealType: 'Lunch',
            planType: 'Daily',
            customizations: []
        });
    }, [item, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as MenuItem);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white rounded-[2.5rem] max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            >
                <div className="p-6 md:p-10 border-b border-slate-50 flex items-center justify-between bg-white shrink-0">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 uppercase tracking-tight">
                            {item ? 'Edit' : 'Add'} <span className="text-primary">Item</span>
                        </h2>
                        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">Configure item details and pricing</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-12 h-12 rounded-2xl bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors border border-slate-100"
                    >
                        <X size={20} className="text-slate-900" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-6 md:space-y-8 overflow-y-auto no-scrollbar">
                    {/* Name */}
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Item Name *</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm placeholder:text-slate-300 transition-all"
                            placeholder="e.g., Classic Cheese Burger"
                        />
                    </div>

                    {/* Category & Price */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Category *</label>
                            <select
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm appearance-none transition-all"
                            >
                                {categories.map((cat: string) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Price (₹) *</label>
                            <div className="relative">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 font-semibold text-slate-400">₹</span>
                                <input
                                    type="number"
                                    required
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                                    className="w-full pl-12 pr-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    placeholder="180"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Item Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm resize-none transition-all placeholder:text-slate-300"
                            placeholder="Describe the item ingredients, weight, and allergens..."
                        />
                    </div>

                    {/* Image Upload Mock */}
                    <div className="space-y-4">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Item Image</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="relative group/img h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer overflow-hidden">
                                {formData.image ? (
                                    <>
                                        <img src={formData.image} className="absolute inset-0 w-full h-full object-cover group-hover/img:scale-110 transition-transform opacity-40" />
                                        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                            <div className="flex flex-col items-center gap-1.5">
                                                <RefreshCw size={20} className="text-white drop-shadow-md" />
                                                <span className="text-[9px] font-semibold uppercase tracking-widest text-white drop-shadow-md">Change Photo</span>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm border border-slate-100 group-hover/img:text-primary transition-colors">
                                            <Upload size={20} className="text-slate-300 group-hover/img:text-primary" />
                                        </div>
                                        <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400 group-hover/img:text-primary">Click to Upload</span>
                                    </>
                                )}
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Image URL</label>
                                <div className="relative">
                                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                                    <input
                                        type="text"
                                        value={formData.image}
                                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-xs transition-all"
                                        placeholder="https://images.unsplash.com/..."
                                    />
                                </div>
                                <p className="text-[9px] font-medium text-slate-400">Preferred: High-res JPG/PNG (16:9 ratio)</p>
                            </div>
                        </div>
                    </div>

                    {/* Customizations Section */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Customizations / Add-ons</label>
                            <button
                                type="button"
                                className="text-[10px] font-semibold text-primary uppercase tracking-widest flex items-center gap-1.5 hover:underline"
                                onClick={() => setFormData({
                                    ...formData,
                                    customizations: [...(formData.customizations || []), { name: '', price: 0 }]
                                })}
                            >
                                <Plus size={14} /> Add Option
                            </button>
                        </div>
                        <div className="space-y-3">
                            {(formData.customizations || []).map((custom: { name: string; price: number }, idx: number) => (
                                <div key={idx} className="flex gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 items-center animate-in slide-in-from-top-2">
                                    <input
                                        placeholder="Add-on Name (e.g. Extra Cheese)"
                                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-bold uppercase tracking-tight placeholder:text-slate-300"
                                        value={custom.name}
                                        onChange={(e) => {
                                            const newCust = [...(formData.customizations || [])];
                                            newCust[idx].name = e.target.value;
                                            setFormData({ ...formData, customizations: newCust });
                                        }}
                                    />
                                    <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                                        <span className="text-slate-400 font-bold text-xs">₹</span>
                                        <input
                                            type="number"
                                            className="w-16 bg-transparent border-none focus:ring-0 text-sm font-semibold placeholder:text-slate-300"
                                            value={custom.price}
                                            onChange={(e) => {
                                                const newCust = [...(formData.customizations || [])];
                                                newCust[idx].price = parseInt(e.target.value) || 0;
                                                setFormData({ ...formData, customizations: newCust });
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const newCust = (formData.customizations || []).filter((_: any, i: number) => i !== idx);
                                                setFormData({ ...formData, customizations: newCust });
                                            }}
                                            className="text-slate-300 hover:text-red-500 transition-colors p-1"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {(!formData.customizations || formData.customizations.length === 0) && (
                                <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-2xl">
                                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">No add-ons configured</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { key: 'veg' as keyof MenuItem, label: 'Vegetarian', icon: Tag },
                            { key: 'popular' as keyof MenuItem, label: 'Trending', icon: TrendingUp },
                            { key: 'isTiffin' as keyof MenuItem, label: 'Tiffin Plan', icon: Package },
                            { key: 'available' as keyof MenuItem, label: 'In Stock', icon: Eye }
                        ].map((item) => (
                            <label key={item.key} className="flex items-center gap-4 p-5 bg-slate-50 rounded-[2rem] border border-slate-100 cursor-pointer hover:bg-slate-100 transition-all ring-4 ring-white">
                                <div className="relative shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={!!formData[item.key as keyof MenuItem]}
                                        onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-10 h-6 bg-slate-200 rounded-full peer-checked:bg-primary transition-colors"></div>
                                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                                </div>
                                <span className="text-[10px] font-semibold text-slate-900 uppercase tracking-widest leading-none">{item.label}</span>
                            </label>
                        ))}
                    </div>

                    {/* Tiffin Specific Fields */}
                    {formData.isTiffin && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 bg-primary/5 rounded-[2.5rem] border border-primary/10"
                        >
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-primary uppercase tracking-widest ml-1">Meal Type</label>
                                <select
                                    value={formData.mealType}
                                    onChange={(e) => setFormData({ ...formData, mealType: e.target.value as any })}
                                    className="w-full px-6 py-4 bg-white border border-primary/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 font-bold text-sm appearance-none transition-all"
                                >
                                    <option value="Lunch">Lunch Only</option>
                                    <option value="Dinner">Dinner Only</option>
                                    <option value="Both">Lunch & Dinner</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-primary uppercase tracking-widest ml-1">Plan Duration</label>
                                <select
                                    value={formData.planType}
                                    onChange={(e) => setFormData({ ...formData, planType: e.target.value as any })}
                                    className="w-full px-6 py-4 bg-white border border-primary/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 font-bold text-sm appearance-none transition-all"
                                >
                                    <option value="Daily">Daily Plan</option>
                                    <option value="Weekly">Weekly Subscription</option>
                                    <option value="Monthly">Monthly Subscription</option>
                                </select>
                            </div>
                        </motion.div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-6 shrink-0">
                        <Button
                            type="button"
                            variant="secondary"
                            className="flex-1 h-14 rounded-2xl font-semibold text-[10px] uppercase tracking-widest border-slate-100"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            className="flex-[2] h-14 rounded-2xl font-semibold text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
                        >
                            <Save size={18} />
                            {item ? 'Save Changes' : 'Add Item'}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div >
    );
};

export default MenuManagement;
