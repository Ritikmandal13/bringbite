import { motion } from 'framer-motion';
import { Smartphone } from 'lucide-react';

const DownloadCTA = () => {
  return (
    <section id="download" className="py-12 md:py-16 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-2xl sm:rounded-[2rem] overflow-hidden"
        >
          {/* Background */}
          <div className="absolute inset-0 gradient-bg" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />

          <div className="relative px-5 sm:px-8 py-8 sm:py-10 md:px-12 md:py-12 flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
            {/* Left content */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/20 text-white font-semibold text-xs sm:text-sm mb-4 sm:mb-6">
                <Smartphone size={14} />
                Available on Android & iOS
              </div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-3 sm:mb-5">
                Download the Eatizo Delivery App
              </h2>
              <p className="text-white/80 text-base sm:text-lg max-w-lg mb-6 sm:mb-8 leading-relaxed">
                Start your journey as a delivery partner today. Sign up in minutes and begin earning on your own schedule.
              </p>

              {/* App store buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2.5 sm:gap-3 px-5 sm:px-6 py-3 sm:py-3.5 bg-white rounded-xl hover:bg-white/95 transition-all hover:scale-105 shadow-lg"
                >
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[10px] text-dark/60 font-medium leading-none">Download on the</p>
                    <p className="text-dark font-bold text-base leading-tight">App Store</p>
                  </div>
                </a>
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-3 px-6 py-3.5 bg-white rounded-xl hover:bg-white/95 transition-all hover:scale-105 shadow-lg"
                >
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199l2.302 2.302a1 1 0 010 1.38l-1.907 1.098-2.548-2.548 2.153-2.232zM5.864 2.658L16.8 9.317l-2.303 2.303-8.633-8.962z"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[10px] text-dark/60 font-medium leading-none">Get it on</p>
                    <p className="text-dark font-bold text-base leading-tight">Google Play</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right phone mockup */}
            <div className="flex-shrink-0 relative hidden md:block">
              {/* Decorative elements behind phone */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="relative w-64 h-[520px] rounded-[3rem] bg-gray-900 border-[8px] border-gray-800 shadow-2xl shadow-black/50 overflow-hidden transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                {/* Phone Notch */}
                <div className="absolute top-0 inset-x-0 h-6 bg-gray-800 rounded-b-3xl w-32 mx-auto z-20" />
                
                {/* Screen Content */}
                <div className="absolute inset-0 bg-gray-50 z-10 flex flex-col overflow-hidden">
                  {/* Status Bar Fake */}
                  <div className="h-6 w-full bg-white flex justify-between items-center px-4 pt-1">
                    <span className="text-[10px] font-medium">9:41</span>
                    <div className="flex gap-1">
                      <div className="w-3 h-2.5 border border-black rounded-[2px]" />
                      <div className="w-2.5 h-2.5 rounded-full bg-black" />
                    </div>
                  </div>
                  
                  {/* App Header */}
                  <div className="bg-white px-4 py-3 flex items-center justify-between shadow-sm">
                    <img src="/logo.png" alt="Eatizo" className="w-8 h-8" />
                    <div className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      ONLINE
                    </div>
                  </div>
                  
                  {/* Dashboard Content */}
                  <div className="p-4 flex-1 flex flex-col gap-4">
                    {/* Earnings Card */}
                    <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                      <p className="text-[10px] text-gray-500 font-medium">Today's Earnings</p>
                      <p className="text-xl font-bold text-gray-900">₹850.00</p>
                      <div className="mt-2 flex gap-2">
                        <div className="flex-1 bg-orange-50 rounded-lg p-2 text-center">
                          <p className="text-[9px] text-orange-600 font-bold">12</p>
                          <p className="text-[8px] text-gray-500">Orders</p>
                        </div>
                        <div className="flex-1 bg-blue-50 rounded-lg p-2 text-center">
                          <p className="text-[9px] text-blue-600 font-bold">4.5h</p>
                          <p className="text-[8px] text-gray-500">Time</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* New Order Alert */}
                    <div className="bg-gradient-to-r from-orange-500 to-orange-400 rounded-xl p-3 shadow-md shadow-orange-500/20 text-white mt-auto mb-2 animate-bounce relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full blur-xl" />
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-black/20 px-2 py-0.5 rounded text-white">New Order</span>
                        <span className="text-[10px] font-bold">₹85</span>
                      </div>
                      <p className="text-sm font-bold truncate">Biryani House</p>
                      <p className="text-[10px] opacity-90 truncate">Drop: Hitech City • 4.2 km</p>
                      <div className="mt-3 w-full bg-white text-orange-600 text-[10px] font-bold py-1.5 rounded text-center shadow-sm">
                        ACCEPT
                      </div>
                    </div>
                  </div>
                  
                  {/* Bottom Tab Bar Fake */}
                  <div className="h-12 bg-white border-t border-gray-100 flex justify-around items-center px-2">
                    <div className="flex flex-col items-center gap-0.5 opacity-100">
                      <div className="w-5 h-5 bg-orange-500 rounded-md" />
                      <div className="w-6 h-1 bg-orange-500 rounded-full" />
                    </div>
                    <div className="flex flex-col items-center gap-0.5 opacity-30">
                      <div className="w-5 h-5 bg-gray-600 rounded-md" />
                    </div>
                    <div className="flex flex-col items-center gap-0.5 opacity-30">
                      <div className="w-5 h-5 bg-gray-600 rounded-md" />
                    </div>
                    <div className="flex flex-col items-center gap-0.5 opacity-30">
                      <div className="w-5 h-5 rounded-full bg-gray-600" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default DownloadCTA;
