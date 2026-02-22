interface NotificationsFormData {
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
}

interface NotificationsSettingsProps {
    formData: NotificationsFormData;
    onFormChange: (data: Partial<NotificationsFormData>) => void;
}

const NotificationsSettings = ({ formData, onFormChange }: NotificationsSettingsProps) => {
    const notificationOptions = [
        {
            key: 'emailNotifications' as const,
            label: 'Email Notifications',
            desc: 'Receive order updates via email'
        },
        {
            key: 'smsNotifications' as const,
            label: 'SMS Notifications',
            desc: 'Get SMS alerts for new orders'
        },
        {
            key: 'pushNotifications' as const,
            label: 'Push Notifications',
            desc: 'Browser push notifications'
        }
    ];

    return (
        <div className="p-6 md:p-10 space-y-8">
            <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">
                Notification Preferences
            </h3>
            <div className="space-y-4">
                {notificationOptions.map((item) => (
                    <div key={item.key} className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 ring-4 ring-white">
                        <label className="flex items-center justify-between cursor-pointer gap-4">
                            <div>
                                <h4 className="font-semibold text-slate-900 text-lg uppercase tracking-tight mb-1">
                                    {item.label}
                                </h4>
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">
                                    {item.desc}
                                </p>
                            </div>
                            <div className="relative shrink-0">
                                <input
                                    type="checkbox"
                                    checked={formData[item.key]}
                                    onChange={(e) => onFormChange({ [item.key]: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-16 h-9 bg-slate-200 rounded-full peer-checked:bg-primary transition-colors shadow-inner"></div>
                                <div className="absolute left-1.5 top-1.5 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-7 shadow-lg ring-2 ring-white"></div>
                            </div>
                        </label>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default NotificationsSettings;
