import { Clock, Zap } from 'lucide-react';

interface OperationsFormData {
    openTime: string;
    closeTime: string;
    avgPrepTime: number;
    isBusyMode: boolean;
    minOrder: number;
    deliveryFee: number;
    deliveryRadius: number;
    acceptingOrders: boolean;
}

interface OperationsSettingsProps {
    formData: OperationsFormData;
    onFormChange: (data: Partial<OperationsFormData>) => void;
}

const OperationsSettings = ({ formData, onFormChange }: OperationsSettingsProps) => {
    return (
        <div className="p-6 md:p-10 space-y-12">
            {/* Operating Hours */}
            <div className="space-y-8">
                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                    Operating Hours
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Opening Time
                        </label>
                        <input
                            type="time"
                            value={formData.openTime}
                            onChange={(e) => onFormChange({ openTime: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Closing Time
                        </label>
                        <input
                            type="time"
                            value={formData.closeTime}
                            onChange={(e) => onFormChange({ closeTime: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                </div>

                {/* Prep Control */}
                <div className="space-y-8 pt-8">
                    <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                        Order Flow & Prep Control
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                        <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 ring-4 ring-white">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-slate-900">
                                    <Clock size={20} className="text-primary" />
                                    <h4 className="font-semibold text-sm uppercase tracking-tight">
                                        Average Prep Time
                                    </h4>
                                </div>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="number"
                                        value={formData.avgPrepTime}
                                        onChange={(e) => onFormChange({ avgPrepTime: Number(e.target.value) })}
                                        className="w-24 px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none font-semibold text-center text-lg"
                                    />
                                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                                        Minutes per order
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800 ring-4 ring-white text-white group overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-bl-[5rem] blur-2xl group-hover:bg-primary/30 transition-colors" />
                            <label className="flex items-center justify-between cursor-pointer relative z-10">
                                <div className="space-y-1">
                                    <h4 className="font-semibold text-lg uppercase tracking-tight flex items-center gap-2">
                                        <Zap size={18} className={formData.isBusyMode ? 'text-primary fill-primary' : ''} />
                                        Busy Mode
                                    </h4>
                                    <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.2em]">
                                        Adds +10m to customer ETA
                                    </p>
                                </div>
                                <div className="relative shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={formData.isBusyMode}
                                        onChange={(e) => onFormChange({ isBusyMode: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-14 h-8 bg-white/10 rounded-full peer-checked:bg-primary transition-colors"></div>
                                    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-xl"></div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delivery Settings */}
            <div className="space-y-8">
                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                    Logistics Settings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Minimum Order (₹)
                        </label>
                        <input
                            type="number"
                            value={formData.minOrder}
                            onChange={(e) => onFormChange({ minOrder: Number(e.target.value) })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Delivery Fee (₹)
                        </label>
                        <input
                            type="number"
                            value={formData.deliveryFee}
                            onChange={(e) => onFormChange({ deliveryFee: Number(e.target.value) })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Delivery Radius (km)
                        </label>
                        <input
                            type="number"
                            value={formData.deliveryRadius}
                            onChange={(e) => onFormChange({ deliveryRadius: Number(e.target.value) })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                </div>
            </div>

            {/* Status Toggle */}
            <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 ring-4 ring-white">
                <label className="flex items-center justify-between cursor-pointer gap-4">
                    <div>
                        <h4 className="font-semibold text-slate-900 text-lg uppercase tracking-tight mb-1">
                            Store Acceptance
                        </h4>
                        <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">
                            Toggle to start or stop accepting new orders
                        </p>
                    </div>
                    <div className="relative shrink-0">
                        <input
                            type="checkbox"
                            checked={formData.acceptingOrders}
                            onChange={(e) => onFormChange({ acceptingOrders: e.target.checked })}
                            className="sr-only peer"
                        />
                        <div className="w-16 h-9 bg-slate-200 rounded-full peer-checked:bg-emerald-500 transition-colors shadow-inner"></div>
                        <div className="absolute left-1.5 top-1.5 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-7 shadow-lg ring-2 ring-white"></div>
                    </div>
                </label>
            </div>
        </div>
    );
};

export default OperationsSettings;
