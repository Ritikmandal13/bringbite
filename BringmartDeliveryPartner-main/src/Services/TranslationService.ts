import { Language } from './LanguageService';

// Basic translation keys - in a real app, these would be loaded from translation files
const translations: Record<string, Record<string, string>> = {
  en: {
    // Common
    'welcome': 'Welcome',
    'settings': 'Settings',
    'language': 'Language',
    'theme': 'Theme',
    'notifications': 'Notifications',
    'profile': 'Profile',
    'dashboard': 'Dashboard',
    'orders': 'Orders',
    'earnings': 'Earnings',
    'logout': 'Logout',
    'save': 'Save',
    'cancel': 'Cancel',
    'confirm': 'Confirm',
    'loading': 'Loading...',
    'error': 'Error',
    'success': 'Success',
    'info': 'Info',
    'warning': 'Warning',
    
    // Settings
    'push_notifications': 'Push Notifications',
    'location_tracking': 'Location Tracking',
    'auto_accept_orders': 'Auto Accept Orders',
    'sound': 'Sound',
    'vibration': 'Vibration',
    'dark_mode': 'Dark Mode',
    'privacy_settings': 'Privacy Settings',
    'data_usage': 'Data Usage',
    'help_center': 'Help Center',
    'contact_support': 'Contact Support',
    'about': 'About',
    'privacy_policy': 'Privacy Policy',
    'terms_conditions': 'Terms and Conditions',
    'delete_account': 'Delete Account',
    
    // Language modal
    'select_language': 'Select Language',
    'language_applied': 'Language will be applied to all text in the app',
    'recommended_languages': 'Recommended Languages',
    'other_languages': 'Other Languages',
  },
  hi: {
    // Common
    'welcome': 'स्वागत',
    'settings': 'सेटिंग्स',
    'language': 'भाषा',
    'theme': 'थीम',
    'notifications': 'सूचनाएं',
    'profile': 'प्रोफाइल',
    'dashboard': 'डैशबोर्ड',
    'orders': 'ऑर्डर',
    'earnings': 'कमाई',
    'logout': 'लॉगआउट',
    'save': 'सेव',
    'cancel': 'रद्द करें',
    'confirm': 'पुष्टि करें',
    'loading': 'लोड हो रहा है...',
    'error': 'त्रुटि',
    'success': 'सफल',
    'info': 'जानकारी',
    'warning': 'चेतावनी',
    
    // Settings
    'push_notifications': 'पुश सूचनाएं',
    'location_tracking': 'स्थान ट्रैकिंग',
    'auto_accept_orders': 'ऑटो एक्सेप्ट ऑर्डर',
    'sound': 'आवाज',
    'vibration': 'कंपन',
    'dark_mode': 'डार्क मोड',
    'privacy_settings': 'गोपनीयता सेटिंग्स',
    'data_usage': 'डेटा उपयोग',
    'help_center': 'सहायता केंद्र',
    'contact_support': 'सहायता से संपर्क करें',
    'about': 'के बारे में',
    'privacy_policy': 'गोपनीयता नीति',
    'terms_conditions': 'नियम और शर्तें',
    'delete_account': 'खाता हटाएं',
    
    // Language modal
    'select_language': 'भाषा चुनें',
    'language_applied': 'भाषा ऐप के सभी टेक्स्ट पर लागू होगी',
    'recommended_languages': 'अनुशंसित भाषाएं',
    'other_languages': 'अन्य भाषाएं',
  },
  bn: {
    // Common
    'welcome': 'স্বাগতম',
    'settings': 'সেটিংস',
    'language': 'ভাষা',
    'theme': 'থিম',
    'notifications': 'বিজ্ঞপ্তি',
    'profile': 'প্রোফাইল',
    'dashboard': 'ড্যাশবোর্ড',
    'orders': 'অর্ডার',
    'earnings': 'আয়',
    'logout': 'লগআউট',
    'save': 'সংরক্ষণ',
    'cancel': 'বাতিল',
    'confirm': 'নিশ্চিত',
    'loading': 'লোড হচ্ছে...',
    'error': 'ত্রুটি',
    'success': 'সফল',
    'info': 'তথ্য',
    'warning': 'সতর্কতা',
    
    // Settings
    'push_notifications': 'পুশ বিজ্ঞপ্তি',
    'location_tracking': 'অবস্থান ট্র্যাকিং',
    'auto_accept_orders': 'অটো এক্সেপ্ট অর্ডার',
    'sound': 'শব্দ',
    'vibration': 'কম্পন',
    'dark_mode': 'ডার্ক মোড',
    'privacy_settings': 'গোপনীয়তা সেটিংস',
    'data_usage': 'ডেটা ব্যবহার',
    'help_center': 'সহায়তা কেন্দ্র',
    'contact_support': 'সহায়তা যোগাযোগ',
    'about': 'সম্পর্কে',
    'privacy_policy': 'গোপনীয়তা নীতি',
    'terms_conditions': 'শর্তাবলী',
    'delete_account': 'অ্যাকাউন্ট মুছুন',
    
    // Language modal
    'select_language': 'ভাষা নির্বাচন করুন',
    'language_applied': 'ভাষা অ্যাপের সমস্ত টেক্সটে প্রয়োগ হবে',
    'recommended_languages': 'প্রস্তাবিত ভাষা',
    'other_languages': 'অন্যান্য ভাষা',
  },
};

export class TranslationService {
  private static currentLanguage: Language = {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    region: 'International',
    isRecommended: true,
  };

  static setLanguage(language: Language) {
    this.currentLanguage = language;
  }

  static getCurrentLanguage(): Language {
    return this.currentLanguage;
  }

  static translate(key: string, fallback?: string): string {
    const languageCode = this.currentLanguage.code;
    const languageTranslations = translations[languageCode];
    
    if (languageTranslations && languageTranslations[key]) {
      return languageTranslations[key];
    }
    
    // Fallback to English if translation not found
    const englishTranslations = translations['en'];
    if (englishTranslations && englishTranslations[key]) {
      return englishTranslations[key];
    }
    
    // Return fallback or key if no translation found
    return fallback || key;
  }

}

export default TranslationService;
