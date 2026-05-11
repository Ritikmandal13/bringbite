import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_STORAGE_KEY = 'app_settings';

interface AppSettings {
  notifications: boolean;
  locationTracking: boolean;
  autoAccept: boolean;
  darkMode: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  notifications: true,
  locationTracking: true,
  autoAccept: false,
  darkMode: false,
  soundEnabled: true,
  vibrationEnabled: true,
};

class SettingsService {
  /**
   * Get all settings
   */
  static async getSettings(): Promise<AppSettings> {
    try {
      const settingsData = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (settingsData) {
        const parsed = JSON.parse(settingsData);
        // Merge with defaults to ensure all keys exist
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
      return DEFAULT_SETTINGS;
    } catch (error) {
      console.error('Error loading settings:', error);
      return DEFAULT_SETTINGS;
    }
  }

  /**
   * Save settings
   */
  static async saveSettings(settings: Partial<AppSettings>): Promise<void> {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  /**
   * Get specific setting value
   */
  static async getSetting(key: keyof AppSettings): Promise<boolean> {
    try {
      const settings = await this.getSettings();
      const value = settings[key];
      // Return true by default if value is undefined, null, or not explicitly false
      if (value === undefined || value === null) {
        return DEFAULT_SETTINGS[key];
      }
      return value;
    } catch (error) {
      console.error('Error getting setting:', error);
      return DEFAULT_SETTINGS[key];
    }
  }

  /**
   * Update specific setting
   */
  static async updateSetting(key: keyof AppSettings, value: boolean): Promise<void> {
    try {
      await this.saveSettings({ [key]: value });
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  }

  /**
   * Check if sound is enabled
   */
  static async isSoundEnabled(): Promise<boolean> {
    try {
      const enabled = await this.getSetting('soundEnabled');
    
      return enabled;
    } catch (error) {
      console.error('Error checking sound setting:', error);
      return DEFAULT_SETTINGS.soundEnabled; // Return default if error
    }
  }

  /**
   * Check if vibration is enabled
   */
  static async isVibrationEnabled(): Promise<boolean> {
    try {
      const enabled = await this.getSetting('vibrationEnabled');
  
      return enabled;
    } catch (error) {
      console.error('Error checking vibration setting:', error);
      return DEFAULT_SETTINGS.vibrationEnabled; // Return default if error
    }
  }

  /**
   * Initialize default settings if they don't exist
   */
  static async initializeDefaults(): Promise<void> {
    try {
      const existingSettings = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!existingSettings) {
        // Save default settings if none exist
        await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
      
      }
    } catch (error) {
      console.error('Error initializing default settings:', error);
    }
  }
}

export default SettingsService;

