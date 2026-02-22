import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Timer, Heart, ChevronRight, HelpCircle, Users, Handshake, Info, Zap, CreditCard, MapPin, Gift, Store, ChevronDown } from 'lucide-react';

const KnowMoreSection = () => {
    const [activeTab, setActiveTab] = useState('FAQ');
    const [activeQuestion, setActiveQuestion] = useState(0);
    const [mobileExpandedFaq, setMobileExpandedFaq] = useState(0);

    const tabs = [
        { id: 'FAQ', label: 'Frequent Questions', icon: <HelpCircle size={18} /> },
        { id: 'Who', label: 'Who we are?', icon: <Users size={18} /> },
        { id: 'Partner', label: 'Partner Program', icon: <Handshake size={18} /> },
        { id: 'Help', label: 'Help & Support', icon: <Info size={18} /> }
    ];

    // Simplified ordering steps for mobile
    const orderingSteps = [
        {
            icon: <ShoppingBag className="text-[#FF8A00]" size={28} />,
            title: "Place an order",
            description: "Place order through our website or Mobile app",
            bgColor: "bg-orange-50"
        },
        {
            icon: <Timer className="text-blue-500" size={28} />,
            title: "Track progress",
            description: "You can track your order status with delivery time",
            bgColor: "bg-blue-50"
        },
        {
            icon: <Heart className="text-red-500" size={28} />,
            title: "Get your order!",
            description: "Receive your order at a lightning fast speed!",
            bgColor: "bg-red-50"
        }
    ];

    const questions = [
        {
            q: "How does BringBite work?",
            a: "Simply browse restaurants, add items to cart, and checkout. We deliver to your doorstep!",
            steps: [
                {
                    title: "PLACE AN ORDER!",
                    description: "Place order through our website or Mobile app",
                    icon: <ShoppingBag className="text-[#FF8A00]" size={32} />,
                    bgColor: "bg-orange-50"
                },
                {
                    title: "TRACK PROGRESS",
                    description: "You can track your order status with delivery time",
                    icon: <Timer className="text-blue-500" size={32} />,
                    bgColor: "bg-blue-50"
                },
                {
                    title: "GET YOUR ORDER!",
                    description: "Receive your order at a lightning fast speed!",
                    icon: <Heart className="text-red-500" size={32} />,
                    bgColor: "bg-red-50"
                }
            ]
        },
        {
            q: "What payment methods are accepted?",
            a: "We accept UPI, Credit/Debit cards, Net Banking, and Cash on Delivery.",
            steps: [
                {
                    title: "UPI & WALLETS",
                    description: "Pay instantly via GPay, PhonePe, or Paytm UPI",
                    icon: <Zap className="text-purple-500" size={32} />,
                    bgColor: "bg-purple-50"
                },
                {
                    title: "CARDS & BANKING",
                    description: "Secure payments via Credit/Debit cards & Net Banking",
                    icon: <CreditCard className="text-blue-500" size={32} />,
                    bgColor: "bg-blue-50"
                },
                {
                    title: "CASH ON DELIVERY",
                    description: "Pay with cash directly to our rider at your door",
                    icon: <MapPin className="text-green-500" size={32} />,
                    bgColor: "bg-green-50"
                }
            ]
        },
        {
            q: "Can I track my order in real-time?",
            a: "Yes! Track your order from restaurant prep to doorstep delivery on our live map.",
            steps: [
                {
                    title: "PREP TRACKING",
                    description: "See when the restaurant starts preparing your meal",
                    icon: <Store className="text-orange-500" size={32} />,
                    bgColor: "bg-orange-50"
                },
                {
                    title: "LIVE MAP",
                    description: "Track your rider's live location on the map",
                    icon: <MapPin className="text-red-500" size={32} />,
                    bgColor: "bg-red-50"
                },
                {
                    title: "PUSH ALERTS",
                    description: "Get instant notifications for every major update",
                    icon: <Zap className="text-blue-500" size={32} />,
                    bgColor: "bg-blue-50"
                }
            ]
        },
        {
            q: "Are there any special discounts?",
            a: "Yes! Get 50% off on your first order, plus daily deals and referral bonuses.",
            steps: [
                {
                    title: "FIRST ORDER",
                    description: "Get flat 50% off on your very first order",
                    icon: <Gift className="text-red-500" size={32} />,
                    bgColor: "bg-red-50"
                },
                {
                    title: "DAILY DEALS",
                    description: "New exclusive offers every single day",
                    icon: <Zap className="text-[#FF8A00]" size={32} />,
                    bgColor: "bg-orange-50"
                },
                {
                    title: "REFERRAL BONUS",
                    description: "Invite friends and earn BringBite gold credits",
                    icon: <Users className="text-blue-500" size={32} />,
                    bgColor: "bg-blue-50"
                }
            ]
        },
        {
            q: "Is BringBite available in my area?",
            a: "We're currently serving Gurgaon, Delhi & major hubs with more cities coming soon!",
            steps: [
                {
                    title: "CITY COVERAGE",
                    description: "Operating in Gurgaon, Delhi & major hubs",
                    icon: <MapPin className="text-purple-500" size={32} />,
                    bgColor: "bg-purple-50"
                },
                {
                    title: "BULK ORDERS",
                    description: "We handle large event and party catering",
                    icon: <ShoppingBag className="text-blue-500" size={32} />,
                    bgColor: "bg-blue-50"
                },
                {
                    title: "OFFICE DELIVERY",
                    description: "Dedicated dashboard for corporate accounts",
                    icon: <Store className="text-[#FF8A00]" size={32} />,
                    bgColor: "bg-orange-50"
                }
            ]
        }
    ];

    const tabContent = {
        Who: {
            title: "We are food enthusiasts!",
            text: "BringBite was founded with a simple mission: to make high-quality food accessible to everyone, everywhere. We believe that great meals bring people together.",
            icon: <Users size={48} className="text-orange-500 mb-6" />
        },
        Partner: {
            title: "Grow with BringBite",
            text: "Join hundreds of restaurant owners who have boosted their sales by partnering with us. We provide the logistics, technology, and marketing support you need.",
            icon: <Handshake size={48} className="text-blue-500 mb-6" />
        },
        Help: {
            title: "We're here to help",
            text: "Have a question or facing an issue with an order? Our support team is available 24/7 to assist you via the 'Chat Support' in the app or call our helpline.",
            icon: <Info size={48} className="text-red-500 mb-6" />
        }
    };

    return (
        <section className="py-6 md:py-10 bg-[#F9FBFC]">
            <div className="max-w-[1400px] mx-auto px-4">

                {/* Mobile View - "Ordering is Simple" */}
                <div className="md:hidden">
                    {/* Mobile Header */}
                    <div className="text-center mb-6">
                        <h2 className="text-[24px] font-bold text-[#03081F] tracking-tight leading-tight">
                            Ordering is more<br />
                            <span className="text-[#FF8A00] italic">Simple</span>
                        </h2>
                    </div>

                    {/* Mobile Ordering Steps */}
                    <div className="space-y-4 mb-6">
                        {orderingSteps.map((step, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-100"
                            >
                                <div className={`w-14 h-14 ${step.bgColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
                                    {step.icon}
                                </div>
                                <div>
                                    <h4 className="text-[15px] font-bold text-[#03081F] mb-0.5">{step.title}</h4>
                                    <p className="text-[12px] text-gray-500 font-medium">{step.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Mobile FAQ Accordion */}
                    <div className="space-y-2">
                        <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-3">Frequently Asked</p>
                        {questions.slice(0, 3).map((item, idx) => (
                            <div key={idx} className="bg-white rounded-xl overflow-hidden border border-gray-100">
                                <button
                                    onClick={() => setMobileExpandedFaq(mobileExpandedFaq === idx ? -1 : idx)}
                                    className="w-full flex items-center justify-between p-4 text-left"
                                >
                                    <span className="text-[14px] font-semibold text-[#03081F] pr-4">{item.q}</span>
                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-400 transition-transform flex-shrink-0 ${mobileExpandedFaq === idx ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                <AnimatePresence>
                                    {mobileExpandedFaq === idx && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <p className="px-4 pb-4 text-[13px] text-gray-600">{item.a}</p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Desktop View - Original Layout */}
                <div className="hidden md:block">
                    {/* Header Section */}
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
                        <h2 className="text-[32px] md:text-[44px] font-bold text-[#03081F] tracking-tighter leading-none">
                            Know more <span className="text-[#FF8A00] italic">about us!</span>
                        </h2>

                        <div className="flex flex-wrap gap-1.5 p-1 bg-white shadow-sm border border-gray-200 rounded-[22px]">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        if (tab.id === 'FAQ') setActiveQuestion(0);
                                        else setActiveQuestion(-1);
                                    }}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[14px] font-semibold transition-all duration-300 ${activeTab === tab.id
                                        ? 'bg-[#03081F] text-white shadow-lg'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-[#03081F]'
                                        }`}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="bg-white rounded-[32px] p-6 md:p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] border-2 border-gray-100">
                        <div className="grid lg:grid-cols-12 gap-10">

                            {/* Left Column: Navigation */}
                            <div className="lg:col-span-4 flex flex-col gap-3">
                                {questions.map((item, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            setActiveTab('FAQ');
                                            setActiveQuestion(idx);
                                        }}
                                        className={`w-full text-left px-6 py-5 rounded-[22px] font-semibold transition-all duration-300 flex items-center justify-between group border-2 ${activeTab === 'FAQ' && activeQuestion === idx
                                            ? 'bg-[#FF8A00] border-[#FF8A00] text-white shadow-xl shadow-orange-500/20'
                                            : 'bg-[#F8F9FA] border-transparent text-[#03081F] hover:bg-white hover:border-[#F1F3F5] shadow-sm'
                                            }`}
                                    >
                                        <span className="text-[17px] tracking-tight pr-4">{item.q}</span>
                                        <ChevronRight
                                            size={20}
                                            className={`transition-transform duration-300 ${activeTab === 'FAQ' && activeQuestion === idx ? 'rotate-0 text-white' : 'text-gray-400 group-hover:translate-x-1'
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>

                            {/* Right Column: Visual Stage */}
                            <div className="lg:col-span-8 bg-[#F9FBFC] rounded-[28px] overflow-hidden relative min-h-[440px] border-2 border-gray-100/80">
                                <AnimatePresence mode="wait">
                                    {activeTab === 'FAQ' ? (
                                        <motion.div
                                            key={`q-${activeQuestion}`}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="h-full flex flex-col p-8 justify-between"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                                {questions[activeQuestion].steps.map((step, idx) => (
                                                    <div key={idx} className="bg-white rounded-[24px] p-6 text-center flex flex-col items-center shadow-md border border-gray-100 hover:border-[#FF8A00]/20 transition-all duration-300 h-full group/card">
                                                        <div className={`w-16 h-16 ${step.bgColor} rounded-[20px] flex items-center justify-center mb-5 group-hover/card:scale-110 transition-transform duration-500`}>
                                                            {step.icon}
                                                        </div>
                                                        <h4 className="text-[13px] font-bold uppercase tracking-widest text-[#03081F] mb-3 leading-tight">{step.title}</h4>
                                                        <p className="text-[12px] text-gray-500 font-semibold leading-relaxed px-2">
                                                            {step.description}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-8 bg-[#03081F] p-8 md:p-10 rounded-[28px] relative overflow-hidden shadow-2xl">
                                                <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-[#FF8A00]/10 rounded-full blur-[80px]" />
                                                <div className="absolute bottom-[-10%] left-[-5%] w-32 h-32 bg-blue-500/5 rounded-full blur-[60px]" />
                                                <p className="relative z-10 text-white text-[17px] md:text-[19px] font-medium leading-[1.6] opacity-95 tracking-tight">
                                                    <span className="text-[#FF8A00] font-bold italic mr-2 border-b-2 border-[#FF8A00]/30 pb-0.5">BringBite</span>
                                                    simplifies the food ordering process. Browse through our diverse menu,
                                                    select your favorite dishes, and proceed to checkout. Your delicious meal will be
                                                    delivered at lightning speed!
                                                </p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key={activeTab}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 1.05 }}
                                            className="h-full flex flex-col p-10 justify-center items-center text-center"
                                        >
                                            {(tabContent as any)[activeTab].icon}
                                            <h3 className="text-3xl font-semibold text-[#03081F] mb-6">{(tabContent as any)[activeTab].title}</h3>
                                            <p className="text-xl text-[#485563] font-medium leading-[1.6] max-w-md">
                                                {(tabContent as any)[activeTab].text}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
};

export default KnowMoreSection;
