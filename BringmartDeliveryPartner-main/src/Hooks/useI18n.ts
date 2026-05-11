import { useTranslation } from 'react-i18next';
import LanguageService, { Language } from '../Services/LanguageService';

export const useI18n = () => {
  const { t, i18n } = useTranslation();

  const changeLanguage = async (language: Language) => {
    try {
      await i18n.changeLanguage(language.code);
      return true;
    } catch (error) { 
      return false;
    }
  };

  const getCurrentLanguage = (): Language => {
    const currentCode = i18n.language;
    return LanguageService.getLanguageByCode(currentCode) || LanguageService.getDefaultLanguage();
  };

  const getAvailableLanguages = (): Language[] => {
    return LanguageService.getAllLanguages();
  };

  const getRecommendedLanguages = (): Language[] => {
    return LanguageService.getRecommendedLanguages();
  };

  const getLanguagesByRegion = (region: string): Language[] => {
    return LanguageService.getLanguagesByRegion(region);
  };

  const getLanguagesGroupedByRegion = () => {
    return LanguageService.getLanguagesGroupedByRegion();
  };

  const searchLanguages = (query: string): Language[] => {
    return LanguageService.searchLanguages(query);
  };

  return {
    t,
    changeLanguage,
    getCurrentLanguage,
    getAvailableLanguages,
    getRecommendedLanguages,
    getLanguagesByRegion,
    getLanguagesGroupedByRegion,
    searchLanguages,
    currentLanguage: getCurrentLanguage(),
    isReady: i18n.isInitialized,
  };
};

export default useI18n;
