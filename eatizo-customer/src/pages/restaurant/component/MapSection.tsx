import { MapPin, Phone, Globe, Navigation } from 'lucide-react';

interface MapSectionProps {
    restaurant: any;
}

const MapSection = ({ restaurant }: MapSectionProps) => {
    return (
        <section className="max-w-[1400px] mx-auto px-4 mb-10 md:mb-20">
            {/* Mobile Layout - Stacked */}
            <div className="md:hidden">
                {/* Map */}
                <div className="h-[200px] rounded-t-2xl overflow-hidden">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112111.90564601614!2d77.067310578125!3d28.5246797!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d19d582e38859%3A0x6cf5fe305ad9b56e!2sCyber%20City!5e0!3m2!1sen!2sin!4v1652345678901!5m2!1sen!2sin"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                    ></iframe>
                </div>

                {/* Info Card */}
                <div className="bg-[#03081F] text-white p-5 rounded-b-2xl">
                    <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 bg-[#FF8A00] rounded-xl flex items-center justify-center shrink-0">
                            <MapPin size={18} className="text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">{restaurant?.name}</h3>
                            <p className="text-[#FF8A00] text-sm font-semibold">Cyber City Branch</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-start gap-3">
                            <Navigation size={16} className="text-gray-400 mt-0.5 shrink-0" />
                            <p className="text-sm text-gray-300">Cyber City, Phase 2, Gurgaon, Haryana, India</p>
                        </div>

                        <div className="flex items-center gap-3">
                            <Phone size={16} className="text-gray-400 shrink-0" />
                            <a href="tel:+919876543210" className="text-[#FF8A00] font-bold text-sm">+91 98765 43210</a>
                        </div>

                        <div className="flex items-center gap-3">
                            <Globe size={16} className="text-gray-400 shrink-0" />
                            <a href={`https://www.google.com/search?q=${restaurant?.name}`} className="text-[#FF8A00] font-bold text-sm">Visit Website</a>
                        </div>
                    </div>

                    {/* Get Directions Button */}
                    <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=Cyber+City+Gurgaon`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 w-full bg-[#FF8A00] text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                    >
                        <Navigation size={16} />
                        Get Directions
                    </a>
                </div>
            </div>

            {/* Desktop Layout - Overlay */}
            <div className="hidden md:block relative h-[600px] rounded-[32px] overflow-hidden bg-gray-100">
                {/* Map Background */}
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d112111.90564601614!2d77.067310578125!3d28.5246797!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d19d582e38859%3A0x6cf5fe305ad9b56e!2sCyber%20City!5e0!3m2!1sen!2sin!4v1652345678901!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                ></iframe>

                {/* Info Overlay */}
                <div className="absolute top-1/2 left-20 -translate-y-1/2 bg-[#03081F] text-white p-12 rounded-[32px] shadow-2xl w-[450px]">
                    <h3 className="text-3xl font-black mb-2">{restaurant?.name}</h3>
                    <p className="text-[#FF8A00] font-bold text-lg mb-8">Cyber City Branch</p>

                    <div className="space-y-6">
                        <div>
                            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Address</p>
                            <p className="text-xl font-bold">Cyber City, Phase 2, Gurgaon, Haryana, India</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Phone number</p>
                            <p className="text-[#FF8A00] text-xl font-black">+91 98765 43210</p>
                        </div>
                        <div>
                            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Website</p>
                            <a href={`https://www.google.com/search?q=${restaurant?.name}`} className="text-[#FF8A00] text-xl font-black hover:underline uppercase">Visit Website</a>
                        </div>
                    </div>
                </div>

                {/* Map Pin Marker */}
                <div className="absolute top-[40%] right-[45%]">
                    <div className="relative">
                        <div className="w-16 h-16 bg-[#FF8A00] rounded-full flex items-center justify-center shadow-2xl">
                            <MapPin className="text-white" size={32} />
                        </div>
                        <div className="absolute top-0 left-0 w-16 h-16 bg-[#FF8A00] rounded-full animate-ping opacity-25"></div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MapSection;
