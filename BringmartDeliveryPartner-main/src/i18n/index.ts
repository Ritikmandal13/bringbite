import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';
import LanguageService from '../Services/LanguageService';

// Translation resources
const resources = {
  en: {
    translation: {
      // Common
      welcome: 'Welcome',
      settings: 'Settings',
      language: 'Language',
      theme: 'Theme',
      notifications: 'Notifications',
      profile: 'Profile',
      dashboard: 'Dashboard',
      orders: 'Orders',
      earnings: 'Earnings',
      logout: 'Logout',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      info: 'Info',
      warning: 'Warning',
      
      // Settings
      push_notifications: 'Push Notifications',
      location_tracking: 'Location Tracking',
      auto_accept_orders: 'Auto Accept Orders',
      sound: 'Sound',
      vibration: 'Vibration',
      dark_mode: 'Dark Mode',
      privacy_settings: 'Privacy Settings',
      data_usage: 'Data Usage',
      help_center: 'Help Center',
      contact_support: 'Contact Support',
      about: 'About',
      privacy_policy: 'Privacy Policy',
      terms_conditions: 'Terms and Conditions',
      delete_account: 'Delete Account',
      
      // Language modal
    //   select_language: 'Select Language',
    //   language_applied: 'Language will be applied to all text in the app',
    //   recommended_languages: 'Recommended Languages',
    //   other_languages: 'Other Languages',
    }
  },
  hi: {
    translation: {
      // Common
      welcome: 'स्वागत',
      settings: 'सेटिंग्स',
      language: 'भाषा',
      theme: 'थीम',
      notifications: 'सूचनाएं',
      profile: 'प्रोफाइल',
      dashboard: 'डैशबोर्ड',
      orders: 'ऑर्डर',
      earnings: 'कमाई',
      logout: 'लॉगआउट',
      save: 'सेव',
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      loading: 'लोड हो रहा है...',
      error: 'त्रुटि',
      success: 'सफल',
      info: 'जानकारी',
      warning: 'चेतावनी',
      
      // Settings
      push_notifications: 'पुश सूचनाएं',
      location_tracking: 'स्थान ट्रैकिंग',
      auto_accept_orders: 'ऑटो एक्सेप्ट ऑर्डर',
      sound: 'आवाज',
      vibration: 'कंपन',
      dark_mode: 'डार्क मोड',
      privacy_settings: 'गोपनीयता सेटिंग्स',
      data_usage: 'डेटा उपयोग',
      help_center: 'सहायता केंद्र',
      contact_support: 'सहायता से संपर्क करें',
      about: 'के बारे में',
      privacy_policy: 'गोपनीयता नीति',
      terms_conditions: 'नियम और शर्तें',
      delete_account: 'खाता हटाएं',
      
      // Language modal
      select_language: 'भाषा चुनें',
      language_applied: 'भाषा ऐप के सभी टेक्स्ट पर लागू होगी',
      recommended_languages: 'अनुशंसित भाषाएं',
      other_languages: 'अन्य भाषाएं',
    }
  },
  mr: {
    translation: {
      // Common
      welcome: 'स्वागत',
      settings: 'सेटिंग्स',
      language: 'भाषा',
      theme: 'थीम',
      notifications: 'सूचना',
      profile: 'प्रोफाइल',
      dashboard: 'डॅशबोर्ड',
      orders: 'ऑर्डर',
      earnings: 'कमाई',
      logout: 'लॉगआउट',
      save: 'जतन करा',
      cancel: 'रद्द करा',
      confirm: 'पुष्टी करा',
      loading: 'लोड होत आहे...',
      error: 'त्रुटी',
      success: 'यशस्वी',
      info: 'माहिती',
      warning: 'चेतावणी',
      
      // Settings
      push_notifications: 'पुश सूचना',
      location_tracking: 'स्थान ट्रॅकिंग',
      auto_accept_orders: 'ऑटो एक्सेप्ट ऑर्डर',
      sound: 'आवाज',
      vibration: 'कंपन',
      dark_mode: 'डार्क मोड',
      privacy_settings: 'गोपनीयता सेटिंग्स',
      data_usage: 'डेटा वापर',
      help_center: 'मदत केंद्र',
      contact_support: 'मदत संपर्क करा',
      about: 'बद्दल',
      privacy_policy: 'गोपनीयता धोरण',
      terms_conditions: 'नियम आणि अटी',
      delete_account: 'खाते हटवा',
      
      // Language modal
      select_language: 'भाषा निवडा',
      language_applied: 'भाषा ऍपच्या सर्व मजकुरावर लागू होईल',
      recommended_languages: 'शिफारस केलेल्या भाषा',
      other_languages: 'इतर भाषा',
    }
  },
  ta: {
    translation: {
      // Common
      welcome: 'வரவேற்கிறோம்',
      settings: 'அமைப்புகள்',
      language: 'மொழி',
      theme: 'தீம்',
      notifications: 'அறிவிப்புகள்',
      profile: 'சுயவிவரம்',
      dashboard: 'டாஷ்போர்டு',
      orders: 'ஆர்டர்கள்',
      earnings: 'வருவாய்',
      logout: 'வெளியேறு',
      save: 'சேமி',
      cancel: 'ரத்து செய்',
      confirm: 'உறுதிப்படுத்து',
      loading: 'ஏற்றுகிறது...',
      error: 'பிழை',
      success: 'வெற்றி',
      info: 'தகவல்',
      warning: 'எச்சரிக்கை',
      
      // Settings
      push_notifications: 'புஷ் அறிவிப்புகள்',
      location_tracking: 'இருப்பிட கண்காணிப்பு',
      auto_accept_orders: 'ஆட்டோ அக்ஸெப்ட் ஆர்டர்கள்',
      sound: 'ஒலி',
      vibration: 'அதிர்வு',
      dark_mode: 'டார்க் மோட்',
      privacy_settings: 'தனியுரிமை அமைப்புகள்',
      data_usage: 'தரவு பயன்பாடு',
      help_center: 'உதவி மையம்',
      contact_support: 'ஆதரவைத் தொடர்பு கொள்ளுங்கள்',
      about: 'பற்றி',
      privacy_policy: 'தனியுரிமை கொள்கை',
      terms_conditions: 'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
      delete_account: 'கணக்கை நீக்கு',
      
      // Language modal
      select_language: 'மொழியைத் தேர்ந்தெடுக்கவும்',
      language_applied: 'மொழி ஆப்பில் உள்ள அனைத்து உரையிலும் பயன்படுத்தப்படும்',
      recommended_languages: 'பரிந்துரைக்கப்பட்ட மொழிகள்',
      other_languages: 'மற்ற மொழிகள்',
    }
  }
};

// Initialize i18next
i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: __DEV__,
    
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    react: {
      useSuspense: false,
    },
  });

export default i18n;
