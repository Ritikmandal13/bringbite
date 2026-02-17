import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    ShoppingBag,
    Store,
    Users,
    Bike,
    BarChart3,
    Settings,
    Bell,
    Search,
    ChevronDown,
    ChevronRight,
    Menu,
    X,
    LogOut,
    PieChart,
    Truck,
    MapPin,
    Megaphone,
    Globe,
    Utensils,
    Layers,
    History,
    FileText,
    ShieldCheck,
    Briefcase,
    Zap,
    CreditCard,
    Headphones,
    Smartphone,
    Download,
    Activity
} from 'lucide-react';

import AdminDashboard from './components/AdminDashboard';
import RestaurantManagement from './components/RestaurantManagement';
import OrderManagement from './components/OrderManagement';
import DeliveryFleet from './components/DeliveryFleet';
import ZoneSetup from './components/ZoneSetup';
import CategoryManagement from './components/CategoryManagement';
import POSManagement from './components/POSManagement';
import UserManagement from './components/UserManagement';
import FinancialReports from './components/FinancialReports';
import Promotions from './components/Promotions';
import SystemSettings from './components/SystemSettings';
import AddRestaurant from './components/AddRestaurant';
import NewJoinRequests from './components/NewJoinRequests';
import SubCategories from './components/SubCategories';
import BulkImport from './components/BulkImport';
import AddFood from './components/AddFood';
import FoodList from './components/FoodList';
import FoodReviews from './components/FoodReviews';
import Addons from './components/Addons';
import Cuisines from './components/Cuisines';
import RefundRequests from './components/RefundRequests';
import DispatchManagement from './components/DispatchManagement';
import WalletManagement from './components/WalletManagement';
import Coupons from './components/Coupons';
import Banners from './components/Banners';
import FoodReports from './components/FoodReports';
import Disbursements from './components/Disbursements';
import ThirdPartyConfig from './components/ThirdPartyConfig';
import Support from './components/Support';
import AdminLogin from './components/AdminLogin';

const SidebarItem = ({ item, isActive, isCollapsed }) => {
    const [isOpen, setIsOpen] = useState(false);
    const hasSubItems = item.subItems && item.subItems.length > 0;

    return (
        <li className="list-none">
            {hasSubItems ? (
                <div className="mb-1">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors relative group ${isActive || isOpen ? 'text-white bg-white/8' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                            }`}
                        title={isCollapsed ? item.label : ''}
                    >
                        <div className="flex items-center gap-2.5">
                            <item.icon size={18} className={isActive || isOpen ? 'text-primary' : 'text-slate-500'} />
                            {!isCollapsed && <span>{item.label}</span>}
                        </div>
                        {!isCollapsed && (
                            <ChevronDown
                                size={14}
                                className={`transition-transform duration-200 text-slate-500 ${isOpen ? 'rotate-180' : ''}`}
                            />
                        )}
                        {isCollapsed && (
                            <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                                {item.label}
                            </div>
                        )}
                    </button>
                    <AnimatePresence>
                        {isOpen && !isCollapsed && (
                            <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="mt-1 ml-4 space-y-1"
                            >
                                {item.subItems.map((sub) => (
                                    <li key={sub.path}>
                                        <Link
                                            to={sub.path}
                                            className={`block px-3 py-1.5 text-sm transition-colors rounded-md ${window.location.pathname === sub.path ? 'text-primary bg-primary/10' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                                }`}
                                        >
                                            {sub.label}
                                        </Link>
                                    </li>
                                ))}
                            </motion.ul>
                        )}
                    </AnimatePresence>
                </div>
            ) : (
                <Link
                    to={item.path}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-0.5 relative group ${isActive
                        ? 'bg-white/8 text-white'
                        : 'hover:bg-white/5 hover:text-slate-200 text-slate-400'
                        }`}
                    title={isCollapsed ? item.label : ''}
                >
                    <item.icon size={18} className={isActive ? 'text-primary' : 'text-slate-500'} />
                    {!isCollapsed && <span>{item.label}</span>}
                    {isCollapsed && (
                        <div className="absolute left-full ml-2 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-lg">
                            {item.label}
                        </div>
                    )}
                </Link>
            )}
        </li>
    );
};

const AdminPlatform = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        // Set initial sidebar state based on screen width
        setSidebarOpen(window.innerWidth >= 1024);

        const auth = localStorage.getItem('admin_authenticated');
        if (auth === 'true') {
            setIsAuthenticated(true);
        }
        setIsLoading(false);

        // Simple handle resize to manage sidebar on window change
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setSidebarOpen(false);
            } else {
                setSidebarOpen(true);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleLogin = () => {
        setIsAuthenticated(true);
        localStorage.setItem('admin_authenticated', 'true');
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('admin_authenticated');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0B1120] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <AdminLogin onLogin={handleLogin} />;
    }

    const menuGroups = [
        {
            title: "Admin Panel",
            items: [
                { path: "/admin", icon: LayoutDashboard, label: "Dashboard" },
                { path: "/admin/pos", icon: ShoppingBag, label: "Point of Sale (POS)" }
            ]
        },
        {
            title: "Food Management",
            items: [
                {
                    label: "Categories",
                    icon: Layers,
                    subItems: [
                        { label: "Category List", path: "/admin/categories" },
                        { label: "Sub Categories", path: "/admin/sub-categories" },
                        { label: "Bulk Import", path: "/admin/bulk-import" }
                    ]
                },
                {
                    label: "Foods",
                    icon: Utensils,
                    subItems: [
                        { label: "Add New Food", path: "/admin/add-food" },
                        { label: "Food List", path: "/admin/food-list" },
                        { label: "Reviews", path: "/admin/food-reviews" }
                    ]
                },
                { path: "/admin/addons", icon: Zap, label: "Addons" }
            ]
        },
        {
            title: "Restaurant Management",
            items: [
                { path: "/admin/zones", icon: MapPin, label: "Zone Setup" },
                { path: "/admin/cuisines", icon: Utensils, label: "Cuisines" },
                {
                    label: "Restaurants",
                    icon: Store,
                    subItems: [
                        { label: "Add Restaurant", path: "/admin/add-restaurant" },
                        { label: "Restaurant List", path: "/admin/restaurants" },
                        { label: "New Join Requests", path: "/admin/join-requests" }
                    ]
                }
            ]
        },
        {
            title: "Order Management",
            items: [
                { path: "/admin/orders", icon: Truck, label: "All Orders" },
                { path: "/admin/refunds", icon: History, label: "Refund Requests" },
                { path: "/admin/dispatch", icon: Briefcase, label: "Dispatch Management" }
            ]
        },
        {
            title: "User Management",
            items: [
                { path: "/admin/users", icon: Users, label: "Customer List" },
                { path: "/admin/wallet", icon: CreditCard, label: "Wallet Management" },
                { path: "/admin/deliverymen", icon: Bike, label: "Delivery Fleet" }
            ]
        },
        {
            title: "Promotions Management",
            items: [
                { path: "/admin/promotions", icon: Megaphone, label: "Campaigns" },
                { path: "/admin/coupons", icon: ShoppingBag, label: "Coupons" },
                { path: "/admin/banners", icon: FileText, label: "Banners" }
            ]
        },
        {
            title: "Reports & Analytics",
            items: [
                { path: "/admin/reports", icon: BarChart3, label: "Financial Reports" },
                { path: "/admin/food-reports", icon: PieChart, label: "Food Reports" },
                { path: "/admin/disbursement", icon: Download, label: "Disbursements" }
            ]
        },
        {
            title: "System Management",
            items: [
                { path: "/admin/settings", icon: Settings, label: "Business Settings" },
                { path: "/admin/3rd-party", icon: Globe, label: "3rd Party Config" },
                { path: "/admin/support", icon: Headphones, label: "Help & Support" }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex relative overflow-x-hidden">
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isSidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-[70] bg-[#0B1120] text-slate-300 transition-all duration-300 ease-in-out 
                ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-20 -translate-x-full lg:translate-x-0'} 
                lg:relative`}>
                <div className="h-full flex flex-col">
                    <div className={`p-4 ${isSidebarOpen ? '' : 'lg:px-2 px-4'}`}>
                        <div className="flex items-center justify-between mb-3">
                            {isSidebarOpen ? (
                                <>
                                    <img src="/logo.svg" alt="BringBite" className="h-11 w-auto" />
                                    <button
                                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                                        className="opacity-60 hover:opacity-100 transition-all p-1.5 hover:bg-white/5 rounded"
                                        title="Collapse sidebar"
                                    >
                                        <X size={16} className="lg:hidden" />
                                        <ChevronRight size={16} className="hidden lg:block rotate-180" />
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                                    className="w-full flex items-center justify-center opacity-60 hover:opacity-100 transition-all p-2 hover:bg-white/5 rounded-lg"
                                    title="Expand sidebar"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            )}
                        </div>

                        {/* Search in Sidebar - only show when expanded */}
                        {isSidebarOpen && (
                            <div className="relative group mb-2">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-3 text-xs text-white focus:ring-1 focus:ring-primary/50 outline-none transition-all placeholder:text-slate-600"
                                />
                            </div>
                        )}
                    </div>

                    <nav className={`flex-1 overflow-y-auto pb-4 space-y-4 custom-scrollbar ${isSidebarOpen ? 'px-4' : 'lg:px-2 px-4'}`}>
                        {menuGroups.map((group) => (
                            <div key={group.title}>
                                {isSidebarOpen && (
                                    <p className="px-3 text-[10px] font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                                        {group.title}
                                    </p>
                                )}
                                <ul className="space-y-1">
                                    {group.items.map((item, idx) => (
                                        <SidebarItem
                                            key={idx}
                                            item={item}
                                            isActive={location.pathname === item.path || (item.subItems && item.subItems.some(s => location.pathname === s.path))}
                                            isCollapsed={!isSidebarOpen}
                                        />
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </nav>

                    <div className={`p-4 border-t border-slate-800/50 ${isSidebarOpen ? '' : 'lg:px-2 px-4'}`}>
                        <button
                            onClick={handleLogout}
                            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors border border-slate-800 ${isSidebarOpen ? 'justify-center' : 'justify-center lg:px-0'}`}
                            title="Sign out"
                        >
                            <LogOut size={16} />
                            {isSidebarOpen && <span>Sign out</span>}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className={`flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300`}>
                {/* Header */}
                <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-[50] transition-all duration-300">
                    <div className="flex items-center gap-2 md:gap-4 flex-1">
                        <button
                            onClick={() => setSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200/50 shadow-sm"
                        >
                            <Menu size={20} className="text-slate-600" />
                        </button>
                        <div className="hidden sm:flex items-center group relative">
                            <Search className="absolute ml-4 text-slate-400 group-focus-within:text-primary transition-colors" size={14} />
                            <input
                                type="text"
                                placeholder="Quick search..."
                                className="bg-slate-50 border border-slate-200 rounded-full py-1.5 pl-9 pr-4 text-xs focus:ring-1 focus:ring-primary/30 outline-none w-48 lg:w-64 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-6">
                        <div className="relative hidden md:block">
                            <select className="appearance-none bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-3 pr-8 text-xs text-slate-600 hover:border-slate-300 transition-colors cursor-pointer outline-none">
                                <option>🌐 EN</option>
                                <option>🇮🇳 HI</option>
                            </select>
                            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
                        </div>

                        <div className="flex items-center gap-1 md:gap-2">
                            {[
                                { icon: Activity, count: 2, mobile: false, label: 'Activity' },
                                { icon: Bell, count: 3, mobile: true, label: 'Notifications' },
                                { icon: ShoppingBag, count: 8, mobile: true, label: 'Orders' }
                            ].map((item, i) => (
                                <button
                                    key={i}
                                    onClick={() => console.log(`${item.label} clicked`)}
                                    className={`relative p-2 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors ${!item.mobile ? 'hidden sm:block' : ''}`}
                                    title={item.label}
                                >
                                    <item.icon size={18} />
                                    {item.count > 0 && (
                                        <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[9px] font-semibold rounded-full flex items-center justify-center">
                                            {item.count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 md:gap-3 md:pl-4 md:border-l border-slate-200">
                            <button className="flex items-center gap-2 text-right hover:opacity-80 transition-opacity">
                                <div className="hidden lg:block text-right">
                                    <p className="text-sm font-semibold text-slate-900 leading-none">Administrator</p>
                                    <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">Full Access</p>
                                </div>
                                <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white text-xs font-black shadow-lg shadow-slate-900/10">
                                    SA
                                </div>
                                <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
                            </button>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-8 custom-scrollbar">
                    <Routes>
                        <Route path="/" element={<AdminDashboard />} />
                        <Route path="/pos" element={<POSManagement />} />

                        {/* Food Management */}
                        <Route path="/categories" element={<CategoryManagement />} />
                        <Route path="/sub-categories" element={<SubCategories />} />
                        <Route path="/bulk-import" element={<BulkImport />} />
                        <Route path="/add-food" element={<AddFood />} />
                        <Route path="/food-list" element={<FoodList />} />
                        <Route path="/food-reviews" element={<FoodReviews />} />
                        <Route path="/addons" element={<Addons />} />

                        {/* Restaurant Management */}
                        <Route path="/zones" element={<ZoneSetup />} />
                        <Route path="/cuisines" element={<Cuisines />} />
                        <Route path="/restaurants" element={<RestaurantManagement />} />
                        <Route path="/add-restaurant" element={<AddRestaurant />} />
                        <Route path="/join-requests" element={<NewJoinRequests />} />

                        {/* Order Management */}
                        <Route path="/orders" element={<OrderManagement />} />
                        <Route path="/refunds" element={<RefundRequests />} />
                        <Route path="/dispatch" element={<DispatchManagement />} />

                        {/* User Management */}
                        <Route path="/users" element={<UserManagement />} />
                        <Route path="/wallet" element={<WalletManagement />} />
                        <Route path="/deliverymen" element={<DeliveryFleet />} />

                        {/* Promotions */}
                        <Route path="/promotions" element={<Promotions />} />
                        <Route path="/coupons" element={<Coupons />} />
                        <Route path="/banners" element={<Banners />} />

                        {/* Finance & Settings */}
                        <Route path="/reports" element={<FinancialReports />} />
                        <Route path="/food-reports" element={<FoodReports />} />
                        <Route path="/disbursement" element={<Disbursements />} />
                        <Route path="/settings" element={<SystemSettings />} />
                        <Route path="/3rd-party" element={<ThirdPartyConfig />} />
                        <Route path="/support" element={<Support />} />
                    </Routes>
                </div>
            </main>
        </div >
    );
};

export default AdminPlatform;
