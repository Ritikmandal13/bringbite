import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, ChevronDown, Send } from 'lucide-react';

const XIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932L18.901 1.153zM17.61 20.644h2.039L6.486 3.24H4.298L17.61 20.644z" />
    </svg>
);

const Footer = () => {
    const [expandedSection, setExpandedSection] = useState<string | null>(null);

    const legalLinks = ['Terms and conditions', 'Privacy', 'Cookies', 'Modern Slavery Statement'];
    const importantLinks = [
        { name: 'Get help', path: '/support' },
        { name: 'Add your restaurant', path: '/partner-with-us' },
        { name: 'Sign up to deliver', path: '/drive-with-us' },
        { name: 'Create a business account', path: '/business' }
    ];

    const toggleSection = (section: string) => {
        setExpandedSection(expandedSection === section ? null : section);
    };

    return (
        <footer className="w-full">
            {/* Main Footer Section */}
            <div className="bg-[#EEEEEE] py-10 md:py-16">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6">

                    {/* Mobile Footer */}
                    <div className="md:hidden">
                        {/* Logo & App Downloads */}
                        <div className="text-center mb-8">
                            <img src="/logo.svg" alt="BringBite" className="h-12 mx-auto mb-4" />
                            <div className="flex justify-center gap-3">
                                <a href="#" className="transform hover:scale-105 transition-transform shadow-md rounded-lg overflow-hidden">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" className="h-10" />
                                </a>
                                <a href="#" className="transform hover:scale-105 transition-transform shadow-md rounded-lg overflow-hidden">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" className="h-10" />
                                </a>
                            </div>
                        </div>

                        {/* Newsletter */}
                        <div className="mb-6">
                            <h4 className="text-[#03081F] text-sm font-bold mb-3">Get Exclusive Deals</h4>
                            <div className="flex">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    className="flex-1 px-4 py-3 rounded-l-full bg-white text-[#03081F] border border-gray-300 outline-none text-sm"
                                />
                                <button className="bg-[#FF8A00] text-white px-5 py-3 rounded-r-full font-semibold hover:bg-[#E67700] transition-colors">
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Collapsible Link Sections */}
                        <div className="border-t border-gray-300 divide-y divide-gray-300">
                            {/* Legal Pages */}
                            <div>
                                <button
                                    onClick={() => toggleSection('legal')}
                                    className="w-full flex items-center justify-between py-4"
                                >
                                    <span className="text-sm font-bold text-[#03081F]">Legal Pages</span>
                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-500 transition-transform ${expandedSection === 'legal' ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {expandedSection === 'legal' && (
                                    <div className="pb-4 space-y-2">
                                        {legalLinks.map((item) => (
                                            <a key={item} href="#" className="block text-sm text-gray-600 hover:text-[#FF8A00] py-1">
                                                {item}
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Important Links */}
                            <div>
                                <button
                                    onClick={() => toggleSection('important')}
                                    className="w-full flex items-center justify-between py-4"
                                >
                                    <span className="text-sm font-bold text-[#03081F]">Important Links</span>
                                    <ChevronDown
                                        size={18}
                                        className={`text-gray-500 transition-transform ${expandedSection === 'important' ? 'rotate-180' : ''}`}
                                    />
                                </button>
                                {expandedSection === 'important' && (
                                    <div className="pb-4 space-y-2">
                                        {importantLinks.map((item) => (
                                            <Link key={item.name} to={item.path} className="block text-sm text-gray-600 hover:text-[#FF8A00] py-1">
                                                {item.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex justify-center gap-4 mt-6">
                            <a href="#" className="w-10 h-10 bg-[#03081F] rounded-full flex items-center justify-center hover:bg-[#FF8A00] transition-colors">
                                <Facebook size={18} className="text-white" fill="currentColor" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-[#03081F] rounded-full flex items-center justify-center hover:bg-[#FF8A00] transition-colors">
                                <Instagram size={18} className="text-white" />
                            </a>
                            <a href="#" className="w-10 h-10 bg-[#03081F] rounded-full flex items-center justify-center hover:bg-[#FF8A00] transition-colors p-2.5">
                                <XIcon />
                            </a>
                        </div>
                    </div>

                    {/* Desktop Footer */}
                    <div className="hidden md:grid grid-cols-1 md:grid-cols-4 gap-12 items-start">
                        {/* Brand & App Download */}
                        <div className="flex flex-col gap-8">
                            <div className="flex items-center">
                                <img src="/logo.svg" alt="BringBite" className="h-[60px] w-auto" />
                            </div>
                            <div className="flex flex-row gap-3 mt-2">
                                <a href="#" className="transform hover:scale-105 transition-transform duration-200 shadow-md rounded-lg overflow-hidden border border-gray-100">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="App Store" className="h-[40px]" />
                                </a>
                                <a href="#" className="transform hover:scale-105 transition-transform duration-200 shadow-md rounded-lg overflow-hidden border border-gray-100">
                                    <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" className="h-[40px]" />
                                </a>
                            </div>
                        </div>

                        {/* Newsletter & Socials */}
                        <div className="flex flex-col gap-6 md:col-span-1">
                            <h4 className="text-lg font-bold text-[#03081F]">Get Exclusive Deals in your Inbox</h4>
                            <div className="relative group max-w-sm">
                                <div className="flex bg-[#D9D9D9]/50 rounded-full p-1.5 border border-transparent focus-within:border-[#FF8A00]/30 transition-all">
                                    <input
                                        type="email"
                                        placeholder="youremail@gmail.com"
                                        className="bg-transparent border-none px-6 py-2.5 text-[15px] focus:ring-0 w-full text-[#03081F] placeholder-[#03081F]/40 font-medium"
                                    />
                                    <button className="bg-[#FF8A00] text-white px-8 py-3 rounded-full font-bold text-[15px] hover:bg-[#FF4D00] transition-all shadow-lg shadow-orange-500/10">
                                        Subscribe
                                    </button>
                                </div>
                            </div>
                            <p className="text-[12px] text-[#03081F]/60 font-medium">
                                we wont spam, read our <a href="#" className="underline hover:text-[#FF8A00] transition-colors">email policy</a>
                            </p>

                            <div className="flex gap-5 mt-4">
                                <a href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-[#03081F] text-white hover:bg-[#FF8A00] transition-all">
                                    <Facebook size={22} fill="currentColor" stroke="none" />
                                </a>
                                <a href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-[#03081F] text-white hover:bg-[#FF8A00] transition-all">
                                    <Instagram size={22} />
                                </a>
                                <a href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-[#03081F] text-white hover:bg-[#FF8A00] transition-all p-2.5">
                                    <XIcon />
                                </a>
                            </div>
                        </div>

                        {/* Legal Pages */}
                        <div className="flex flex-col gap-6">
                            <h4 className="text-lg font-bold text-[#03081F]">Legal Pages</h4>
                            <ul className="flex flex-col gap-4">
                                {legalLinks.map((item) => (
                                    <li key={item}>
                                        <a href="#" className="text-[#03081F] text-[15px] font-semibold hover:text-[#FF8A00] transition-colors underline underline-offset-4 decoration-[#03081F]/10 hover:decoration-[#FF8A00]">
                                            {item}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Important Links */}
                        <div className="flex flex-col gap-6">
                            <h4 className="text-lg font-bold text-[#03081F]">Important Links</h4>
                            <ul className="flex flex-col gap-4">
                                {importantLinks.map((item) => (
                                    <li key={item.name}>
                                        <Link to={item.path} className="text-[#03081F] text-[15px] font-semibold hover:text-[#FF8A00] transition-colors underline underline-offset-4 decoration-[#03081F]/10 hover:decoration-[#FF8A00]">
                                            {item.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Copyright Bar */}
            <div className="bg-[#03081F] py-4 md:py-6">
                <div className="max-w-[1400px] mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
                    <p className="text-white text-[12px] md:text-[14px] font-medium opacity-80 text-center md:text-left">
                        BringBite Copyright 2025, All Rights Reserved.
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
                        {['Privacy Policy', 'Terms', 'Pricing'].map((item) => (
                            <a key={item} href="#" className="text-white text-[12px] md:text-[14px] font-medium opacity-80 hover:opacity-100 hover:text-[#FF8A00] transition-all">
                                {item}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
