/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';

// Register background handler - handles messages when app is in background/quit
messaging().setBackgroundMessageHandler(async remoteMessage => {  
  // Display notification using Notifee
  if (remoteMessage.notification) {
    await notifee.displayNotification({
      title: remoteMessage.notification.title || 'Bringmart',
      body: remoteMessage.notification.body || '',
      data: remoteMessage.data,
      android: {
        channelId: remoteMessage.data?.type === 'order' ? 'order_notifications' : 'default',
        importance: AndroidImportance.HIGH,
        sound: remoteMessage.data?.type === 'order' ? 'order_notify' : 'default',
        pressAction: {
          id: 'default',
        },
        smallIcon: 'ic_launcher',
      },
    });
  }
});

AppRegistry.registerComponent(appName, () => App);
