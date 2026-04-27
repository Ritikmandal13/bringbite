// ─── SettingsService ───────────────────────────────────────────────────────────
// Manages app settings persistence via AsyncStorage.
// When the backend is ready, add API sync alongside local persistence.
// ────────────────────────────────────────────────────────────────────────────────

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings } from '../api/mockData/profile';
import { MOCK_APP_SETTINGS } from '../api/mockData';

const STORAGE_KEY = '@bringbite_delivery_settings';

// Default settings (match mock data shape)
const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  darkMode: false,
  language: 'en',
  locationTracking: true,
  autoAcceptOrders: false,
  orderAlertVolume: 80,
};

class SettingsService {
  private static instance: SettingsService;
  private cachedSettings: AppSettings | null = null;

  private constructor() {}

  static getInstance(): SettingsService {
    if (!SettingsService.instance) {
      SettingsService.instance = new SettingsService();
    }
    return SettingsService.instance;
  }

  /**
   * Load settings from AsyncStorage, falling back to defaults.
   */
  async getSettings(): Promise<AppSettings> {
    if (this.cachedSettings) return this.cachedSettings;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.cachedSettings = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      } else {
        this.cachedSettings = { ...DEFAULT_SETTINGS };
      }
    } catch (error) {
      console.warn('[SettingsService] Failed to load settings:', error);
      this.cachedSettings = { ...DEFAULT_SETTINGS };
    }

    return this.cachedSettings!;
  }

  /**
   * Update one or more settings and persist immediately.
   */
  async updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...updates };

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      this.cachedSettings = updated;

      // TODO: Sync to backend
      // await api.put(API_ENDPOINTS.SETTINGS.UPDATE, updated);
      console.log('[SettingsService] Settings saved:', Object.keys(updates).join(', '));
    } catch (error) {
      console.warn('[SettingsService] Failed to save settings:', error);
    }

    return updated;
  }

  /**
   * Get a single setting value.
   */
  async getSetting<K extends keyof AppSettings>(key: K): Promise<AppSettings[K]> {
    const settings = await this.getSettings();
    return settings[key];
  }

  /**
   * Reset all settings to defaults.
   */
  async resetSettings(): Promise<AppSettings> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      this.cachedSettings = { ...DEFAULT_SETTINGS };
    } catch (error) {
      console.warn('[SettingsService] Failed to reset settings:', error);
    }
    return this.cachedSettings || DEFAULT_SETTINGS;
  }

  /**
   * Clear cache — useful after logout.
   */
  clearCache(): void {
    this.cachedSettings = null;
  }
}

export default SettingsService;
