import { Store, Camera, ShieldCheck, Upload } from 'lucide-react';
import Button from '../../../shared/Button';

interface SettingsFormData {
    restaurantName: string;
    email: string;
    phone: string;
    address: string;
    website: string;
    fssaiLicense: string;
}

interface GeneralSettingsProps {
    formData: SettingsFormData;
    onFormChange: (data: Partial<SettingsFormData>) => void;
}

const GeneralSettings = ({ formData, onFormChange }: GeneralSettingsProps) => {
    return (
        <div className="p-6 md:p-10 space-y-8 md:space-y-12">
            {/* Restaurant Logo */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
                <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-4">
                        Store Identity
                    </label>
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-[2rem] flex items-center justify-center shadow-xl shadow-primary/20 ring-4 ring-slate-50">
                        <Store size={48} className="text-white" />
                    </div>
                </div>
                <div className="flex-1 space-y-4">
                    <h4 className="font-semibold text-slate-900 text-xl md:text-2xl tracking-tight">
                        Store Branding
                    </h4>
                    <p className="text-slate-500 text-xs md:text-sm font-medium max-w-md">
                        Update your restaurant logo and how customers see your brand across the platform.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Button variant="secondary" className="h-10 px-6 rounded-xl border-slate-100 shadow-sm">
                            <Camera size={16} className="mr-2" />
                            <span className="text-[10px] font-semibold uppercase tracking-widest">
                                Update Logo
                            </span>
                        </Button>
                        <p className="w-full text-slate-400 text-[10px] font-semibold uppercase tracking-widest">
                            JPG, PNG or SVG. Max size 2MB.
                        </p>
                    </div>
                </div>
            </div>

            {/* Basic Info */}
            <div className="space-y-6 md:space-y-8">
                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                    Business Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Restaurant Name
                        </label>
                        <input
                            type="text"
                            value={formData.restaurantName}
                            onChange={(e) => onFormChange({ restaurantName: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => onFormChange({ email: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Phone Number
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => onFormChange({ phone: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                            Website URL
                        </label>
                        <input
                            type="url"
                            value={formData.website}
                            onChange={(e) => onFormChange({ website: e.target.value })}
                            className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">
                        Physical Address
                    </label>
                    <textarea
                        value={formData.address}
                        onChange={(e) => onFormChange({ address: e.target.value })}
                        rows={3}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all resize-none"
                    />
                </div>

                {/* FSSAI License */}
                <div className="space-y-6 md:space-y-8 pt-8">
                    <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                        Compliance & Regulatory
                    </h3>
                    <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col md:flex-row items-center gap-8 ring-4 ring-white">
                        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                            <ShieldCheck size={40} />
                        </div>
                        <div className="flex-1 space-y-4 text-center md:text-left">
                            <div className="space-y-1">
                                <h4 className="font-semibold text-slate-900 text-xl tracking-tight uppercase">
                                    FSSAI License
                                </h4>
                                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest">
                                    Mandatory for operational status
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <input
                                    type="text"
                                    value={formData.fssaiLicense}
                                    onChange={(e) => onFormChange({ fssaiLicense: e.target.value })}
                                    className="flex-1 px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-mono text-xs tracking-widest"
                                    placeholder="Enter 14-digit FSSAI Number"
                                />
                                <Button variant="secondary" className="h-14 px-8 rounded-2xl border-slate-200 bg-white">
                                    <Upload size={18} className="mr-2" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest">
                                        Verify Document
                                    </span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GeneralSettings;
