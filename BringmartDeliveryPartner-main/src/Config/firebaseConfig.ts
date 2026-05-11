import { initializeApp, getApps, getApp } from '@react-native-firebase/app';
import { APP_CONFIG } from './config';
import { ToastService } from '../Utils/ToastService';

// Firebase configuration from constants
const firebaseConfig = APP_CONFIG.firebase;

// Initialize Firebase
let app;
try {
  // Check if Firebase is already initialized
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
   
  } else {
    app = getApp();
  
  }
} catch (error) {
  ToastService.showError('Firebase initialization error');
  throw error;
}

export default app;
