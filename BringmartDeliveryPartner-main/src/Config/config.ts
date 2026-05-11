// Type declaration for React Native global
declare const __DEV__: boolean;

// App Configuration
export const APP_CONFIG = {
  // App Information
  appName: 'Bringmart Delivery Partner',
  appVersion: '1.0.0',
  buildNumber: '1',
  
  // Company Information
  companyName: 'Bringmart',
  companyDescription: 'E-commerce delivery platform',
  
  // Theme Colors
  primaryColor: '#F9610D',
  secondaryColor: '#FF8A3D',
  
  // API Configuration
  maxRetries: 3,
  
  // Google Maps Configuration
  googleApiKey: 'AIzaSyARVspSpigYaYa67kaqIGbntscP5se9Xxc',
  
  // Firebase Configuration
  firebase: {
    apiKey: "AIzaSyBg6HC-lty5PfINiQViruU_awaYQmQirQI",
    authDomain: "bringmart-6b09e.firebaseapp.com",
    projectId: "bringmart-6b09e",
    storageBucket: "bringmart-6b09e.firebasestorage.app",
    messagingSenderId: "1032180515549",
    appId: "1:1032180515549:android:08e55a367b3abd4b021134",
    databaseURL: "https://bringmart-6b09e-default-rtdb.firebaseio.com"
  },
  
  // App URLs
  urls: {
    baseUrl: 'https://admin.bringmart.in/',
    sellerBaseUrl: 'https://seller.bringmart.in/',   
    apiSlug: 'api/',
    deliverySlug: 'delivery_boy/',
    deliveryboy: 'deliveryboy/',
    customer: 'customer/',
    authUrl: 'https://admin.bringmart.in/', // Use same base URL for consistency
    webUrl: 'https://bringmart.in',
    supportUrl: 'https://support.bringmart.in',
  },
  
  // Sub URLs for different services
  subUrls: {
    login: '/auth/login',
    register: '/auth/register',
    verifyOtp: '/auth/verify-otp',
    profile: '/user/profile',
    orders: '/delivery/orders',
    earnings: '/delivery/earnings',
    notifications: '/notifications',
    settings: '/settings',
  },
  
  // Google Maps API URLs
  googleMaps: {
    GOOGLE_MAP_API:'AIzaSyBdzxjJ8WC3sPqMzrR-DVXtFCeaziz0zcY',
    staticMapBaseUrl: 'https://maps.googleapis.com/maps/api/staticmap',
    apiGeoCode: `https://maps.googleapis.com/maps/api/geocode/json?key=AIzaSyARVspSpigYaYa67kaqIGbntscP5se9Xxc&latlng=`,
    apiGeoCodePlaceNameByPlaceId: `https://maps.googleapis.com/maps/api/place/details/json?key=AIzaSyARVspSpigYaYa67kaqIGbntscP5se9Xxc&placeid=`,
    apiPlacesAutocomplete: `https://maps.googleapis.com/maps/api/place/autocomplete/json?key=AIzaSyARVspSpigYaYa67kaqIGbntscP5se9Xxc&input=`,
    iconUrls: {
      deliveryBoy: 'https://maps.google.com/mapfiles/kml/shapes/motorcycling.png',
      shop: 'https://maps.google.com/mapfiles/kml/shapes/homegardenbusiness.png',
      restaurant: 'https://maps.google.com/mapfiles/kml/shapes/dining.png',
      shopping: 'https://maps.google.com/mapfiles/kml/shapes/shopping.png',
    },
    markerSizes: {
      tiny: 'tiny',
      small: 'small', 
      mid: 'mid',
      normal: 'normal'
    },
    mapTypes: {
      roadmap: 'roadmap',
      satellite: 'satellite',
      hybrid: 'hybrid',
      terrain: 'terrain'
    }
  },
  
  // Feature Flags
  features: {
    enablePushNotifications: true,
    enableLocationTracking: true,
    enableOfflineMode: true,
    enableBiometricAuth: false,
  },
  
  // App Settings
  settings: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'hi', 'es'],
    defaultCurrency: 'USD',
    supportedCurrencies: ['USD', 'EUR', 'INR'],
    maxImageSize: 5 * 1024 * 1024, // 5MB
    maxFileSize: 10 * 1024 * 1024, // 10MB
  },
  
  // Validation Rules
  validation: {
    phoneNumber: {
      minLength: 10,
      maxLength: 15,
      pattern: /^\+?[\d\s\-\(\)]+$/,
    },
    password: {
      minLength: 8,
      maxLength: 128,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    otp: {
      length: 6,
      pattern: /^\d{6}$/,
    },
  },
  
  // Error Messages
  errorMessages: {
    networkError: 'Network connection error. Please check your internet connection.',
    serverError: 'Server error. Please try again later.',
    invalidCredentials: 'Invalid phone number or password.',
    invalidOtp: 'Invalid OTP. Please enter the correct code.',
    sessionExpired: 'Session expired. Please login again.',
    permissionDenied: 'Permission denied. Please check app permissions.',
    locationRequired: 'Location access is required for delivery services.',
    cameraRequired: 'Camera access is required for photo uploads.',
  },
  
  // Success Messages
  successMessages: {
    loginSuccess: 'Login successful!',
    otpSent: 'OTP sent successfully to your phone number.',
    otpVerified: 'OTP verified successfully!',
    profileUpdated: 'Profile updated successfully!',
    orderAccepted: 'Order accepted successfully!',
    orderCompleted: 'Order completed successfully!',
    paymentReceived: 'Payment received successfully!',
  },
};

// Get current environment configuration
export const getCurrentEnvConfig = () => {
  const env = __DEV__ ? 'development' : 'production';
  return env;
};

// Google Maps Utility Functions
export const GoogleMapsUtils = {
  /**
   * Generate static map URL with markers and route
   */
  generateStaticMapUrl: (params: {
    center: { lat: number; lng: number };
    zoom: number;
    size?: { width: number; height: number };
    markers?: Array<{
      lat: number;
      lng: number;
      icon?: string;
      size?: 'tiny' | 'small' | 'mid' | 'normal';
      color?: string;
    }>;
    path?: Array<{ lat: number; lng: number }>;
    pathColor?: string;
    pathWeight?: number;
    mapType?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain';
  }) => {
    const {
      center,
      zoom,
      size = { width: 600, height: 400 },
      markers = [],
      path = [],
      pathColor = '0x4285F4',
      pathWeight = 4,
      mapType = 'roadmap'
    } = params;

    let url = `${APP_CONFIG.googleMaps.staticMapBaseUrl}?`;
    url += `center=${center.lat},${center.lng}`;
    url += `&zoom=${zoom}`;
    url += `&size=${size.width}x${size.height}`;
    url += `&scale=2`;
    url += `&maptype=${APP_CONFIG.googleMaps.mapTypes[mapType]}`;
    url += `&key=${APP_CONFIG.googleMaps.GOOGLE_MAP_API}`;

    // Add markers
    markers.forEach(marker => {
      if (marker.icon) {
        url += `&markers=size:${marker.size || 'small'}|icon:${marker.icon}|${marker.lat},${marker.lng}`;
      } else {
        url += `&markers=color:${marker.color || 'red'}|size:${marker.size || 'small'}|${marker.lat},${marker.lng}`;
      }
    });

    // Add path
    if (path.length > 0) {
      const pathString = path.map(p => `${p.lat},${p.lng}`).join('|');
      url += `&path=color:${pathColor}|weight:${pathWeight}|${pathString}`;
    }

    // Add styling
    url += `&style=feature:poi|element:labels|visibility:off`;
    url += `&style=feature:transit|visibility:off`;

    return url;
  },

  /**
   * Generate delivery map URL with delivery boy and shop markers
   */
  generateDeliveryMapUrl: (params: {
    deliveryBoyLocation: { lat: number; lng: number };
    shopLocation: { lat: number; lng: number };
    zoom?: number;
    deliveryBoyIconSize?: 'tiny' | 'small' | 'mid' | 'normal';
    shopMarkerSize?: 'tiny' | 'small' | 'mid' | 'normal';
    showRoute?: boolean;
    mapSize?: { width: number; height: number };
  }) => {
    const {
      deliveryBoyLocation,
      shopLocation,
      zoom,
      deliveryBoyIconSize = 'tiny',
      shopMarkerSize = 'small',
      showRoute = true,
      mapSize = { width: 600, height: 400 }
    } = params;

    // Calculate center point
    const center = {
      lat: (deliveryBoyLocation.lat + shopLocation.lat) / 2,
      lng: (deliveryBoyLocation.lng + shopLocation.lng) / 2
    };

    // Calculate distance-based zoom if not provided
    const distance = Math.sqrt(
      Math.pow(shopLocation.lat - deliveryBoyLocation.lat, 2) +
      Math.pow(shopLocation.lng - deliveryBoyLocation.lng, 2)
    );
    const calculatedZoom = zoom || (distance > 0.1 ? 11 : distance > 0.05 ? 12 : distance > 0.02 ? 13 : 14);

    return GoogleMapsUtils.generateStaticMapUrl({
      center,
      zoom: calculatedZoom,
      size: mapSize,
      markers: [
        {
          lat: deliveryBoyLocation.lat,
          lng: deliveryBoyLocation.lng,
          color: 'blue',
          size: deliveryBoyIconSize
        },
        {
          lat: shopLocation.lat,
          lng: shopLocation.lng,
          color: 'red',
          size: shopMarkerSize
        }
      ],
      path: showRoute ? [deliveryBoyLocation, shopLocation] : [],
      pathColor: '0x4285F4',
      pathWeight: 4
    });
  },

  /**
   * Calculate distance between two points (in km)
   */
  calculateDistance: (point1: { lat: number; lng: number }, point2: { lat: number; lng: number }) => {
    const R = 6371; // Earth's radius in km
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLng = (point2.lng - point1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  /**
   * Decode polyline string to array of coordinates
   */
  decodePolyline: (encoded: string): Array<{ lat: number; lng: number }> => {
    const poly = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
      let b;
      let shift = 0;
      let result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = ((result & 1) !== 0) ? ~(result >> 1) : (result >> 1);
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = ((result & 1) !== 0) ? ~(result >> 1) : (result >> 1);
      lng += dlng;

      poly.push({ lat: lat / 1e5, lng: lng / 1e5 });
    }
    return poly;
  },

  /**
   * Get route from Google Directions API
   */
  getRouteFromDirections: async (origin: { lat: number; lng: number }, destination: { lat: number; lng: number }): Promise<Array<{ lat: number; lng: number }> | null> => {
    try {
      const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&key=${APP_CONFIG.googleMaps.GOOGLE_MAP_API}&mode=driving`;
      
      const response = await fetch(directionsUrl);
      const data = await response.json();

      if (data.status === 'OK' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        if (route.overview_polyline && route.overview_polyline.points) {
          const decodedPath = GoogleMapsUtils.decodePolyline(route.overview_polyline.points);
          return decodedPath;
        }
      }
      return null;
    } catch (error) {
      console.error('Error fetching directions:', error);
      return null;
    }
  },

  /**
   * Generate delivery map URL with actual route from Directions API
   */
  generateDeliveryMapUrlWithRoute: async (params: {
    deliveryBoyLocation: { lat: number; lng: number };
    shopLocation: { lat: number; lng: number };
    zoom?: number;
    deliveryBoyIconSize?: 'tiny' | 'small' | 'mid' | 'normal';
    shopMarkerSize?: 'tiny' | 'small' | 'mid' | 'normal';
    showRoute?: boolean;
    mapSize?: { width: number; height: number };
  }): Promise<string> => {
    const {
      deliveryBoyLocation,
      shopLocation,
      zoom,
      deliveryBoyIconSize = 'tiny',
      shopMarkerSize = 'small',
      showRoute = true,
      mapSize = { width: 600, height: 400 }
    } = params;

    // Calculate center point
    const center = {
      lat: (deliveryBoyLocation.lat + shopLocation.lat) / 2,
      lng: (deliveryBoyLocation.lng + shopLocation.lng) / 2
    };

    // Calculate distance-based zoom if not provided
    const distance = Math.sqrt(
      Math.pow(shopLocation.lat - deliveryBoyLocation.lat, 2) +
      Math.pow(shopLocation.lng - deliveryBoyLocation.lng, 2)
    );
    const calculatedZoom = zoom || (distance > 0.1 ? 11 : distance > 0.05 ? 12 : distance > 0.02 ? 13 : 14);

    // Get route from Directions API if showRoute is true
    let routePath: Array<{ lat: number; lng: number }> = [];
    if (showRoute) {
      const directionsPath = await GoogleMapsUtils.getRouteFromDirections(deliveryBoyLocation, shopLocation);
      if (directionsPath && directionsPath.length > 0) {
        routePath = directionsPath;
      } else {
        // Fallback to straight line if Directions API fails
        routePath = [deliveryBoyLocation, shopLocation];
      }
    }

    return GoogleMapsUtils.generateStaticMapUrl({
      center,
      zoom: calculatedZoom,
      size: mapSize,
      markers: [
        {
          lat: deliveryBoyLocation.lat,
          lng: deliveryBoyLocation.lng,
          color: 'blue',
          size: deliveryBoyIconSize
        },
        {
          lat: shopLocation.lat,
          lng: shopLocation.lng,
          color: 'red',
          size: shopMarkerSize
        }
      ],
      path: routePath,
      pathColor: '0x4285F4',
      pathWeight: 4
    });
  }
};

// Export default configuration
export default APP_CONFIG;
