import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { Platform, Alert, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AndroidImportance } from '@notifee/react-native';

const STORAGE_KEY = 'fcm_token';

class FCMService {
  private static instance: FCMService;
  private fcmToken: string | null = null;
  private unsubscribeTokenRefresh: (() => void) | null = null;
  private unsubscribeForeground: (() => void) | null = null;

  private constructor() {
    this.setupNotificationListeners();
  }

  public static getInstance(): FCMService {
    if (!FCMService.instance) {
      FCMService.instance = new FCMService();
    }
    return FCMService.instance;
  }

  /**
   * Create notification channel for Android
   */
  async createNotificationChannel() {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      await notifee.createChannel({
        id: 'order_notifications',
        name: 'Order Notifications',
        importance: AndroidImportance.HIGH,
        sound: 'order_notify',
        vibration: true,
      });
    }
  }

  /**
   * Request notification permission (required for iOS 10+ and Android 13+)
   */
  async requestPermission(): Promise<boolean> {
    try {
      // For Android 13+ (API 33+), request POST_NOTIFICATIONS permission
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
      }

      // Request Firebase messaging permission
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;     

      return enabled;
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
      return false;
    }
  }

  /**
   * Setup notification listeners
   */
  async setupNotificationListeners() {
    try {
      // Create notification channels
      await this.createNotificationChannel();

      // Request permission for iOS and Android 13+
      await this.requestPermission();

      // Foreground message handler - for when app is open
      this.unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
        

        // Display notification even when app is in foreground
        await this.displayNotification(remoteMessage);
      });
     
      

    
    } catch (error) {
      console.error('❌ Error setting up notification listeners:', error);
    }
  }

  /**
   * Display notification using Notifee
   */
  async displayNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage) {
    try {
      const { notification, data } = remoteMessage;     

      if (notification) {
        // Ensure channel exists
        if (Platform.OS === 'android') {
          await this.createNotificationChannel();
        }

        // Check if notifications are enabled
        const settings = await notifee.getNotificationSettings();        

        if (settings.authorizationStatus === 0) {
          console.warn('⚠️ Notifications are blocked by user');
          return;
        }

        const notificationConfig: any = {
          title: notification.title || 'Bringmart',
          body: notification.body || '',
          data: data,
        };

        // Android specific config
        if (Platform.OS === 'android') {
          const androidConfig: any = {
            channelId: 'default',
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
            smallIcon: 'ic_launcher',
            color: '#F9610D',
            showTimestamp: true,
          };

          // Only set largeIcon if imageUrl is a valid URL string
          const imageUrl = notification.android?.imageUrl;
          if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
            // Validate it's a valid URL (http or https)
            try {
              const url = new URL(imageUrl);
              if (url.protocol === 'http:' || url.protocol === 'https:') {
                androidConfig.largeIcon = imageUrl;
              }
            } catch (e) {
              // Invalid URL, skip largeIcon
              console.warn('⚠️ Invalid imageUrl for notification largeIcon:', imageUrl);
            }
          }

          notificationConfig.android = androidConfig;
        }

        // iOS specific config
        if (Platform.OS === 'ios') {
          notificationConfig.ios = {
            sound: 'default',
          };
        }

        const notificationId = await notifee.displayNotification(notificationConfig);

      
      } 
    } catch (error: any) {
      console.error('❌ Error displaying notification:', error);
    }
  }

  /**
   * Get FCM token
   */
  async getFCMToken(): Promise<string | null> {
    try {
      // Request permission first
      const hasPermission = await this.requestPermission();
      if (!hasPermission) {    
        return null;
      }

      // Get FCM token
      const token = await messaging().getToken();

      if (token) {      
        this.fcmToken = token;

        // Store token in AsyncStorage
        await AsyncStorage.setItem(STORAGE_KEY, token);

        return token;
      } else {     
        return null;
      }
    } catch (error) {
      console.error('❌ Error getting FCM token:', error);
      return null;
    }
  }

  /**
   * Get stored FCM token from AsyncStorage
   */
  async getStoredFCMToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEY);
      return token;
    } catch (error) {
      console.error('❌ Error getting stored FCM token:', error);
      return null;
    }
  }

  /**
   * Get platform name
   */
  getPlatform(): string {
    return Platform.OS === 'ios' ? 'ios' : 'android';
  }

  /**
   * Clear FCM token
   */
  async clearFCMToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      this.fcmToken = null;    
    } catch (error) {
      console.error('❌ Error clearing FCM token:', error);
    }
  }

  /**
   * Setup token refresh listener
   */
  setupTokenRefreshListener() {
    if (!this.unsubscribeTokenRefresh) {
      this.unsubscribeTokenRefresh = messaging().onTokenRefresh(async (newToken) => {        
        this.fcmToken = newToken;
        await AsyncStorage.setItem(STORAGE_KEY, newToken);
      });
    }
  }

  /**
   * Handle notification when app opened from quit state
   */
  async checkInitialNotification() {
    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {      
      return remoteMessage;
    }
    return null;
  }

  /**
   * Initialize FCM Service
   */
  async initialize() {
    try {      

      // Create notification channels
      await this.createNotificationChannel();
    

      // Request permissions
      const hasPermission = await this.requestPermission();
      

      // Setup token refresh listener
      this.setupTokenRefreshListener();

      // Check initial notification
      await this.checkInitialNotification();


    } catch (error) {
      console.error('❌ Error initializing FCM Service:', error);
    }
  }

  /**
   * Show local notification
   */
  async showLocalNotification(title: string, body: string, data?: any) {
    try {
  ;

      // Ensure channel exists
      if (Platform.OS === 'android') {
        await this.createNotificationChannel();
      }

      const notificationId = await notifee.displayNotification({
        title: title,
        body: body,
        data: data,
        android: {
          channelId: 'default',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          smallIcon: 'ic_launcher',
          color: '#F9610D',
          showTimestamp: true,
        },
        ios: {
          sound: 'default',
        },
      });

    
      return notificationId;
    } catch (error: any) {
      console.error('❌ Error showing local notification:', error);
      console.error('Error message:', error?.message);
      return null;
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.unsubscribeTokenRefresh) {
      this.unsubscribeTokenRefresh();
    }
    if (this.unsubscribeForeground) {
      this.unsubscribeForeground();
    }
  }
}

// Export singleton instance
const fcmService = FCMService.getInstance();
export default fcmService;

