import { motion } from 'framer-motion';
import { Clock, Phone, Globe, AlertCircle, MapPin, ChevronDown, List } from 'lucide-react';

interface InformationSectionProps {
    restaurant: any;
}

const InformationSection = ({ restaurant }: InformationSectionProps) => {
    // Get current day
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[new Date().getDay()];

    const scheduleData = [
        { day: 'Monday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Tuesday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Wednesday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Thursday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Friday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Saturday', hours: '8:00 AM - 11:00 PM' },
        { day: 'Sunday', hours: '8:00 AM - 11:00 PM' },
    ].map(item => ({ ...item, isToday: item.day === today }));

    return (
        <section className="max-w-[1400px] mx-auto px-4 md:px-6 py-10 md:py-16">
            {/* Desktop Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="hidden md:flex items-center gap-3 mb-8"
            >
                <div className="w-1 h-7 rounded-full bg-[#FF8A00]" />
                <h2 className="text-2xl font-bold text-[#1E1E1E]">Restaurant Information</h2>
            </motion.div>

            {/* Mobile Header */}
            <div className="md:hidden flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#03081F] flex items-center justify-center">
                    <List size={20} className="text-white" />
                </div>
                <h2 className="text-xl font-black text-[#03081F]">Delivery Information</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4 md:gap-6">
                {/* Contact & Location */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-[24px] md:rounded-2xl p-5 md:p-6 border border-gray-100 shadow-sm"
                >
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <Phone className="text-emerald-500" size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-[#1E1E1E]">Contact Details</h3>
                            <p className="text-xs text-gray-500">How to reach us</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {/* Phone */}
                        <a
                            href="tel:+919876543210"
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <Phone size={16} className="text-gray-400" />
                                <div>
                                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Phone</p>
                                    <span className="text-sm font-bold text-[#1E1E1E]">+91 98765 43210</span>
                                </div>
                            </div>
                            <ChevronDown size={16} className="text-gray-300 -rotate-90" />
                        </a>

                        {/* Address */}
                        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                            <MapPin size={16} className="text-gray-400 mt-1" />
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Store Address</p>
                                <span className="text-sm font-bold text-[#1E1E1E] leading-snug block">
                                    {restaurant?.address || 'Cyber City, Phase 2, Gurgaon, Haryana, India'}
                                </span>
                            </div>
                        </div>

                        {/* Website */}
                        <a
                            href={`https://www.google.com/search?q=${restaurant?.name}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <Globe size={16} className="text-gray-400" />
                                <div>
                                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Website</p>
                                    <span className="text-sm font-bold text-[#FF8A00]">Visit official site</span>
                                </div>
                            </div>
                            <ChevronDown size={16} className="text-gray-300 -rotate-90" />
                        </a>
                    </div>
                </motion.div>

                {/* Operating Hours */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="bg-[#03081F] text-white rounded-[24px] md:rounded-2xl p-5 md:p-6 shadow-xl"
                >
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <Clock className="text-white" size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold">Opening Hours</h3>
                            <p className="text-xs text-white/50">When we're serving</p>
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-400" />
                            <span className="text-xs font-bold text-green-400 uppercase">Open</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {scheduleData.map((item, index) => (
                            <div
                                key={index}
                                className={`flex justify-between items-center py-1.5 px-3 rounded-lg ${item.isToday ? 'bg-white/10' : ''}`}
                            >
                                <span className={`text-xs ${item.isToday ? 'font-bold text-white' : 'text-white/60'}`}>
                                    {item.day}
                                    {item.isToday && (
                                        <span className="ml-2 text-[8px] bg-[#FF8A00] text-white px-1 py-0.5 rounded font-bold">TODAY</span>
                                    )}
                                </span>
                                <span className={`text-xs ${item.isToday ? 'font-bold text-white' : 'text-white/40'}`}>{item.hours}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 p-3 bg-white/5 rounded-xl flex gap-3">
                        <AlertCircle size={16} className="text-[#FF8A00] shrink-0" />
                        <p className="text-[10px] text-white/70 leading-relaxed italic">
                            Opening hours may vary during holidays or special occasions. Please check with the restaurant directly for the most up-to-date information.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default InformationSection;
