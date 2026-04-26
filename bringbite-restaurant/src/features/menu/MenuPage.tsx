import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Plus, Layers, X, GripVertical, Upload, Save, Package, Tag, 
    TrendingUp, Eye, RefreshCw, Image as ImageIcon
} from 'lucide-react';
import Button from '../../shared/Button';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchMenuItems,
    fetchCategories,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem as deleteMenuItemAction,
    toggleMenuItemAvailability,
    createCategory,
    uploadImage,
} from '../../store/slices/menuSlice';
import MenuStats from './components/MenuStats';
import MenuFilters from './components/MenuFilters';
import MenuItemsGrid from './components/MenuItemsGrid';

interface MenuItem {
    id: string;
    name: string;
    category?: { id: string; name: string };
    categoryId: string;
    price: number;
    description: string;
    image: string;
    available: boolean;
    veg: boolean;
    popular: boolean;
    isTiffin?: boolean;
    mealType?: 'LUNCH' | 'DINNER' | 'BOTH';
    planType?: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    customizations?: Array<{ id?: string; name: string; price: number; status?: string }>;
}

const MenuManagement = () => {
    const dispatch = useAppDispatch();
    const { items, categories, loading, error } = useAppSelector(state => state.menu);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');

    // Fetch data on mount
    useEffect(() => {
        dispatch(fetchMenuItems());
        dispatch(fetchCategories());
    }, [dispatch]);

    const filteredItems = items.filter(item => {
        const matchesCategory = selectedCategory === 'all' || item.category?.name === selectedCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const toggleAvailability = async (id: string) => {
        await dispatch(toggleMenuItemAvailability(id));
    };

    const deleteItem = async (id: string) => {
        if (confirm('Are you sure you want to delete this item?')) {
            await dispatch(deleteMenuItemAction(id));
        }
    };

    const handleAddCategory = async () => {
        if (newCategoryName.trim()) {
            const result = await dispatch(createCategory({ name: newCategoryName.trim() }));
            
            if (result.meta.requestStatus === 'fulfilled') {
                setNewCategoryName('');
                setIsAddCategoryModalOpen(false);
                dispatch(fetchCategories());
            }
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
            <MenuStats stats={[
                { label: 'Total Items', value: items.length, color: 'text-slate-900', bg: 'bg-white' },
                { label: 'Available', value: items.filter(i => i.available).length, color: 'text-emerald-600', bg: 'bg-emerald-50/30' },
                { label: 'Out of Stock', value: items.filter(i => !i.available).length, color: 'text-orange-600', bg: 'bg-orange-50/30' },
                { label: 'Categories', value: categories.length, color: 'text-primary', bg: 'bg-primary/5' }
            ]} />

            {/* Filters */}
            <MenuFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                categories={categories.map(c => c.name)}
            />

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <p className="mt-4 text-slate-500 text-sm font-semibold">Loading menu...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600 font-semibold">{error}</p>
                </div>
            )}

            {/* Menu Items Grid */}
            {!loading && !error && (
                <MenuItemsGrid
                    items={filteredItems.map(item => ({
                        id: item.id,
                        name: item.name,
                        category: item.category,
                        price: item.price,
                        description: item.description,
                        image: item.image,
                        available: item.available,
                        veg: item.veg,
                        popular: item.popular
                    }))}
                    onToggleAvailability={toggleAvailability}
                    onEdit={(item) => {
                        const fullItem = filteredItems.find(i => i.id === item.id);
                        if (fullItem) setEditingItem(fullItem);
                    }}
                    onDelete={deleteItem}
                />
            )}

            {/* Add/Edit Modal */}
            <AddEditModal
                isOpen={isAddModalOpen || editingItem !== null}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditingItem(null);
                }}
                item={editingItem}
                onSave={async (item) => {
                    console.log('Saving item:', item);
                    if (editingItem) {
                        const result = await dispatch(updateMenuItem({ id: item.id, data: item as any }));
                        console.log('Update result:', result);
                    } else {
                        const result = await dispatch(createMenuItem(item as any));
                        console.log('Create result:', result);
                    }
                    setIsAddModalOpen(false);
                    setEditingItem(null);
                    dispatch(fetchMenuItems());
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
                        <div className="p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                            {categories.map((cat) => (
                                <div key={cat.id} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <GripVertical size={16} className="text-slate-300 cursor-move" />
                                    <span className="flex-1 text-xs font-semibold uppercase tracking-widest">{cat.name}</span>
                                </div>
                            ))}
                            <Button 
                                variant="ghost" 
                                className="w-full h-12 rounded-xl text-[10px] uppercase font-semibold tracking-widest border-2 border-dashed border-slate-200 hover:border-primary hover:text-primary"
                                onClick={() => setIsAddCategoryModalOpen(true)}
                            >
                                <Plus size={16} className="mr-2" /> Add New Category
                            </Button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Add Category Modal */}
            {isAddCategoryModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[2.5rem] max-w-md w-full shadow-2xl overflow-hidden"
                    >
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                            <h2 className="text-xl font-bold uppercase tracking-tight">Add Category</h2>
                            <button onClick={() => {
                                setIsAddCategoryModalOpen(false);
                                setNewCategoryName('');
                            }} className="p-2 hover:bg-slate-50 rounded-xl">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                                    Category Name *
                                </label>
                                <input
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    placeholder="e.g., Desserts, Beverages"
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm placeholder:text-slate-300 transition-all"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleAddCategory();
                                        }
                                    }}
                                />
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    className="flex-1 h-12 rounded-xl"
                                    onClick={() => {
                                        setIsAddCategoryModalOpen(false);
                                        setNewCategoryName('');
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    className="flex-1 h-12 rounded-xl"
                                    onClick={handleAddCategory}
                                    disabled={!newCategoryName.trim()}
                                >
                                    Add Category
                                </Button>
                            </div>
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
    categories: Array<{ id: string; name: string }>;
}

const AddEditModal: React.FC<AddEditModalProps> = ({ isOpen, onClose, item, onSave, categories }) => {
    const dispatch = useAppDispatch();
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState<any>(item || {
        name: '',
        categoryId: '',
        price: 0,
        description: '',
        image: '',
        available: true,
        veg: true,
        popular: false,
        isTiffin: false,
        mealType: 'LUNCH',
        planType: 'DAILY',
        customizations: []
    });

    React.useEffect(() => {
        if (item) {
            setFormData({ 
                ...item, 
                categoryId: item.categoryId || item.category?.id || '',
                customizations: (item as any).menu_customizations || item.customizations || [] 
            });
        } else {
            setFormData({
                name: '',
                categoryId: '',
                price: 0,
                description: '',
                image: '',
                available: true,
                veg: true,
                popular: false,
                isTiffin: false,
                mealType: 'LUNCH',
                planType: 'DAILY',
                customizations: []
            });
        }
    }, [item, isOpen, categories]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as MenuItem);
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const result = await dispatch(uploadImage(file) as any);
            if (result.payload?.url) {
                const imageUrl = `http://localhost:5000${result.payload.url}`;
                setFormData({ ...formData, image: imageUrl });
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            alert('Failed to upload image');
        } finally {
            setUploading(false);
        }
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
                                required
                                value={formData.categoryId}
                                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm appearance-none transition-all"
                            >
                                <option value="">Select Category</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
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

                    {/* Image Upload */}
                    <div className="space-y-4">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Item Image</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <label htmlFor="image-upload" className="relative group/img h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer overflow-hidden">
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    disabled={uploading}
                                />
                                {uploading ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                        <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">Uploading...</span>
                                    </div>
                                ) : formData.image ? (
                                    <>
                                        <img src={formData.image} className="absolute inset-0 w-full h-full object-cover group-hover/img:scale-110 transition-transform opacity-40" alt="Preview" />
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
                            </label>
                            <div className="space-y-2">
                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Or paste Image URL</label>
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
                            {(formData.customizations || []).map((custom: { id?: string; name: string; price: number; status?: string }, idx: number) => (
                                <div key={idx} className="flex gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 items-center animate-in slide-in-from-top-2">
                                    <div className="flex-1">
                                        <input
                                            placeholder="Add-on Name (e.g. Extra Cheese)"
                                            className="w-full bg-transparent border-none focus:ring-0 text-sm font-bold uppercase tracking-tight placeholder:text-slate-300 p-0 disabled:text-slate-500"
                                            value={custom.name}
                                            disabled={!!custom.id}
                                            onChange={(e) => {
                                                const newCust = [...(formData.customizations || [])];
                                                newCust[idx].name = e.target.value;
                                                setFormData({ ...formData, customizations: newCust });
                                            }}
                                        />
                                        {custom.status && (
                                            <span className={`inline-block mt-2 text-[8px] font-bold px-2 py-0.5 rounded-md uppercase tracking-widest ${
                                                custom.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-600' :
                                                custom.status === 'REJECTED' ? 'bg-rose-100 text-rose-600' :
                                                'bg-amber-100 text-amber-600'
                                            }`}>
                                                {custom.status}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                                        <span className="text-slate-400 font-bold text-xs">₹</span>
                                        <input
                                            type="number"
                                            className="w-16 bg-transparent border-none focus:ring-0 text-sm font-semibold placeholder:text-slate-300 p-0 disabled:text-slate-500"
                                            value={custom.price}
                                            disabled={!!custom.id}
                                            onChange={(e) => {
                                                const newCust = [...(formData.customizations || [])];
                                                newCust[idx].price = parseInt(e.target.value) || 0;
                                                setFormData({ ...formData, customizations: newCust });
                                            }}
                                        />
                                        <button
                                            type="button"
                                            disabled={!!custom.id}
                                            onClick={() => {
                                                const newCust = (formData.customizations || []).filter((_: any, i: number) => i !== idx);
                                                setFormData({ ...formData, customizations: newCust });
                                            }}
                                            className={`transition-colors p-1 ${custom.id ? 'text-slate-200 cursor-not-allowed' : 'text-slate-300 hover:text-red-500'}`}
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
                                    <option value="LUNCH">Lunch Only</option>
                                    <option value="DINNER">Dinner Only</option>
                                    <option value="BOTH">Lunch & Dinner</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black text-primary uppercase tracking-widest ml-1">Plan Duration</label>
                                <select
                                    value={formData.planType}
                                    onChange={(e) => setFormData({ ...formData, planType: e.target.value as any })}
                                    className="w-full px-6 py-4 bg-white border border-primary/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 font-bold text-sm appearance-none transition-all"
                                >
                                    <option value="DAILY">Daily Plan</option>
                                    <option value="WEEKLY">Weekly Subscription</option>
                                    <option value="MONTHLY">Monthly Subscription</option>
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
