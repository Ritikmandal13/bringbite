import Sound from 'react-native-sound';
import { ToastService } from '../Utils/ToastService';

class SoundService {
  private notificationSound: Sound | null = null;
  private isInitialized = false;

  /**
   * Initialize the order notification sound
   */
  initializeOrderNotificationSound = (): void => {
    // If already initialized, don't reinitialize
    if (this.isInitialized && this.notificationSound) {
      return;
    }

    try {
      // Enable playback in silence mode
      Sound.setCategory('Playback');

      // Initialize the sound
      // The audio file should be placed in:
      // Android: android/app/src/main/res/raw/order_notify.wav (underscore, not hyphen)
      // iOS: ios/BringmartDeliveryPartner/Resources/order_notify.wav (underscore, not hyphen)
      this.notificationSound = new Sound('order_notify.wav', Sound.MAIN_BUNDLE, (error) => {
        if (error) {          
          this.notificationSound = null;
          this.isInitialized = false;
          return;
        }     
        
        // Add null check before setting properties
        if (this.notificationSound) {
          // Set volume (0.0 to 1.0)
          this.notificationSound.setVolume(0.8);
          
          // Set to loop continuously (must be set after sound is loaded)
          this.notificationSound.setNumberOfLoops(-1); // -1 means infinite loop     
          
          this.isInitialized = true;
        }
      });
      
    } catch (error) {
      ToastService.showError('Error initializing order notification sound');
      this.notificationSound = null;
      this.isInitialized = false;
    }
  };

  /**
   * Play the order notification sound
   */
  playOrderNotification = (): void => {   
    
    if (!this.notificationSound || !this.isInitialized) {
      console.warn('⚠️ Order notification sound not initialized');
      return;
    }

    try {
      this.notificationSound.play((success) => {
        if (success) {        
          
          // Continuous playback is handled by setNumberOfLoops(-1) in initialization
        } else {
          ToastService.showError('Failed to play order notification sound');
        }
      });
    } catch (error) {
      ToastService.showError('Error playing order notification sound');
    }
  };

  /**
   * Stop the order notification sound
   */
  stopOrderNotification = (): void => {
    if (!this.notificationSound) {
      return;
    }

    try {
      this.notificationSound.stop(() => {
        return;
      });
    } catch (error) {
      return;
    }
  };

  /**
   * Pause the order notification sound
   */
  pauseOrderNotification = (): void => {
    if (!this.notificationSound) {
      return;
    }

    try {
      this.notificationSound.pause(() => {
        return;
      });
    } catch (error) {
      return;
    }
  };

  /**
   * Check if sound is currently playing
   */
  isPlaying = (): boolean => {
    const playing = this.notificationSound ? this.notificationSound.isPlaying() : false;
   
    return playing;
  };

  /**
   * Get sound status and configuration
   */
  getSoundStatus = (): void => {
    if (!this.notificationSound) {

      return;
    }   
   
  };

  /**
   * Set volume for the notification sound
   */
  setVolume = (volume: number): void => {
    if (!this.notificationSound) {
      return;
    }

    try {
      // Clamp volume between 0.0 and 1.0
      const clampedVolume = Math.max(0.0, Math.min(1.0, volume));
      this.notificationSound.setVolume(clampedVolume);    
    } catch (error) {
      return;
    }
  };

  /**
   * Release sound resources
   */
  release = (): void => {
    if (this.notificationSound) {
      try {
        this.notificationSound.stop(() => {
          this.notificationSound?.release();
          this.notificationSound = null;
          this.isInitialized = false;      
        });
      } catch (error) {
        ToastService.showError('Error releasing sound');
      }
    }
  };

  /**
   * Get initialization status
   */
  getInitializationStatus = (): boolean => {
    return this.isInitialized;
  };
}

// Export a singleton instance
const soundService = new SoundService();
export default soundService;
