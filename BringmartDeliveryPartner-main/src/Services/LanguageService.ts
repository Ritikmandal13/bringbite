import languagesData from '../Data/languages.json';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
  isRecommended: boolean;
}

export interface LanguageRegion {
  name: string;
  languages: string[];
}

export interface LanguagesData {
  languages: Language[];
  regions: LanguageRegion[];
}

class LanguageService {
  private static languagesData: LanguagesData = languagesData;



  /**
   * Get all available languages
   */
  static getAllLanguages(): Language[] {
    return this.languagesData.languages;
  }

  /**
   * Get recommended languages (English, Hindi, and regional languages)
   */
  static getRecommendedLanguages(): Language[] {
    return this.languagesData.languages.filter(lang => lang.isRecommended);
  }

  /**
   * Get languages by region
   */
  static getLanguagesByRegion(region: string): Language[] {
    return this.languagesData.languages.filter(lang => lang.region === region);
  }

  /**
   * Get all regions
   */
  static getAllRegions(): LanguageRegion[] {
    return this.languagesData.regions;
  }

  /**
   * Get language by code
   */
  static getLanguageByCode(code: string): Language | undefined {
    return this.languagesData.languages.find(lang => lang.code === code);
  }

  /**
   * Get languages grouped by region
   */
  static getLanguagesGroupedByRegion(): { [region: string]: Language[] } {
    const grouped: { [region: string]: Language[] } = {};
    
    this.languagesData.languages.forEach(language => {
      if (!grouped[language.region]) {
        grouped[language.region] = [];
      }
      grouped[language.region].push(language);
    });

    return grouped;
  }

  /**
   * Get popular languages (English, Hindi, and top regional languages)
   */
  static getPopularLanguages(): Language[] {
    const popularCodes = ['en', 'hi', 'mr', 'ta', 'kn', 'te', 'ml', 'gu', 'bn', 'pa', 'or'];
    return this.languagesData.languages.filter(lang => popularCodes.includes(lang.code));
  }

  /**
   * Search languages by name or native name
   */
  static searchLanguages(query: string): Language[] {
    const lowercaseQuery = query.toLowerCase();
    return this.languagesData.languages.filter(lang => 
      lang.name.toLowerCase().includes(lowercaseQuery) ||
      lang.nativeName.toLowerCase().includes(lowercaseQuery) ||
      lang.region.toLowerCase().includes(lowercaseQuery)
    );
  }

  /**
   * Get default language (English)
   */
  static getDefaultLanguage(): Language {
    return this.getLanguageByCode('en') || this.languagesData.languages[0];
  }
}

export default LanguageService;
