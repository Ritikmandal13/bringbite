import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  RefreshControl,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import ConfirmationModal from '../../Components/Common/Modal/ConfirmationModal';
import { useTheme } from '../../Contexts/ThemeContext';
import { useOnlineStatus } from '../../Contexts/OnlineStatusContext';
import { useI18n } from '../../Hooks';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';
import SettingsService from '../../Services/SettingsService';
import LanguageSelectionModal from '../../Components/Common/Modal/LanguageSelectionModal';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  OtpVerification: {
    mobileNumber: string;
  };
  Signup: undefined;
  Main: undefined;
  RegistrationSuccess: undefined;
  Dashboard: undefined;
  Earnings: undefined;
  Orders: undefined;
  Profile: undefined;
  Settings: undefined;
  About: undefined;
  PrivacyPolicy: undefined;
  TermsAndConditions: undefined;
  HelpCenter: undefined;
  ContactSupport: undefined;
};

type SettingsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, themeMode, toggleTheme, isDark } = useTheme();
  const { isOnline, toggleOnlineStatus } = useOnlineStatus();
  const { t, getCurrentLanguage, changeLanguage } = useI18n();
  const currentLanguage = getCurrentLanguage();
  const { user, token } = useAppSelector((state) => state.auth);

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('settings'); // This will be overridden by Footer component
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [headerUserData, setHeaderUserData] = useState<any>(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const isFetchingHeaderUserDataRef = useRef(false);
  const lastHeaderUserDataFetchRef = useRef<number>(0);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [settings, setSettings] = useState({
    notifications: true,
    locationTracking: true,
    autoAccept: false,
    darkMode: false,
    soundEnabled: true,
    vibrationEnabled: true,
  });

  // Fetch user data for header
  const fetchHeaderUserData = useCallback(async () => {
    if (!user?.delivery_boy_id || !token) {
      return;
    }

    // Prevent duplicate calls - throttle to at least 5 seconds between calls
    const now = Date.now();
    const timeSinceLastFetch = now - lastHeaderUserDataFetchRef.current;
    if (isFetchingHeaderUserDataRef.current || timeSinceLastFetch < 5000) {
      return;
    }

    isFetchingHeaderUserDataRef.current = true;
    lastHeaderUserDataFetchRef.current = now;

    try {
      const response = await api.deliveryAPI.getEditProfileData(user.delivery_boy_id, token);
      
      if (response.status === 1 && response.data) {
        const apiData = response.data;
        setHeaderUserData({
          delivery_boy_name: apiData.name || user.delivery_boy_name || user.name,
          delivery_boy_selfie_url: apiData.selfie_url || user.delivery_boy_selfie_url,
        });
      }
    } catch (error: any) {
      console.error('Error fetching header user data:', error);
      // Suppress toast for 429 errors and rate limiting
      if (!error?.message?.includes('429') && !error?.message?.includes('Too many requests')) {
        // Silent fail for header data
      }
    } finally {
      isFetchingHeaderUserDataRef.current = false;
    }
  }, [user?.delivery_boy_id, token]);

  // Load settings from storage on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        // Initialize defaults if they don't exist
        await SettingsService.initializeDefaults();
        const savedSettings = await SettingsService.getSettings();
       
        setSettings(prev => ({ ...prev, ...savedSettings }));
      } catch (error) {
        console.error('Error loading settings:', error);
        // Use default settings if loading fails
        const defaultSettings = await SettingsService.getSettings();
        setSettings(prev => ({ ...prev, ...defaultSettings }));
      }
    };
    loadSettings();
    fetchHeaderUserData();
  }, [fetchHeaderUserData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHeaderUserData();
    setRefreshing(false);
  }, [fetchHeaderUserData]);

  const handleTabPress = useCallback((tab: string) => {
    switch (tab) {
      case 'home':
        navigation.navigate('Dashboard');
        break;
      case 'earnings':
        navigation.navigate('Earnings');
        break;
      case 'orders':
        navigation.navigate('Orders');
        break;
      case 'tripHistory':
        navigation.navigate('TripHistory');
        break;
      case 'profile':
        navigation.navigate('Profile');
        break;
      case 'settings':
        // Already on settings
        break;
      case 'gigs':
        navigation.navigate('Gigs');
        break;
      default:
        break;
    }
  }, [navigation]);

  const handleToggleOnlineStatus = useCallback(async () => {
    const newStatus = !isOnline;
    const result = await toggleOnlineStatus();
    
    if (!result.success && result.error) {
      showToast(result.error, 'error');
      return;
    }
    
    showToast(
      newStatus ? 'You are now online' : 'You are now offline',
      newStatus ? 'success' : 'warning'
    );
  }, [isOnline, toggleOnlineStatus, showToast]);



  const handleSettingToggle = useCallback(async (key: string) => {
    if (key === 'darkMode') {
      // Handle dark mode toggle specifically - immediate response
      const newMode = isDark ? 'light' : 'dark';
      toggleTheme(newMode); // Remove await for instant response
      // Save dark mode setting
      await SettingsService.updateSetting('darkMode', newMode === 'dark');
      
    } else {
      // Handle other settings
      const newValue = !settings[key as keyof typeof settings];
      setSettings(prev => ({
        ...prev,
        [key]: newValue,
      }));
      // Save setting to AsyncStorage
      await SettingsService.updateSetting(key as keyof typeof settings, newValue);
     
    }
  }, [settings, isDark, toggleTheme]);

  const handleLanguageChange = useCallback(() => {
    setShowLanguageModal(true);
  }, []);

  const handleLanguageSelect = useCallback(async (language: any) => {
    try {
      const success = await changeLanguage(language);
      if (success) {
        showToast(`Language changed to ${language.name}`, 'success');
      } else {
        showToast('Failed to change language', 'error');
      }
    } catch (error) {
      showToast('Failed to change language', 'error');
    }
  }, [changeLanguage, showToast]);

  const handleThemeChange = useCallback(() => {
    setShowThemeModal(true);
  }, []);

  const handleThemeSelect = useCallback(async (mode: 'light' | 'dark' | 'system') => {
    toggleTheme(mode); // Remove await for instant response
    setShowThemeModal(false);
  }, [toggleTheme]);

  const handlePrivacySettings = useCallback(() => {
    showToast('Privacy Settings', 'info');
  }, [showToast]);

  const handleDataUsage = useCallback(() => {
    showToast('Data Usage Settings', 'info');
  }, [showToast]);

  const handleAbout = useCallback(() => {
    navigation.navigate('About');
  }, [navigation]);

  const handlePrivacyPolicy = useCallback(() => {
    navigation.navigate('PrivacyPolicy');
  }, [navigation]);

  const handleTermsAndConditions = useCallback(() => {
    navigation.navigate('TermsAndConditions');
  }, [navigation]);

  const handleHelpCenter = useCallback(() => {
    navigation.navigate('HelpCenter');
  }, [navigation]);

  const handleContactSupport = useCallback(() => {
    navigation.navigate('ContactSupport');
  }, [navigation]);

  const handleContactSupportOld = useCallback(() => {
    Alert.alert(
      'Contact Support',
      'How would you like to contact us?',
      [
        { text: 'Email', onPress: () => showToast('Opening email...', 'info') },
        { text: 'Phone', onPress: () => showToast('Opening phone...', 'info') },
        { text: 'Chat', onPress: () => showToast('Opening chat...', 'info') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  }, [showToast]);

  const handleDeleteAccount = useCallback(() => {
    setShowDeleteConfirmation(true);
  }, []);

  const confirmDeleteAccount = useCallback(async () => {
    if (!token) {
      showToast('Authentication required', 'error');
      return;
    }

    setIsDeletingAccount(true);
    try {
      const response = await api.deliveryAPI.deleteAccount(token);
      
      if (response.status === 1) {
        showToast('Account deleted successfully', 'success');
        // Navigate to login or logout user
        // You might want to clear auth state and navigate to login
        navigation.navigate('Introduction');
      } else {
        const message = typeof response.message === 'string' ? response.message : 'Failed to delete account';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      showToast('Failed to delete account', 'error');
    } finally {
      setIsDeletingAccount(false);
      setShowDeleteConfirmation(false);
    }
  }, [token, showToast, navigation]);

  const settingsSections = [
    {
      title: 'General',
      items: [
        {
          icon: 'notifications-outline',
          title: t('push_notifications'),
          subtitle: 'Receive order updates and alerts',
          type: 'switch' as const,
          key: 'notifications',
        },
        {
          icon: 'location-outline',
          title: t('location_tracking'),
          subtitle: 'Allow location tracking for better service',
          type: 'switch' as const,
          key: 'locationTracking',
        },
        {
          icon: 'checkmark-circle-outline',
          title: t('auto_accept_orders'),
          subtitle: 'Automatically accept incoming orders',
          type: 'switch' as const,
          key: 'autoAccept',
        },
        {
          icon: 'language-outline',
          title: t('language'),
          subtitle: currentLanguage.name,
          type: 'action' as const,
          onPress: handleLanguageChange,
        },
        {
          icon: 'color-palette-outline',
          title: 'Theme',
          subtitle: 'Light',
          type: 'action' as const,
          onPress: handleThemeChange,
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: 'volume-high-outline',
          title: 'Sound',
          subtitle: 'Play sounds for notifications',
          type: 'switch' as const,
          key: 'soundEnabled',
        },
        {
          icon: 'phone-portrait-outline',
          title: 'Vibration',
          subtitle: 'Vibrate for notifications',
          type: 'switch' as const,
          key: 'vibrationEnabled',
        },
        {
          icon: 'moon-outline',
          title: 'Dark Mode',
          subtitle: 'Use dark theme',
          type: 'switch' as const,
          key: 'darkMode',
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: 'shield-checkmark-outline',
          title: 'Privacy Settings',
          subtitle: 'Manage your privacy preferences',
          type: 'action' as const,
          onPress: handlePrivacySettings,
        },
        {
          icon: 'analytics-outline',
          title: 'Data Usage',
          subtitle: 'Control data usage and analytics',
          type: 'action' as const,
          onPress: handleDataUsage,
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle-outline',
          title: 'Help Center',
          subtitle: 'Get help and support',
          type: 'action' as const,
          onPress: handleHelpCenter,
        },
        {
          icon: 'chatbubble-outline',
          title: 'Contact Support',
          subtitle: 'Get in touch with our team',
          type: 'action' as const,
          onPress: handleContactSupport,
        },
        {
          icon: 'information-circle-outline',
          title: 'About',
          subtitle: 'App version and information',
          type: 'action' as const,
          onPress: handleAbout,
        },
      ],
    },
    {
      title: 'Legal',
      items: [
        {
          icon: 'document-text-outline',
          title: 'Privacy Policy',
          subtitle: 'How we handle your data',
          type: 'action' as const,
          onPress: handlePrivacyPolicy,
        },
        {
          icon: 'shield-checkmark-outline',
          title: 'Terms and Conditions',
          subtitle: 'Terms of service',
          type: 'action' as const,
          onPress: handleTermsAndConditions,
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          icon: 'trash-outline',
          title: 'Delete Account',
          subtitle: 'Permanently delete your account',
          type: 'action' as const,
          onPress: handleDeleteAccount,
          textColor: COLORS.red500,
        },
      ],
    },
  ];

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

      {/* Header */}
      <CommonHeader
        title="Settings"
        onBackPress={handleBackPress}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
       >

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.cardHeader, { borderBottomColor: theme.colors.outline }]}>
                <Text style={[styles.cardTitle, { color: theme.colors.onSurface }]}>{section.title}</Text>
              </View>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.settingItem,
                    { borderBottomColor: theme.colors.outline },
                    itemIndex === section.items.length - 1 && styles.lastSettingItem,
                  ]}
                  onPress={item.type === 'action' ? item.onPress : () => item.key && handleSettingToggle(item.key)}
                >
                  <View style={styles.settingLeft}>
                    <View style={styles.settingIcon}>
                      <Ionicons name={item.icon as any} size={moderateScale(16)} color={COLORS.primary} />
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={[styles.settingTitle, { color: (item as any).textColor || theme.colors.onSurface }]}>{item.title}</Text>
                      <Text style={[styles.settingSubtitle, { color: theme.colors.onSurfaceVariant }]}>{item.subtitle}</Text>
                    </View>
                  </View>
                  <View style={styles.settingRight}>
                    {item.type === 'switch' && item.key ? (
                      <Switch
                        value={item.key === 'darkMode' ? isDark : (settings[item.key as keyof typeof settings] as boolean)}
                        onValueChange={() => handleSettingToggle(item.key)}
                        trackColor={{ false: COLORS.gray300, true: COLORS.primary + '40' }}
                        thumbColor={item.key === 'darkMode' ? (isDark ? COLORS.primary : COLORS.gray400) : (settings[item.key as keyof typeof settings] ? COLORS.primary : COLORS.gray400)}
                      />
                    ) : (
                      <Ionicons name="chevron-forward" size={moderateScale(16)} color={COLORS.gray400} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* App Version */}
        <View style={styles.versionSection}>
          <Text style={[styles.versionText, { color: theme.colors.onSurfaceVariant }]}>Version 1.0.0</Text>
          <Text style={[styles.copyrightText, { color: theme.colors.onSurfaceVariant }]}>© 2025 Bringmart. All rights reserved.</Text>
        </View>
      </ScrollView>

      {/* Theme Selection Modal */}
      <Modal
        visible={showThemeModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowThemeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowThemeModal(false)}
          />
          <View style={[styles.themeModal, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.outline }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>Select Theme</Text>
              <TouchableOpacity onPress={() => setShowThemeModal(false)}>
                <Ionicons name="close" size={moderateScale(20)} color={theme.colors.onSurface} />
              </TouchableOpacity>
            </View>
            
            <View>
              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { borderColor: theme.colors.outline },
                  themeMode === 'light' && styles.selectedThemeOption,
                ]}
                onPress={() => handleThemeSelect('light')}
              >
                <View style={styles.themeOptionLeft}>
                  <View style={[styles.themeIcon, { backgroundColor: COLORS.lightBlue }]}>
                    <Ionicons name="sunny" size={moderateScale(20)} color={COLORS.primary} />
                  </View>
                  <View>
                    <Text style={[styles.themeOptionTitle, { color: theme.colors.onSurface }]}>Light</Text>
                    <Text style={[styles.themeOptionSubtitle, { color: theme.colors.onSurfaceVariant }]}>Light theme for better visibility</Text>
                  </View>
                </View>
                {themeMode === 'light' && (
                  <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { borderColor: theme.colors.outline },
                  themeMode === 'dark' && styles.selectedThemeOption,
                ]}
                onPress={() => handleThemeSelect('dark')}
              >
                <View style={styles.themeOptionLeft}>
                  <View style={[styles.themeIcon, { backgroundColor: '#2d2d2d' }]}>
                    <Ionicons name="moon" size={moderateScale(20)} color="#ffffff" />
                  </View>
                  <View>
                    <Text style={[styles.themeOptionTitle, { color: theme.colors.onSurface }]}>Dark</Text>
                    <Text style={[styles.themeOptionSubtitle, { color: theme.colors.onSurfaceVariant }]}>Dark theme for better night viewing</Text>
                  </View>
                </View>
                {themeMode === 'dark' && (
                  <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.themeOption,
                  { borderColor: theme.colors.outline },
                  themeMode === 'system' && styles.selectedThemeOption,
                ]}
                onPress={() => handleThemeSelect('system')}
              >
                <View style={styles.themeOptionLeft}>
                  <View style={[styles.themeIcon, { backgroundColor: COLORS.gray100 }]}>
                    <Ionicons name="phone-portrait" size={moderateScale(20)} color={COLORS.gray600} />
                  </View>
                  <View>
                    <Text style={[styles.themeOptionTitle, { color: theme.colors.onSurface }]}>System</Text>
                    <Text style={[styles.themeOptionSubtitle, { color: theme.colors.onSurfaceVariant }]}>Follow system theme preference</Text>
                  </View>
                </View>
                {themeMode === 'system' && (
                  <Ionicons name="checkmark-circle" size={moderateScale(20)} color={COLORS.primary} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Account Confirmation Modal */}
      <ConfirmationModal
        visible={showDeleteConfirmation}
        title="Delete Account"
        message="Are you sure you want to permanently delete your account? This action cannot be undone and all your data will be lost."
        confirmText="Delete Account"
        cancelText="Cancel"
        onConfirm={confirmDeleteAccount}
        onClose={() => setShowDeleteConfirmation(false)}
        loading={isDeletingAccount}
        confirmButtonColor={COLORS.red500}
        type="danger"
      />

      {/* Language Selection Modal */}
      <LanguageSelectionModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onLanguageSelect={handleLanguageSelect}
        currentLanguage={currentLanguage.code}
      />
    </View>
  );
});

SettingsScreen.displayName = 'SettingsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: wp('0%'),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
    marginBottom: verticalScale(SPACING.sm),
  },
  cardTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.gray900,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    padding: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  lastSettingItem: {
    borderBottomWidth: 0,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.normal,
    color: COLORS.gray900,
    marginBottom: verticalScale(SPACING.xs),
  },
  settingSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
  },
  settingRight: {
    marginLeft: scale(SPACING.sm),
  },
  versionSection: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.lg),
    alignItems: 'center',
  },
  versionText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray500,
    marginBottom: verticalScale(SPACING.xs),
  },
  copyrightText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray400,
  },
  // Theme Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
  },
  themeModal: {
    borderTopLeftRadius: BORDER_RADIUS.lg,
    borderTopRightRadius: BORDER_RADIUS.lg,
    paddingTop: verticalScale(SPACING.sm),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  }, 
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: moderateScale(SPACING.sm),   
    borderWidth: 1,  
  },
  selectedThemeOption: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  themeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  themeIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.sm),
  },
  themeOptionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.medium,    
  },
  themeOptionSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
});

export default SettingsScreen;
