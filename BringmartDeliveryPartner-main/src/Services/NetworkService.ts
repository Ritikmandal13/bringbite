import NetInfo from '@react-native-community/netinfo';
import { Alert } from 'react-native';

class NetworkService {
  private static instance: NetworkService;
  private isConnected: boolean = true;
  private connectionType: string | null = null;

  private constructor() {
    this.setupNetworkListener();
  }

  public static getInstance(): NetworkService {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  /**
   * Setup network state listener
   */
  private setupNetworkListener() {
    NetInfo.addEventListener(state => {
      this.isConnected = state.isConnected ?? false;
      this.connectionType = state.type;

      // Show alert if connection is lost
      if (!this.isConnected) {
        this.showNetworkAlert();
      }
    });
  }

  /**
   * Check current network connectivity
   */
  async checkConnectivity(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      this.isConnected = state.isConnected ?? false;
      this.connectionType = state.type;

      return this.isConnected;
    } catch (error) {
      console.error('❌ Error checking network connectivity:', error);
      return false;
    }
  }

  /**
   * Get current network status
   */
  getNetworkStatus() {
    return {
      isConnected: this.isConnected,
      type: this.connectionType
    };
  }

  /**
   * Show network connectivity alert
   */
  private showNetworkAlert() {
    Alert.alert(
      'No Internet Connection',
      'Please check your internet connection and try again.',
      [
        {
          text: 'Retry',
          onPress: () => this.checkConnectivity()
        },
        {
          text: 'OK',
          style: 'default'
        }
      ]
    );
  }

  /**
   * Validate network before API call
   */
  async validateNetworkBeforeAPI(): Promise<boolean> {
    const isConnected = await this.checkConnectivity();

    if (!isConnected) {
      this.showNetworkAlert();
      return false;
    }

    return true;
  }

  /**
   * Get network quality indicator
   */
  getNetworkQuality(): 'excellent' | 'good' | 'fair' | 'poor' | 'unknown' {
    if (!this.isConnected) return 'unknown';

    switch (this.connectionType) {
      case 'wifi':
        return 'excellent';
      case 'cellular':
        return 'good';
      case 'ethernet':
        return 'excellent';
      case 'bluetooth':
        return 'fair';
      case 'vpn':
        return 'good';
      default:
        return 'unknown';
    }
  }
}

// Export singleton instance
const networkService = NetworkService.getInstance();
export default networkService;
