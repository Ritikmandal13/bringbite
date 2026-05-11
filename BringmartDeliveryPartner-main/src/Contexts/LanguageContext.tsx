import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LanguageService, { Language } from '../Services/LanguageService';
import { ToastService } from '../Utils/ToastService';

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => Promise<void>;
  isLanguageLoading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const DEFAULT_LANGUAGE: Language = LanguageService.getDefaultLanguage();

const LANGUAGE_STORAGE_KEY = '@bringmart_language';

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [isLanguageLoading, setIsLanguageLoading] = useState(true);

  // Load saved language on app start
  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      setIsLanguageLoading(true);
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      
      if (savedLanguage) {
        const parsedLanguage = JSON.parse(savedLanguage);
        setCurrentLanguage(parsedLanguage);
      } else {
        // If no saved language, use device locale if available
        // For now, we'll stick with English as default
        setCurrentLanguage(DEFAULT_LANGUAGE);
      }
    } catch (error) {
      ToastService.showError('Error loading saved language');
      setCurrentLanguage(DEFAULT_LANGUAGE);
    } finally {
      setIsLanguageLoading(false);
    }
  };

  const setLanguage = async (language: Language) => {
    try {
      setCurrentLanguage(language);
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, JSON.stringify(language));
    } catch (error) {
      ToastService.showError('Error saving language');
    }
  };

  const value: LanguageContextType = {
    currentLanguage,
    setLanguage,
    isLanguageLoading,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default LanguageContext;
