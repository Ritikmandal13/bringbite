import { Platform } from 'react-native';
import { getHash, startOtpListener, removeListener } from 'react-native-otp-verify';
import { request, PERMISSIONS, RESULTS, check } from 'react-native-permissions';
import { ToastService } from '../Utils/ToastService';

export interface AutoReadOTPResult {
  success: boolean;
  otp?: string;
  message?: string;
  error?: string;
}

class AutoReadOTPService {
  private static instance: AutoReadOTPService;
  private isListening: boolean = false;
  private otpHandler: ((otp: string) => void) | null = null;

  public static getInstance(): AutoReadOTPService {
    if (!AutoReadOTPService.instance) {
      AutoReadOTPService.instance = new AutoReadOTPService();
    }
    return AutoReadOTPService.instance;
  }

  // Check if auto-read is supported on the current platform
  isSupported(): boolean {
    return Platform.OS === 'android';
  }

  // Start listening for OTP messages
  async startListening(): Promise<AutoReadOTPResult> {
    if (!this.isSupported()) {
      return {
        success: false,
        message: 'Auto-read OTP is only supported on Android',
      };
    }

    if (this.isListening) {
      return {
        success: false,
        message: 'Already listening for OTP',
      };
    }

    try {
      // Note: SMS Retriever API doesn't require READ_SMS permission
      // But we'll request it as optional for better compatibility
      try {
        await this.requestSMSPermission();
      } catch (permError) {
        console.warn('⚠️ SMS permission request failed (continuing anyway):', permError);
      }

      // Get app hash for verification (optional - for debugging)
      try {
        const hash = await getHash();
     
      } catch (hashError) {
        console.warn('⚠️ Could not get app hash:', hashError);
      }

      // Start listening for OTP using react-native-otp-verify
      // SMS Retriever API works without READ_SMS permission
      try {
        // Start OTP listener with callback
        startOtpListener((message: string) => {
         
          const otp = this.extractOTPFromMessage(message);
          if (otp && otp.length >= 4) {
            this.isListening = false;
            if (this.otpHandler) {
              this.otpHandler(otp);
            }
            // Stop listening after successful OTP detection
            this.stopListening();
          }
        });

        this.isListening = true;

        return {
          success: true,
          message: 'Started listening for OTP',
        };
      } catch (error: any) {
        ToastService.showError('Error starting OTP verify');
        return {
          success: false,
          error: error.message || 'Failed to start OTP listener',
        };
      }

    } catch (error: any) {
      ToastService.showError('Error starting OTP listener');
      return {
        success: false,
        error: error.message || 'Failed to start OTP listener',
      };
    }
  }

  // Stop listening for OTP messages
  stopListening(): void {
    if (this.isListening) {
      try {
        removeListener();
        this.isListening = false;
      } catch (error) {
        ToastService.showError('Error stopping OTP listener');
        this.isListening = false;
      }
    }
  }

  // Set OTP handler callback
  setOTPHandler(handler: (otp: string) => void): void {
    this.otpHandler = handler;
  }


  // Request SMS permission using react-native-permissions
  private async requestSMSPermission(): Promise<boolean> {
    try {
      if (Platform.OS !== 'android') {
        return false;
      }

      // Check current permission status
      const checkResult = await check(PERMISSIONS.ANDROID.READ_SMS);
      
      if (checkResult === RESULTS.GRANTED) {
        return true;
      }

      if (checkResult === RESULTS.BLOCKED || checkResult === RESULTS.UNAVAILABLE) {
        console.warn('SMS permission is blocked or unavailable');
        return false;
      }

      // Request permission
      const requestResult = await request(PERMISSIONS.ANDROID.READ_SMS);
      
      return requestResult === RESULTS.GRANTED;
    } catch (error) {
      ToastService.showError('Error requesting SMS permission');
      return false;
    }
  }


  // Extract OTP from SMS message
  private extractOTPFromMessage(message: string): string | null {
    // Common OTP patterns
    const patterns = [
      /\b(\d{6})\b/, // 6-digit OTP
      /\b(\d{4})\b/, // 4-digit OTP
      /verification code[:\s]*(\d{6})/i, // "verification code: 123456"
      /code[:\s]*(\d{6})/i, // "code: 123456"
      /otp[:\s]*(\d{6})/i, // "otp: 123456"
      /pin[:\s]*(\d{6})/i, // "pin: 123456"
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  }

  // Check if currently listening
  isCurrentlyListening(): boolean {
    return this.isListening;
  }
}

export default AutoReadOTPService.getInstance();