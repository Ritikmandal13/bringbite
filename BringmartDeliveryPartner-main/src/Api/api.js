import { Platform } from 'react-native';
import { API_ENDPOINTS, EXTERNAL_API_ENDPOINTS } from './apiEndPointCollections';
import { APP_CONFIG } from '../Config/config';
import networkService from '../Services/NetworkService';
import { handleUnauthorizedError } from '../Utils/AuthService';
import { ToastService } from '../Utils/ToastService';

// API Configuration
const API_CONFIG = {
  baseURL: APP_CONFIG.urls.baseUrl,
  baseUrl: APP_CONFIG.urls.baseUrl,
  sellerBaseUrl: APP_CONFIG.urls.sellerBaseUrl,
  apiSlug: APP_CONFIG.urls.apiSlug,
  deliverySlug: APP_CONFIG.urls.deliverySlug,
  deliveryboy: APP_CONFIG.urls.deliveryboy,
  customer: APP_CONFIG.urls.customer,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': 'BringmartDeliveryPartner/1.0 (Android)',
  },
};

// Google Maps API Key
const GOOGLE_MAPS_API_KEY = APP_CONFIG.googleApiKey;

/**
 * Helper function to handle 401 errors - logout and navigate to login
 */
const handle401Error = () => {
  // Use setTimeout to avoid blocking the current error flow
  setTimeout(() => {
    handleUnauthorizedError();
  }, 100);
};

// Enhanced fetch wrapper with better error handling for React Native
const simpleFetch = async (url, options = {}) => {
  const defaultOptions = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'BringmartDeliveryPartner/1.0 (Android)',
      'Cache-Control': 'no-cache',
      ...options.headers,
    },
    timeout: 30000,
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);

    if (!response.ok) {
      const errorText = await response.text();

      // Handle specific error cases
      if (response.status === 401) {
        // Handle 401 Unauthorized - logout user and navigate to login
        handleUnauthorizedError();
        throw new Error('Unauthorized: Please login again');
      } else if (response.status === 403) {
        throw new Error('Forbidden: Access denied');
      } else if (response.status === 404) {
        throw new Error('Not found: API endpoint not available');
      } else if (response.status === 429) {
        throw new Error('Too many requests: Please wait a moment');
      } else if (response.status >= 500) {
        throw new Error('Server error: Please try again later');
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    }

    return response;
  } catch (error) {

    // Handle specific React Native networking issues
    if (error.message.includes('Network request failed') ||
      error.message.includes('fetch failed') ||
      error.message.includes('Unable to resolve host') ||
      error.message.includes('Connection refused') ||
      error.message.includes('timeout')) {
      throw new Error('Network connection error: Please check your internet connection and try again');
    }

    throw error;
  }
};

// Utility function to check if a point is inside a polygon
const isPointInPolygon = (point, polygon) => {
  const { lat, lng } = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const { lat: lati, lng: lngi } = polygon[i];
    const { lat: latj, lng: lngj } = polygon[j];

    if (((lngi > lng) !== (lngj > lng)) &&
      (lat < (latj - lati) * (lng - lngi) / (lngj - lngi) + lati)) {
      inside = !inside;
    }
  }

  return inside;
};

// Location API Methods
const ORDER_REQUEST_WINDOW_MS = 60000; // 1 minute
let lastOrderRequestTime = 0;
let lastOrderResponse = null;
let orderRequestPromise = null;

export const locationAPI = {
  // Get current location from device using React Native Geolocation
  getCurrentLocation: () => {
    return new Promise((resolve, reject) => {
      // For React Native, we'll use the Geolocation from react-native-geolocation-service
      // This method will be called from the component with proper permissions
      reject(new Error('Use detectLocation method from component instead'));
    });
  },

  getCities: async () => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.apiSlug}${API_CONFIG.deliverySlug}${API_ENDPOINTS.GET_CITIES}`;

    try {

      const response = await simpleFetch(url, {
        method: 'GET',
      });

      const jsonData = await response.json();
      return jsonData;

    } catch (error) {
      throw new Error(`API Error: ${error.message}`);
    }
  },

  // Check if location is within service area
  checkLocationAvailability: async (latitude, longitude) => {
    try {
      const citiesResponse = await locationAPI.getCities();

      if (citiesResponse.status === 1 && citiesResponse.data && citiesResponse.data.length > 0) {
        const userPoint = { lat: parseFloat(latitude), lng: parseFloat(longitude) };

        for (const city of citiesResponse.data) {
          if (city.geolocation_type === 'polygon' && city.boundary_points) {
            try {
              const boundaryPoints = JSON.parse(city.boundary_points);
              if (isPointInPolygon(userPoint, boundaryPoints)) {
                return {
                  success: true,
                  isAvailable: true,
                  city: city,
                  message: `Delivery available in ${city.name}, ${city.state}`
                };
              }
            } catch (error) {
              showToast('Error parsing boundary points for city', 'error');
            }
          }
        }

        return {
          success: true,
          isAvailable: false,
          message: 'Delivery is not available in your current location. Please select a different city.',
          availableCities: citiesResponse.data
        };
      } else {
        return {
          success: false,
          isAvailable: false,
          message: 'Unable to fetch service areas. Please try again.',
          error: 'Failed to fetch cities data'
        };
      }
    } catch (error) {
      showToast('Error checking location availability', 'error');
      return {
        success: false,
        isAvailable: false,
        message: 'Unable to check location availability. Please try again.',
        error: error.message
      };
    }
  },

  // Get city from coordinates using Google Geocoding API
  getCityFromCoordinates: async (latitude, longitude) => {
    try {
      const url = `${APP_CONFIG.googleMaps.apiGeoCode}${latitude},${longitude}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const firstResult = data.results[0];
        const addressComponents = firstResult.address_components;
        const formattedAddress = firstResult.formatted_address;

        // Extract location information
        const locationInfo = {
          street_number: '',
          route: '',
          sublocality_level_1: '',
          sublocality_level_2: '',
          locality: '',
          administrative_area_level_1: '',
          administrative_area_level_2: '',
          administrative_area_level_3: '',
          country: '',
          postal_code: ''
        };

        // Parse address components
        addressComponents.forEach((component) => {
          const types = component.types;
          const longName = component.long_name;

          if (types.includes('street_number')) {
            locationInfo.street_number = longName;
          } else if (types.includes('route')) {
            locationInfo.route = longName;
          } else if (types.includes('sublocality_level_1')) {
            locationInfo.sublocality_level_1 = longName;
          } else if (types.includes('sublocality_level_2')) {
            locationInfo.sublocality_level_2 = longName;
          } else if (types.includes('locality')) {
            locationInfo.locality = longName;
          } else if (types.includes('administrative_area_level_1')) {
            locationInfo.administrative_area_level_1 = longName;
          } else if (types.includes('administrative_area_level_2')) {
            locationInfo.administrative_area_level_2 = longName;
          } else if (types.includes('administrative_area_level_3')) {
            locationInfo.administrative_area_level_3 = longName;
          } else if (types.includes('country')) {
            locationInfo.country = longName;
          } else if (types.includes('postal_code')) {
            locationInfo.postal_code = longName;
          }
        });

        // Build comprehensive location string
        const locationParts = [];

        if (locationInfo.sublocality_level_2) {
          locationParts.push(locationInfo.sublocality_level_2);
        }

        if (locationInfo.sublocality_level_1 && !locationParts.includes(locationInfo.sublocality_level_1)) {
          locationParts.push(locationInfo.sublocality_level_1);
        }

        if (locationInfo.locality && !locationParts.includes(locationInfo.locality)) {
          locationParts.push(locationInfo.locality);
        }

        if (locationInfo.administrative_area_level_1 && !locationParts.includes(locationInfo.administrative_area_level_1)) {
          locationParts.push(locationInfo.administrative_area_level_1);
        }

        const finalLocation = locationParts.length > 0 ? locationParts.join(', ') : formattedAddress.split(',')[0];

        return {
          success: true,
          location: finalLocation,
          fullAddress: formattedAddress,
          coordinates: { latitude, longitude },
          details: locationInfo,
        };
      } else {
        // Fallback to coordinates
        const coordString = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        return {
          success: false,
          location: coordString,
          coordinates: { latitude, longitude },
          error: 'Unable to get city name from coordinates',
        };
      }
    } catch (error) {
      // Fallback to coordinates if API fails
      const coordString = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      return {
        success: false,
        location: coordString,
        coordinates: { latitude, longitude },
        error: error.message,
      };
    }
  },

  // Get current location with city name
  getCurrentLocationWithCity: async () => {
    try {
      const location = await locationAPI.getCurrentLocation();
      const cityData = await locationAPI.getCityFromCoordinates(location.latitude, location.longitude);

      return {
        ...location,
        ...cityData,
      };
    } catch (error) {
      throw error;
    }
  },
};

// Auth API Methods
export const authAPI = {
  verifyOtp: async (otpData) => {
    const url = `${API_CONFIG.baseURL}${API_ENDPOINTS.VERIFY_OTP}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(otpData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Email login
  loginWithEmail: async (email, password) => {
    // Construct URL properly - baseUrl already has trailing slash, endpoint has leading slash
    // This creates: https://admin.bringmart.in/api/login
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.apiSlug}${API_ENDPOINTS.LOGIN}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          type: 4, // Delivery Boy type
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      console.log('response', response);
      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Login failed');
      throw error;
    }
  },
};

// User API Methods


// Delivery API Methods
export const deliveryAPI = {
  getOrders: async () => {
    const url = `${API_CONFIG.baseURL}${API_ENDPOINTS.ORDERS}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  getOrderDetails: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ACTIVE_ORDER_DETAILS.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  getEarnings: async () => {
    const url = `${API_CONFIG.baseURL}${API_ENDPOINTS.EARNINGS}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Delivery Boy Registration
  registerDeliveryBoy: async (formData, files) => {
    const url = `${API_CONFIG.baseURL}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.DELIVERY_BOY_REGISTER}`;


    try {
      // Create FormData for multipart/form-data
      const formDataToSend = new FormData();

      // Add all form fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Add files if they exist
      if (files) {
        Object.keys(files).forEach(key => {
          if (files[key] && files[key].uri) {
            formDataToSend.append(key, {
              uri: files[key].uri,
              type: files[key].type || 'image/jpeg',
              name: files[key].name || `${key}.jpg`,
            });
          }
        });
      }


      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Delivery Boy Login
  loginDeliveryBoy: async (mobileNumber, fcm_token = '', platform = 'android', device_id = null) => {
    const url = `${API_CONFIG.baseURL}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.DELIVERY_BOY_LOGIN}`;

    try {

      const loginData = {
        mobile: mobileNumber,
        fcm_token: fcm_token || '',
        platform: platform,
      };

      // Add device_id if provided
      if (device_id) {
        loginData.device_id = device_id;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Delivery Boy Logout
  logoutDeliveryBoy: async (token) => {
    const url = `${API_CONFIG.baseURL}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.DELIVERY_BOY_LOGOUT}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      // Even if logout API fails, we still want to proceed with local logout
      if (!response.ok) {
        console.warn('⚠️ Logout API returned error:', response.status);
        // Don't throw error - we'll still proceed with local logout
      } else {
        const data = await response.json();
      }
    } catch (error) {
      console.warn('⚠️ Logout API error (continuing with local logout):', error);
      // Don't throw error - we'll still proceed with local logout
    }
  },

  /*====================================
  DASHBOARD API
   =====================================*/

  // Get Dashboard Data
  getDashboardData: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.DASHBOARD}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Get Cancelled Orders
  getCancelledOrders: async (token) => {
    const params = new URLSearchParams({
      startDate: '',
      endDate: '',
      status: '7',
      startDeliveryDate: '',
      endDeliveryDate: ''
    });

    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.CANCELLED_ORDERS}?${params.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* Get Total Trips */
  getTotalTrips: async (token, startDate = '', endDate = '') => {
    const params = new URLSearchParams({
      startDate: startDate,
      endDate: endDate,
      status: '5',
      startDeliveryDate: startDate,
      endDeliveryDate: endDate
    });

    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.CANCELLED_ORDERS}?${params.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* Get Working Hours */
  getWorkingHours: async (token, requestBody) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.WORKING_HOURS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  getTodaysDashboardStats: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.TODAYS_DASHBOARD_STATS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  getDailyPerformance: async (token, date = '') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.DAILY_PERFORMANCE}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          date: date,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* ====================================== 
  ORDERS API  
   ====================================== */
  /* complete order */
  completeOrderData: async (token, startDate = '', endDate = '') => {
    const params = new URLSearchParams({
      startDate: startDate,
      endDate: endDate,
      status: '6',
      startDeliveryDate: startDate,
      endDeliveryDate: endDate
    });

    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.COMPLETE_ORDER}?${params.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* generate qr code */
  generateQrCode: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.GENERATE_QR_CODE.replace(':orderId', orderId)}`;


    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* verify qr payment */
  verifyQrPayment: async (token, orderId, qrId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.VERIFY_QR_PAYMENT.replace(':orderId', orderId)}`;

    try {
      // Pass qr_id from generateQrCode response
      const requestBody = {
        qr_id: qrId,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // If response is not JSON, use the text
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* complete qr payment */
  completeQrPayment: async (token, orderId, paymentType, delivery_notes = 'Cash collected from customer', otp = '') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.QR_PAYMENT_COMPLETE.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          payment_type: paymentType,
          delivery_notes: delivery_notes,
          otp: otp,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* ==================================
  GIGS API
  ====================================*/
  /* Get Available Gigs */
  getAvailableGigs: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.AVAILABLE_GIGS}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* My Bookings Gigs */
  getMyBookingsGigs: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.MY_GIGS}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* Booking Gig */
  bookGig: async (token, gigIds) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.BOOK_GIG}`;

    // Handle both single gig ID and array of gig IDs
    const gigIdArray = Array.isArray(gigIds) ? gigIds : [gigIds];

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gig_id: gigIdArray,
        }),
      });

      if (!response.ok) {
        // Try to parse error response body
        let errorData = null;
        try {
          errorData = await response.json();
        } catch (e) {
          // If response is not JSON, use default error
        }

        // Create error object with status and message
        const error = new Error(errorData?.message || `HTTP error! status: ${response.status}`);
        error.status = response.status;
        error.errorData = errorData;
        throw error;
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error;
    }
  },

  /* Cancel Gig Booking */
  cancelGigBooking: async (token, bookingId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.CANCEL_GIG_BOOKING}`;

    // Validate bookingId
    if (!bookingId) {
      throw new Error('Booking ID is required');
    }

    try {

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          booking_id: bookingId, // Changed back to gig_id to match booking API
        }),
      });

      if (!response.ok) {
        // Get error message from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        let errorData = null;

        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            errorData = await response.json();


            if (errorData.message) {
              errorMessage = errorData.message;
            } else if (errorData.error) {
              errorMessage = errorData.error;
            } else if (errorData.errors && Array.isArray(errorData.errors)) {
              errorMessage = errorData.errors.join(', ');
            } else if (typeof errorData === 'string') {
              errorMessage = errorData;
            }
          } else {
            // If not JSON, try to get text
            const errorText = await response.text();

            if (errorText) {
              errorMessage = errorText.substring(0, 200);
            }
          }
        } catch (e) {

          // If we can't parse, use status text
          errorMessage = `Server Error (${response.status})`;
        }

        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }

        throw new Error(errorMessage);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {

      // Re-throw with more context
      if (error.message) {
        throw error;
      } else {
        throw new Error(`Failed to cancel gig booking: ${error.toString()}`);
      }
    }
  },

  /* ==================================
  Header
  ===================================== */

  /* toggle status */

  toggleStatus: async (token, status) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.TOGGLE_STATUS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: status
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {

      throw error;
    }
  },

  /* get user current status */
  getUserCurrentStatus: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ONLINE_STATUS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {

      throw error;
    }
  },

  /* update location */
  updateLocation: async (token, latitude, longitude) => {
    try {
      if (!token) {
        throw new Error('Token is required for location updates');
      }

      if (typeof latitude !== 'number' || typeof longitude !== 'number') {
        throw new Error('Latitude and longitude must be numbers');
      }

      const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.CURRENT_LOCATION}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude,
          longitude,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {

      throw error;
    }
  },

  /* ==================================
  Orders
  ===================================== */
  /* order request */
  orderRequest: async (token, orderId = null) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ORDER_REQUEST}`;
    console.log('url', url);

    // Only throttle general polling calls (without a specific orderId)
    if (!orderId) {
      const now = Date.now();
      if (lastOrderResponse && now - lastOrderRequestTime < ORDER_REQUEST_WINDOW_MS) {
        return lastOrderResponse;
      }

      if (orderRequestPromise) {
        return orderRequestPromise;
      }
    }

    try {
      const executor = async () => {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });


        console.log('response', response);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (!orderId) {
          lastOrderRequestTime = Date.now();
          lastOrderResponse = data;
        }

        return data;
      };

      if (!orderId) {
        orderRequestPromise = executor()
          .catch((error) => {
            if (error instanceof Error && error.message.includes('status: 429')) {
              lastOrderRequestTime = Date.now();
            } else {
              lastOrderResponse = null;
            }
            throw error;
          })
          .finally(() => {
            orderRequestPromise = null;
          });

        return orderRequestPromise;
      }

      return await executor();
    } catch (error) {
      ToastService.showError('Error requesting orders');
      throw error;
    }
  },
  /* accept order */
  acceptOrder: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ACCEPT_ORDER.replace(':orderId', orderId)}`;


    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error accepting order');
      throw error;
    }
  },

  /* reject order */
  rejectOrder: async (token, orderId, reason = '') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.REJECT_ORDER.replace(':orderId', orderId)}`;


    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: reason,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error rejecting order');
      throw error;
    }
  },

  /* Get Active Order Details */
  getActiveOrderDetails: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ACTIVE_ORDER_DETAILS.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });


      if (!response.ok) {
        const text = await response.text();
        ToastService.showError('Error Response Body');

        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        if (response.status === 401) {
          // Handle 401 Unauthorized - logout user and navigate to login
          handleUnauthorizedError();
          throw new Error('Unauthorized. Please login again.');
        }
        if (response.status === 404) {
          throw new Error('Order not found or endpoint does not exist.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        ToastService.showError('Invalid content-type');
        const text = await response.text();
        throw new Error('Server did not return JSON. Endpoint may not exist or requires different authentication.');
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error fetching active order details');
      throw error;
    }
  },

  /* Get All Orders (with different statuses) */
  getAllOrders: async (token, status = '', startDate = '', endDate = '') => {
    const params = new URLSearchParams({
      startDate: startDate,
      endDate: endDate,
      status: status,
      startDeliveryDate: '',
      endDeliveryDate: ''
    });

    const url = `${APP_CONFIG.urls.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.GET_ORDERS}?${params.toString()}`;


    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        if (response.status === 401) {
          // Handle 401 Unauthorized - logout user and navigate to login
          handleUnauthorizedError();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        ToastService.showError('Invalid content-type');
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error fetching all orders');
      throw error;
    }
  },

  /* Reach Destination */
  reachDestination: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.REACH_DESTINATION.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: orderId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error reaching destination');
      throw error;
    }
  },

  /* order pickup */
  orderPickup: async (token, orderId, otp, pickupVideo, pickupNotes = 'Products verified and ready for pickup. All items checked.') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ORDER_PICKUP.replace(':orderId', orderId)}`;


    try {
      const requestBody = {
        otp: otp,
        pickup_video: pickupVideo,
        pickup_notes: pickupNotes,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error ordering pickup');
      throw error;
    }
  },

  /* Reached customer */
  reachedCustomer: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.REACHED_CUSTOMER.replace(':orderId', orderId)}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error reaching customer');
      throw error;
    }
  },

  /* Product Verification */
  productVerification: async (token, orderId, videoUri, notes = '') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.PRODUCT_VERIFICATION.replace(':orderId', orderId)}`;

    try {
      if (!videoUri) {
        throw new Error('Video URI is required for product verification');
      }

      const formData = new FormData();

      // Add video file - use uri directly (FormData handles platform differences)
      // For React Native, keep the file:// prefix as-is - FormData will handle it correctly
      const videoFile = {
        uri: videoUri,
        type: 'video/mp4',
        name: 'verification_video.mp4',
      };


      // API expects defect_video field (not verification_video)
      formData.append('defect_video', videoFile.name);

      // Add notes if provided (even if empty string, send it)
      formData.append('defect_notes', notes || '');

      // Prepare headers
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        // Don't set Content-Type - let fetch set it with boundary for FormData
      };



      // Add timeout wrapper for fetch (if AbortController is available)
      let timeoutId;
      let controller;
      if (typeof AbortController !== 'undefined') {
        controller = new AbortController();
        timeoutId = setTimeout(() => {
          if (controller) {
            controller.abort();
          }
        }, 120000); // 120 second timeout for video upload (videos can be large)
      }

      const fetchOptions = {
        method: 'POST',
        headers: headers,
        body: formData,
      };

      if (controller) {
        fetchOptions.signal = controller.signal;
      }

      const response = await fetch(url, fetchOptions);

      if (timeoutId) {
        clearTimeout(timeoutId);
      }


      if (!response.ok) {
        let errorText = '';
        try {
          errorText = await response.text();
        } catch (e) {
          errorText = 'Unable to read error response';
        }
        ToastService.showError('Response error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error product verification');

      // Provide more specific error messages
      if (error?.name === 'AbortError') {
        throw new Error('Upload timeout. Please check your internet connection and try again.');
      } else if (error?.message?.includes('Network request failed') || error?.message?.includes('network')) {
        // Network request failed usually means:
        // 1. No internet connection
        // 2. Server not reachable
        // 3. SSL/Certificate issues
        // 4. Android Network Security Config blocking the request
        throw new Error('Network error. Please check your internet connection. If using HTTP (not HTTPS), ensure Android network security config allows cleartext traffic.');
      } else if (error?.message?.includes('Failed to fetch')) {
        throw new Error('Failed to connect to server. Please check your internet connection and server availability.');
      }

      throw error;
    }
  },

  /* Complete Order */
  completeOrder: async (token, orderId, otp = null, delivery_notes = 'Order delivered successfully') => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.COMPLETE_ORDER.replace(':orderId', orderId)}`;

    try {
      // API expects: { "otp": null or string, "delivery_notes": "..." }
      const requestBodyData = {
        otp: otp || null, // Always include otp field (null if not provided)
        delivery_notes: delivery_notes,
      };

      const requestBody = JSON.stringify(requestBodyData);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: requestBody,
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error completing order');
      throw error;
    }
  },

  /* Update Distance Traveled */
  updateDistanceTraveled: async (token, orderId, totalDistanceCovered, deliveryCompletedAt) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.DISTANCE_TRAVELED}`;

    try {
      const requestBody = JSON.stringify({
        order_id: orderId,
        total_distance_covered: totalDistanceCovered !== undefined && totalDistanceCovered !== null ? totalDistanceCovered : 0,
        delivery_completed_at: deliveryCompletedAt || null
      });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: requestBody,
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error updating distance traveled');
      throw error;
    }
  },

  /* Get Orders - New API for OrdersScreen */
  getOrders: async (token, startDate = '', endDate = '', status = '') => {
    const params = new URLSearchParams();

    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (status) params.append('status', status);
    params.append('startDeliveryDate', '');
    params.append('endDeliveryDate', '');

    const url = `${APP_CONFIG.urls.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.GET_ORDERS}?${params.toString()}`;


    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        if (response.status === 401) {
          // Handle 401 Unauthorized - logout user and navigate to login
          handleUnauthorizedError();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        ToastService.showError('Invalid content-type');
        const text = await response.text();
        throw new Error('Server did not return JSON');
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error fetching orders');
      throw error;
    }
  },

  /* Get Orders Summary */
  getOrdersSummary: async (token, orderId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.ORDERS_SUMMARY}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching orders summary');
      throw error;
    }
  },
  /* ==================================
  PAN Verification (IDfy)
  ===================================== */

  /* Create PAN Verification Task */
  createPanTask: async (panNumber, fullName, dob) => {
    const url = `${API_CONFIG.baseUrl}api/${API_ENDPOINTS.PAN_CREATE_TASK}`;

    try {
      const requestBody = {
        id_number: panNumber,
        full_name: fullName,
        dob: dob,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });



      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('PAN Create Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('PAN Create Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error creating PAN task');
      throw error;
    }
  },

  /* Get PAN Verification Task Result */
  getPanTask: async (requestId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.PAN_GET_TASK}`;

    try {
      const requestBody = {
        request_id: requestId,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });



      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('PAN Get Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('PAN Get Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error getting PAN task');
      throw error;
    }
  },

  /* ==================================
  DL Verification (IDfy)
  ===================================== */

  /* Create DL Verification Task */
  createDlTask: async (dlNumber, dob) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.DL_CREATE_TASK}`;

    try {
      const requestBody = {
        id_number: dlNumber,
        date_of_birth: dob,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });



      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('DL Create Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('DL Create Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error creating DL task');
      throw error;
    }
  },

  /* Get DL Verification Task Result */
  getDlTask: async (requestId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.DL_GET_TASK}`;

    try {
      const requestBody = {
        request_id: requestId,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('DL Get Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('DL Get Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error;
    }
  },

  /* ==================================
  RC Verification (IDfy)
  ===================================== */

  /* Create RC Verification Task */
  createRcTask: async (rcNumber) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.RC_CREATE_TASK}`;

    try {
      const requestBody = {
        rc_number: rcNumber,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });


      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();

        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {

      throw error;
    }
  },

  /* Get RC Verification Task Result */
  getRcTask: async (requestId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.RC_GET_TASK}`;

    try {
      const requestBody = {
        request_id: requestId,
      };


      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });


      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('RC Get Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('RC Get Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {

      throw error;
    }
  },

  /* ==================================
  Bank Account Verification (IDfy)
  ===================================== */

  /* Create Bank Account Verification Task */
  createBankTask: async (bankAccountNumber, ifscCode, nfVerification = true) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.BANK_CREATE_TASK}`;

    try {
      const requestBody = {
        bank_account_no: bankAccountNumber,
        bank_ifsc_code: ifscCode,
        nf_verification: nfVerification,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });



      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();

        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {

      throw error;
    }
  },

  /* Get Bank Account Verification Task Result */
  getBankTask: async (requestId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${API_ENDPOINTS.BANK_GET_TASK}`;

    try {
      const requestBody = {
        request_id: requestId,
      };



      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });



      // Check content type before parsing
      const contentType = response.headers.get('content-type');


      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('Bank Get Task Error');
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText.substring(0, 200)}`);
      }

      // Check if response is JSON
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await response.text();
        ToastService.showError('Bank Get Task Non-JSON Response');
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {

      throw error;
    }
  },

  /* ==================================
  Live Tracking
  ===================================== */

  /* get live tracking */
  getLiveTracking: async (token, orderId, orderStatus, latitude, longitude) => {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.LIVE_TRACKING}`;


    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          order_status: orderStatus,
          latitude: latitude.toString(),
          longitude: longitude.toString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching live tracking');
      throw error;
    }
  },

  /*====================================
  EDIT PROFILE API
   =====================================*/

  updateProfile: async (token, data) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.DELIVERY_BOY_UPDATE}`;

    try {
      // Prepare payload - only include vehicle_number and alternate_phone
      const payload = {};

      // Only include fields that are provided (not undefined/null)
      if (data.vehicle_number !== undefined && data.vehicle_number !== null) {
        payload.vehicle_number = data.vehicle_number;
      }
      if (data.alternate_phone !== undefined && data.alternate_phone !== null) {
        payload.alternate_phone = data.alternate_phone;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, use default error
        }
        throw new Error(errorMessage);
      }

      const responseData = await response.json();

      return responseData;
    } catch (error) {
      ToastService.showError('Error updating profile');
      throw error;
    }
  },

  // Get Edit Profile Data
  getEditProfileData: async (deliveryBoyId, token) => {
    // Replace placeholder in endpoint if it exists, otherwise append the ID
    let endpoint = API_ENDPOINTS.DELIVERY_BOY_EDIT;
    if (endpoint.includes('{deliveryBoyId}')) {
      endpoint = endpoint.replace('{deliveryBoyId}', deliveryBoyId);
    } else {
      endpoint = `${endpoint}/${deliveryBoyId}`;
    }
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.apiSlug}${endpoint}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      // Read response text first (can only read once)
      const responseText = await response.text();

      // Check if response is HTML (error page, login redirect, etc.)
      if (responseText.trim().startsWith('<!DOCTYPE html>') || responseText.trim().startsWith('<html')) {
        // Determine the error based on status code
        let errorMessage = 'Failed to fetch profile data';
        if (response.status === 401 || response.status === 403) {
          errorMessage = 'Authentication failed. Please login again.';
        } else if (response.status === 404) {
          errorMessage = 'Profile endpoint not found. Please check the API configuration.';
        } else if (response.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = `Server returned HTML instead of JSON (Status: ${response.status}). The endpoint may be incorrect or authentication may have failed.`;
        }
        ToastService.showError('Server returned HTML response');
        throw new Error(errorMessage);
      }

      if (!response.ok) {
        // Try to get error message from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        if (responseText) {
          // Try to parse as JSON
          try {
            const parsed = JSON.parse(responseText);
            errorMessage = parsed.message || parsed.error || errorMessage;
          } catch (e) {
            // If not JSON, use status message
            errorMessage = `HTTP ${response.status}: ${response.statusText || 'Request failed'}`;
          }
        } else {
          errorMessage = `HTTP ${response.status}: ${response.statusText || 'Request failed'}`;
        }

        if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment.');
        }
        if (response.status === 401 || response.status === 403) {
          throw new Error('Authentication failed. Please login again.');
        }
        throw new Error(errorMessage);
      }

      // If response is empty
      if (!responseText || responseText.trim() === '') {
        throw new Error('Server returned empty response');
      }

      // Try to parse as JSON
      try {
        const data = JSON.parse(responseText);
        return data;
      } catch (parseError) {
        // If not JSON, log what we got and throw error
        ToastService.showError('Response is not valid JSON');
        throw new Error(`Server did not return valid JSON. Please check the API endpoint configuration.`);
      }
    } catch (error) {
      ToastService.showError('Error fetching edit profile data');
      throw error;
    }
  },

  /* ==================================
  Withdrawal
   =====================================*/

  /* get withdrawal data */
  withdrawalRequest: async (token, id = null, type = '', type_id = '', amount = '', message = '') => {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.apiSlug}${API_ENDPOINTS.WITHDRAWAL_REQUEST}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          id: id,
          type: type,
          type_id: type_id,
          amount: amount,
          message: message,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching withdrawal data');
      throw error;
    }
  },

  /* Get Total Balance */
  getTotalBalance: async (token, status = '') => {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.apiSlug}${APP_CONFIG.urls.deliverySlug}${API_ENDPOINTS.GET_TOTAL_BALANCE}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching total balance');
      throw error;
    }
  },

  /* ================================
  EARNINGS api's
  ================================== */
  /* Get Earnings List */
  getTotalEarnings: async (token) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.TOTAL_EARNINGS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },
  /* Get Recent Transactions */
  getTransactions: async (token, options = {}) => {
    const { limit = '10', offset = 0 } = options;
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.TRANSACTIONS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          limit: String(limit),
          offset: Number(offset),
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching recent transactions');
      throw error;
    }
  },

  /* Get Earnings Data */
  getEarningsData: async (token, date = '', startDate = '', endDate = '') => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.EARNINGS_DATA}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: date,
          start_date: startDate,
          end_date: endDate,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching earnings data');
      throw error;
    }
  },

  getEarningsChart: async (token, startDate = '', endDate = '') => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.EARNINGS_CHART}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          start_date: startDate,
          end_date: endDate,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching earnings chart');
      throw error;
    }
  },

  /* Get Earnings History */
  getEarningsHistory: async (token, payload) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.EARNINGS_HISTORY}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  /* =================================
  Trips details endpoints
  ================================== */
  /* Get Trips Summary */
  getDailyTripsSummary: async (token, date = '', limit = 20, offset = 0) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.DAILY_TRIPS_SUMMARY}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          date: date,
          limit: limit,
          offset: offset,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching trips summary');
      throw error;
    }
  },

  /* Get Weekly Trips Summary */
  getWeeklyTripsSummary: async (token, startDate = '', endDate = '', limit = 20, offset = 0) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.WEEKLY_TRIPS_SUMMARY}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          start_date: startDate,
          end_date: endDate,
          limit: limit,
          offset: offset,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching weekly trips summary');
      throw error;
    }
  },

  /* Get Monthly Trips Summary */
  getMonthlyTripsSummary: async (token, month = '', limit = 20, offset = 0) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.MONTHLY_TRIPS_SUMMARY}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          month: month,
          limit: limit,
          offset: offset,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching monthly trips summary');
      throw error;
    }
  },

  /* Get Reached Seller Trip */
  getReachedSellerTrip: async (token, orderId) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.REACHED_SELLER_TRIP.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching reached seller trip');
      throw error;
    }
  },

  /* Get Pickup Trip */
  getPickupTrip: async (token, orderId) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.PICKUP_TRIP.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching pickup trip');
      throw error;
    }
  },

  /* Get Reached Customer Trip */
  getReachedCustomerTrip: async (token, orderId) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.REACHED_CUSTOMER_TRIP.replace(':orderId', orderId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching reached customer trip');
      throw error;
    }
  },

  /* Get Trip Details */
  getTripDetails: async (token, tripId) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.TRIP_DETAILS}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          trip_id: Number(tripId),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        ToastService.showError('Trip details API error');
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching trip details');
      throw error;
    }
  },

  /* =============================
  ACCOUNT DETAILS API
  ============================== */
  /* Delete Account */
  deleteAccount: async (token) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.ACCOUNT_DELETE}`;

    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error deleting account');
      throw error;
    }
  },

  /* =================================
  CASH INFORMATION API
  ================================== */
  /* Get Cash Information */
  getCashInformation: async (token) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.CASH_INFORMATION}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error fetching cash information');
      throw error;
    }
  },

  /* Create Cash Order */
  createCashOrder: async (token) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.CASH_CREATE_ORDER}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error creating cash order');
      throw error;
    }
  },

  /* Verify Payment */
  verifyPayment: async (token, paymentData) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.VERIFY_PAYMENT}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          razorpay_order_id: paymentData.razorpay_order_id,
          razorpay_payment_id: paymentData.razorpay_payment_id,
          razorpay_signature: paymentData.razorpay_signature,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error verifying payment');
      throw error;
    }
  },

  getDepositHistory: async (token, limit = 20, offset = 0) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.deliveryboy}${API_ENDPOINTS.DEPOSIT_HISTORY}`;

    try {

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          limit: limit,
          offset: offset,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error fetching deposit history');
      throw error;
    }
  },

  /* Get Settings */
  getSettings: async (token) => {
    const url = `${API_CONFIG.baseURL}${API_CONFIG.customer}${API_ENDPOINTS.SETTINGS}?is_web_settings=1`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseText = await response.text();

      // Check if response is HTML (error page)
      if (responseText.trim().startsWith('<')) {
        throw new Error('Server returned HTML instead of JSON. Check API endpoint.');
      }

      const data = JSON.parse(responseText);
      return data;
    } catch (error) {
      ToastService.showError('Error fetching settings');
      throw error;
    }
  },

  /* Get Deposit History */

  /* Notifications */
  getNotifications: async (token, limit = 50, offset = 0) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}notifications?limit=${limit}&offset=${offset}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      ToastService.showError('Error fetching notifications');
      throw error;
    }
  },

  markNotificationAsRead: async (token, notificationId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.apiSlug}${APP_CONFIG.urls.deliverySlug}notifications/mark-as-read`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          id: notificationId,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError('Error marking notification as read');
      throw error;
    }
  },

  /*====================================
  RETURN REQUESTS API
   =====================================*/

  // Get all return requests assigned to delivery boy
  getReturnRequests: async (token, status = null) => {
    let url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.RETURN_REQUESTS}`;

    console.log("token", token);
    try {
      const requestBody = {
        status: status,
      };
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {      
      throw error;
    }
  },

  // Get return request details
  getReturnRequestDetails: async (token, returnRequestId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.RETURN_REQUEST_DETAILS.replace(':id', returnRequestId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          return_request_id: returnRequestId,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  },

  // Process return request (pickup, complete, cancel)
  processReturnRequest: async (token, returnRequestId, action, pickupNotes = null) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.PROCESS_RETURN_REQUEST}`;

    try {
      const requestBody = {
        return_request_id: returnRequestId,
        action: action,
      };

      if (pickupNotes) {
        requestBody.pickup_notes = pickupNotes;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Error processing return request');
      throw error;
    }
  },

  /* ================================
  SUPPORT API's
  ================================== */
  // Get support categories
  getSupportCategories: async (token) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.SUPPORT_CATEGORIES}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          applicable_to: 'delivery_boy',
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Error fetching support categories');
      throw error;
    }
  },

  // Get support subcategories
  getSupportSubcategories: async (token, categoryId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.SUPPORT_SUBCATEGORIES.replace(':categoryId', categoryId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          applicable_to: 'delivery_boy',
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Error fetching support subcategories');
      throw error;
    }
  },

  // Create support ticket
  createSupportTicket: async (token, ticketData) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.SUPPORT_TICKET_CREATE}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(ticketData),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Error creating support ticket');
      throw error;
    }
  },

  // Get support tickets list
  getSupportTickets: async (token, options = {}) => {
    const { limit = 12, offset = 0, status } = options;
    let url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.SUPPORT_TICKETS}?limit=${limit}&offset=${offset}`;

    try {
      const requestBody = {};
      if (status) {
        requestBody.status = status;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      ToastService.showError(error.message || 'Error fetching support tickets');
      throw error;
    }
  },

  // Get support ticket details
  getSupportTicketDetails: async (token, ticketId) => {
    const url = `${API_CONFIG.baseUrl}${APP_CONFIG.urls.deliveryboy}${API_ENDPOINTS.SUPPORT_TICKET_DETAILS.replace(':ticketId', ticketId)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          applicable_to: 'delivery_boy',
        }),
      });

      // Get response text first to check if it's JSON
      const responseText = await response.text();

      if (!response.ok) {
        if (response.status === 401) {
          handle401Error();
          throw new Error('Unauthorized. Please login again.');
        }
        
        // Try to parse error as JSON
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          // If not JSON, check if it's HTML
          if (responseText.trim().startsWith('<')) {
            errorMessage = `Server returned HTML instead of JSON. Please check the API endpoint.`;
          } else {
            errorMessage = responseText || errorMessage;
          }
        }
        throw new Error(errorMessage);
      }

      // Check if response is empty
      if (!responseText || responseText.trim() === '') {
        throw new Error('Server returned empty response');
      }

      // Check content-type
      const contentType = response.headers.get('content-type');
      if (contentType && !contentType.includes('application/json')) {
        // If response starts with <, it's likely HTML
        if (responseText.trim().startsWith('<')) {
          throw new Error('Server returned HTML instead of JSON. Please check the API endpoint configuration.');
        }
      }

      // Try to parse as JSON
      try {
        const data = JSON.parse(responseText);
        return data;
      } catch (parseError) {
        // If not JSON, log what we got
        console.error('Response text:', responseText.substring(0, 200));
        throw new Error('Server did not return valid JSON. Please check the API endpoint.');
      }
    } catch (error) {
      ToastService.showError(error.message || 'Error fetching ticket details');
      throw error;
    }
  },

};

// Simple test function to verify API connectivity
export const testAPI = {
  testBringmartAPI: async () => {
    const testUrl = `${API_CONFIG.baseURL}${API_CONFIG.apiSlug}${API_CONFIG.deliverySlug}cities`;

    try {

      const response = await simpleFetch(testUrl, {
        method: 'GET',
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, data: data };
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      ToastService.showError('Bringmart API test error');
      return { success: false, error: error.message };
    }
  }
};

export default {
  locationAPI,
  authAPI,
  deliveryAPI,
  testAPI,
};
