import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { Platform, Alert } from 'react-native';
import '../Config/firebaseConfig'; // Import the configuration
import { ToastService } from '../Utils/ToastService';

export interface OTPResult {
  success: boolean;
  message: string;
  confirmation?: any;
}

export interface OTPVerificationResult {
  success: boolean;
  message: string;
  user?: any;
}

class OTPService {
  private static instance: OTPService;
  private confirmation: any = null;
  private lastOTPSentTime: number = 0;
  private readonly OTP_COOLDOWN_MS = 30000; // 30 seconds cooldown between OTP sends

  public static getInstance(): OTPService {
    if (!OTPService.instance) {
      OTPService.instance = new OTPService();
    }
    return OTPService.instance;
  }

  // Check if Firebase is initialized
  static checkFirebaseInitialization(): boolean {
    try {
      // This will throw an error if Firebase is not initialized
      auth().app;
      return true;
    } catch (error) {
      ToastService.showError('Firebase not initialized');
      return false;
    }
  }


  // Send OTP to phone number
  async sendOTP(phoneNumber: string): Promise<OTPResult> {
    try {
      // Check if Firebase is initialized
      if (!OTPService.checkFirebaseInitialization()) {
        return {
          success: false,
          message: 'Firebase is not initialized. Please check your configuration.',
        };
      }

      // Check if OTP was sent recently to prevent duplicate sends
      const currentTime = Date.now();
      const timeSinceLastOTP = currentTime - this.lastOTPSentTime;

      if (timeSinceLastOTP < this.OTP_COOLDOWN_MS) {
        const remainingTime = Math.ceil((this.OTP_COOLDOWN_MS - timeSinceLastOTP) / 1000);
        return {
          success: false,
          message: `Please wait ${remainingTime} seconds before requesting another OTP.`,
        };
      }

      // Format phone number with country code
      const formattedNumber = this.formatPhoneNumber(phoneNumber);

      let confirmation;

      // For Android, we need to handle reCAPTCHA verification
      if (Platform.OS === 'android') {
        try {
          // Try to send OTP with reCAPTCHA verification
          confirmation = await auth().signInWithPhoneNumber(formattedNumber, true);
        } catch (recaptchaError: any) {         
          confirmation = await auth().signInWithPhoneNumber(formattedNumber, false);
          return {
            success: false,
            message: 'reCAPTCHA verification failed. Please try again.',
          };
        }
      } else {
        // For iOS, use the standard method
        confirmation = await auth().signInWithPhoneNumber(formattedNumber);
        return {
          success: true,
          message: 'OTP sent successfully',
          confirmation: confirmation,
        };
      }

      // If we reach here, OTP was sent successfully
      this.confirmation = confirmation;
      this.lastOTPSentTime = Date.now(); // Record the time when OTP was sent

      return {
        success: true,
        message: 'OTP sent successfully',
        confirmation: confirmation,
      };

    } catch (error: any) {
      ToastService.showError('Error sending OTP');

      // ALWAYS update lastOTPSentTime on ANY error to prevent rapid retries
      this.lastOTPSentTime = Date.now();

      let errorMessage = 'Failed to send OTP. Please try again.';

      if (error.code === 'auth/invalid-phone-number') {
        errorMessage = 'Invalid phone number format';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many requests. Please try again later.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.code === 'auth/missing-recaptcha-token') {
        errorMessage = 'reCAPTCHA verification required. Please check your Firebase Console configuration.';
      } else if (error.code === 'auth/app-not-authorized') {
        errorMessage = 'App not authorized. Please add SHA fingerprints to Firebase Console.';
      } else if (error.code === 'auth/captcha-check-failed') {
        errorMessage = 'reCAPTCHA verification failed. Please try again.';
      } else if (error.message?.includes('No Firebase App')) {
        errorMessage = 'Firebase configuration issue. Please check your configuration.';
      } else if (error.code === 'auth/quota-exceeded') {
        errorMessage = 'SMS quota exceeded. Please try again later.';
      }

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  // Verify OTP
  async verifyOTP(code: string): Promise<OTPVerificationResult> {
    try {
      if (!this.confirmation) {
        return {
          success: false,
          message: 'No confirmation found. Please request OTP again.',
        };
      }

      await this.confirmation.confirm(code);

      // Clear confirmation after successful verification
      this.confirmation = null;

      return {
        success: true,
        message: 'OTP verified successfully',
        user: auth().currentUser,
      };
    } catch (error: any) {
      ToastService.showError('Invalid code');

      let errorMessage = 'Invalid OTP. Please try again.';

      if (error.code === 'auth/invalid-verification-code') {
        errorMessage = 'Invalid OTP code';
      } else if (error.code === 'auth/code-expired') {
        errorMessage = 'OTP has expired. Please request a new one.';
      } else if (error.code === 'auth/session-expired') {
        errorMessage = 'Session expired. Please request OTP again.';
      }

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  // Format phone number
  private formatPhoneNumber(phoneNumber: string): string {
    // Ensure it starts with '+' and has country code
    if (phoneNumber.startsWith('+91')) {
      return phoneNumber;
    } else if (phoneNumber.startsWith('91')) {
      return `+${phoneNumber}`;
    } else {
      return `+91${phoneNumber}`;
    }
  }

  // Check if phone number is a test number (for development)
  private isTestPhoneNumber(phoneNumber: string): boolean {
    const testNumbers = [
      '+91 9999999999',
      '+919999999999',
      '9999999999',
      '+1 6505553434',
      '+16505553434',
      '6505553434'
    ];
    return testNumbers.includes(phoneNumber);
  }

  // Check if user is logged in
  getCurrentUser() {
    return auth().currentUser;
  }

  // Check if OTP can be sent (not in cooldown period)
  canSendOTP(): { canSend: boolean; remainingTime?: number } {
    const currentTime = Date.now();
    const timeSinceLastOTP = currentTime - this.lastOTPSentTime;

    if (timeSinceLastOTP < this.OTP_COOLDOWN_MS) {
      const remainingTime = Math.ceil((this.OTP_COOLDOWN_MS - timeSinceLastOTP) / 1000);
      return { canSend: false, remainingTime };
    }

    return { canSend: true };
  }

  // Reset cooldown (useful for testing or when user changes phone number)
  resetCooldown(): void {
    this.lastOTPSentTime = 0;
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      await auth().signOut();
      this.confirmation = null;
      this.lastOTPSentTime = 0; // Reset the timestamp
    } catch (error) {
      ToastService.showError('Error signing out');
      throw error;
    }
  }

  // Get app hash for SMS verification (for auto-read OTP)
  async getAppHash(): Promise<string> {
    try {
      // This method should be called from the React Native side using react-native-otp-verify
      // We'll return a placeholder here as the actual implementation is in the React Native layer
      return 'App hash should be retrieved using RNOtpVerify.getHash()';
    } catch (error) {
      ToastService.showError('Error getting app hash');
      throw error;
    }
  }
}

export default OTPService.getInstance();
