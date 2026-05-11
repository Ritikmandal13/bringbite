import { useLanguage } from '../Contexts/LanguageContext';
import TranslationService from '../Services/TranslationService';
import { useEffect } from 'react';

export const useTranslation = () => {
  const { currentLanguage } = useLanguage();

  // Update translation service when language changes
  useEffect(() => {
    TranslationService.setLanguage(currentLanguage);
  }, [currentLanguage]);

  const t = (key: string, fallback?: string): string => {
    return TranslationService.translate(key, fallback);
  };

  return {
    t,
    currentLanguage,
  };
};

export default useTranslation;
