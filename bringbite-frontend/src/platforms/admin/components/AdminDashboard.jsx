import React from 'react';
import { motion } from 'framer-motion';
import {
    IndianRupee,
    ShoppingBag,
    Users,
    TrendingUp,
    ChevronDown,
    Activity
} from 'lucide-react';

const StatCard = ({ label, value, subtext, icon: Icon, trend }) => (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors">
        <div className="flex items-start justify-between mb-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${trend?.bg || 'bg-slate-100'}`}>
                <Icon className={trend?.color || 'text-slate-600'} size={20} />
            </div>
            {trend && (
                <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${trend.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                    <TrendingUp size={12} className={trend.positive ? '' : 'rotate-180'} />
                    {trend.value}
                </div>
            )}
        </div>
        <p className="text-xs text-slate-500 font-medium mb-1">{label}</p>
        <h3 className="text-2xl font-semibold text-slate-900 mb-1">{value}</h3>
        <p className="text-xs text-slate-400">{subtext}</p>
    </div>
);

const RevenueChart = () => {
    return (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 h-full flex flex-col">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-base font-semibold text-slate-900">Revenue Overview</h3>
                    <p className="text-xs text-slate-500 mt-1">Commission and gross revenue trends</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        <span className="text-xs text-slate-600">Commission</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-sky-500"></div>
                        <span className="text-xs text-slate-600">Revenue</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 relative min-h-[280px]">
                <svg className="w-full h-full" viewBox="0 0 1000 300" preserveAspectRatio="none">
                    <defs>
                        <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="grad2" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    <g className="stroke-slate-100" strokeWidth="1">
                        <line x1="0" y1="0" x2="1000" y2="0" />
                        <line x1="0" y1="75" x2="1000" y2="75" />
                        <line x1="0" y1="150" x2="1000" y2="150" />
                        <line x1="0" y1="225" x2="1000" y2="225" />
                    </g>

                    <path
                        d="M0,250 C100,220 200,240 300,180 C400,120 500,140 600,110 C700,80 800,100 900,60 C950,40 1000,50 1000,50 V300 H0 Z"
                        fill="url(#grad2)"
                    />
                    <path
                        d="M0,260 C100,240 200,255 300,210 C400,165 500,180 600,160 C700,140 800,150 900,125 C950,110 1000,120 1000,120 V300 H0 Z"
                        fill="url(#grad1)"
                    />

                    <path
                        d="M0,250 C100,220 200,240 300,180 C400,120 500,140 600,110 C700,80 800,100 900,60 C950,40 1000,50 1000,50"
                        fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round"
                    />
                    <path
                        d="M0,260 C100,240 200,255 300,210 C400,165 500,180 600,160 C700,140 800,150 900,125 C950,110 1000,120 1000,120"
                        fill="none" stroke="#818CF8" strokeWidth="2.5" strokeLinecap="round"
                    />

                    <g fill="#E23744" opacity="0.6">
                        {[50, 150, 250, 350, 450, 550, 650, 750, 850, 950].map((x, i) => {
                            const heights = [35, 28, 45, 22, 38, 30, 42, 25, 48, 33];
                            return <rect key={i} x={x - 4} y={280} width="8" height={heights[i]} rx="4" />;
                        })}
                    </g>
                </svg>

                <div className="absolute left-[-35px] top-0 bottom-0 flex flex-col justify-between text-[10px] text-slate-400">
                    <span>36k</span>
                    <span>27k</span>
                    <span>18k</span>
                    <span>9k</span>
                </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(m => (
                    <span key={m} className="text-[10px] text-slate-400">{m}</span>
                ))}
            </div>
        </div>
    );
};

const OrderMix = () => {
    return (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-base font-semibold text-slate-900">Order Distribution</h3>
                    <p className="text-xs text-slate-500 mt-1">By status</p>
                </div>
                <span className="text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md">1,680 total</span>
            </div>

            <div className="aspect-square relative flex items-center justify-center mb-8">
                <div className="w-48 h-48 rounded-full border-[1.5rem] border-sky-400 relative">
                    <div className="absolute inset-[-1.5rem] rounded-full border-[1.5rem] border-emerald-500 border-t-transparent border-l-transparent rotate-[30deg]"></div>
                    <div className="absolute inset-[-1.5rem] rounded-full border-[1.5rem] border-rose-400 border-b-transparent border-r-transparent rotate-[180deg]"></div>
                </div>
                <div className="absolute text-center">
                    <Activity className="text-slate-300 mx-auto mb-1" size={18} />
                    <p className="text-xs text-slate-400">Live</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {[
                    { label: 'Delivered', value: 1260, color: 'bg-sky-400' },
                    { label: 'Cancelled', value: 84, color: 'bg-rose-400' },
                    { label: 'Refunded', value: 24, color: 'bg-orange-400' },
                    { label: 'Pending', value: 312, color: 'bg-emerald-500' }
                ].map((s, i) => (
                    <div key={i} className="bg-slate-50 p-3 rounded-xl flex items-center justify-between hover:bg-slate-100 transition-colors">
                        <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${s.color}`}></div>
                            <span className="text-xs text-slate-600">{s.label}</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{s.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <p className="text-xs text-slate-500 mb-1">Admin Overview</p>
                    <h2 className="text-2xl font-semibold text-slate-900">Dashboard</h2>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select className="appearance-none bg-white border border-slate-200 rounded-lg py-2 pl-3 pr-9 text-sm text-slate-700 hover:border-slate-300 transition-colors cursor-pointer outline-none">
                            <option>All zones</option>
                            <option>West Zone</option>
                            <option>East Zone</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>
                    <div className="relative">
                        <select className="appearance-none bg-white border border-slate-200 rounded-lg py-2 pl-3 pr-9 text-sm text-slate-700 hover:border-slate-300 transition-colors cursor-pointer outline-none">
                            <option>Last 30 days</option>
                            <option>Last 7 days</option>
                            <option>Last quarter</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    label="Gross Revenue"
                    value="₹3,10,800"
                    subtext="Rolling 12 months"
                    icon={IndianRupee}
                    trend={{ value: '+12.5%', positive: true, bg: 'bg-emerald-50', color: 'text-emerald-600' }}
                />
                <StatCard
                    label="Commission Earned"
                    value="₹1,16,900"
                    subtext="Platform fees"
                    icon={TrendingUp}
                    trend={{ value: '+8.2%', positive: true, bg: 'bg-indigo-50', color: 'text-indigo-600' }}
                />
                <StatCard
                    label="Orders Processed"
                    value="67,100"
                    subtext="Fulfilled & billed"
                    icon={ShoppingBag}
                    trend={{ value: '+18.7%', positive: true, bg: 'bg-orange-50', color: 'text-orange-600' }}
                />
                <StatCard
                    label="Active Partners"
                    value="1,482"
                    subtext="Vendors & couriers"
                    icon={Users}
                    trend={{ value: '+5.3%', positive: true, bg: 'bg-sky-50', color: 'text-sky-600' }}
                />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                    <RevenueChart />
                </div>
                <div className="lg:col-span-4">
                    <OrderMix />
                </div>
            </div>

            {/* Activity Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Recent Activity */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                        {[
                            { title: 'New restaurant onboarded', sub: 'Urban Spoon, Zone 4', time: '8m ago' },
                            { title: 'Payout cycle closed', sub: '₹12.4L processed', time: '36m ago' },
                            { title: 'SLA recovered', sub: 'Late orders reduced by 6%', time: '1h ago' },
                            { title: 'Campaign launched', sub: 'Weekend boost • 18% CTR', time: '2h ago' }
                        ].map((s, i) => (
                            <div key={i} className="flex justify-between items-start hover:bg-slate-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors cursor-pointer">
                                <div className="flex-1">
                                    <h4 className="text-sm text-slate-900 font-medium">{s.title}</h4>
                                    <p className="text-xs text-slate-500 mt-0.5">{s.sub}</p>
                                </div>
                                <span className="text-xs text-slate-400">{s.time}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Performance */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900 mb-4">Performance</h3>
                    <div className="space-y-4">
                        {[
                            { label: 'Avg. delivery time', value: '28 min', change: '-3 min' },
                            { label: 'Customer satisfaction', value: '4.6/5', change: '+0.2' },
                            { label: 'Order accuracy', value: '97.2%', change: '+1.5%' },
                            { label: 'Partner retention', value: '94.8%', change: '+2.1%' }
                        ].map((s, i) => (
                            <div key={i} className="flex justify-between items-center">
                                <span className="text-xs text-slate-600">{s.label}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-900">{s.value}</span>
                                    <span className="text-xs text-emerald-600">{s.change}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200">
                    <h3 className="text-sm font-semibold text-slate-900 mb-4">Order Status</h3>
                    <div className="space-y-3">
                        {[
                            { code: 'DE', label: 'Delivered', color: 'bg-sky-500', val: 1260 },
                            { code: 'CA', label: 'Cancelled', color: 'bg-rose-500', val: 84 },
                            { code: 'RE', label: 'Refunded', color: 'bg-orange-500', val: 24 },
                            { code: 'PE', label: 'Pending', color: 'bg-emerald-500', val: 312 }
                        ].map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 ${s.color} rounded-lg flex items-center justify-center text-white text-[10px] font-semibold`}>
                                        {s.code}
                                    </div>
                                    <span className="text-sm text-slate-700">{s.label}</span>
                                </div>
                                <span className="text-sm font-semibold text-slate-900">{s.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
