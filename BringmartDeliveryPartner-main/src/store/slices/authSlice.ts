import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserData {
  id: number;
  name: string;
  email: string;
  role_id: number;
  delivery_boy_id: number;
  delivery_boy_name: string;
  delivery_boy_mobile: string;
  delivery_boy_dob: string;
  delivery_boy_father_name: string | null;
  delivery_boy_gender: string | null;
  delivery_boy_job_type: string | null;
  delivery_boy_vehicle_type: string | null;
  delivery_boy_shift: string | null;
  delivery_boy_driving_license_url: string;
  delivery_boy_national_identity_card_url: string;
  delivery_boy_selfie_url: string;
  delivery_boy_pan_card_url: string;
  delivery_boy_vehicle_rc_url: string;
  token: string;
  token_type: string;
}

export interface LoginResponse {
  status: number;
  message: string;
  total: string;
  data: UserData;
}

interface AuthState {
  user: UserData | null;
  token: string | null;
  fcmToken: string | null;
  deviceId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const STORAGE_KEYS = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
  FCM_TOKEN: 'fcm_token',
  DEVICE_ID: 'device_id',
};

const initialState: AuthState = {
  user: null,
  token: null,
  fcmToken: null,
  deviceId: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Async thunks
export const loadUserFromStorage = createAsyncThunk(
  'auth/loadUserFromStorage',
  async () => {
      try {
        const storedUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const storedFcmToken = await AsyncStorage.getItem(STORAGE_KEYS.FCM_TOKEN);
        const storedDeviceId = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_ID);
        
        if (storedUserData && storedToken) {
          const userData = JSON.parse(storedUserData);
          
          // Basic token validation
          if (isTokenValid(userData.token)) {
            return { 
              user: userData, 
              token: userData.token, 
              fcmToken: storedFcmToken,
              deviceId: storedDeviceId
            };
          } else {
            await clearStoredData();
            return { user: null, token: null, fcmToken: null, deviceId: null };
          }
        } else {
          return { user: null, token: null, fcmToken: null, deviceId: null };
        }
    } catch (error) {
      console.error('Redux: Error loading user from storage:', error);
      await clearStoredData();
      return { user: null, token: null, fcmToken: null, deviceId: null };
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (loginData: LoginResponse & { fcmToken?: string; deviceId?: string }) => {
    try {
      if (loginData.status === 1 && loginData.data) {
        const userData = loginData.data;
        
        // Store user data and token
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, userData.token);
        
        // Store FCM token if provided
        if (loginData.fcmToken) {
          await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, loginData.fcmToken);
        }
        
        // Store device ID if provided
        if (loginData.deviceId) {
          await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_ID, loginData.deviceId);
        }
        
        return { 
          user: userData, 
          token: userData.token, 
          fcmToken: loginData.fcmToken || null,
          deviceId: loginData.deviceId || null
        };
      } else {
        throw new Error(loginData.message || 'Login failed');
      }
    } catch (error) {
      console.error('Redux: Login error:', error);
      throw error;
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async () => {
    try {
      await clearStoredData();
    } catch (error) {
      console.error('Redux: Logout error:', error);
      throw error;
    }
  }
);

// Helper functions
const isTokenValid = (token: string): boolean => {
  try {
    if (!token || token.length < 10) {
      return false;
    }
    // You can add more sophisticated token validation here
    return true;
  } catch (error) {
    console.error('Redux: Token validation error:', error);
    return false;
  }
};

const clearStoredData = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER_DATA,
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.FCM_TOKEN,
      STORAGE_KEYS.DEVICE_ID,
    ]);
  } catch (error) {
    console.error('Redux: Error clearing stored data:', error);
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<UserData>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    setFcmToken: (state, action: PayloadAction<string>) => {
      state.fcmToken = action.payload;
      AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Load user from storage
      .addCase(loadUserFromStorage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadUserFromStorage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.fcmToken = action.payload.fcmToken;
        state.deviceId = action.payload.deviceId;
        state.isAuthenticated = !!action.payload.user && !!action.payload.token;
      })
      .addCase(loadUserFromStorage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load user data';
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      // Login user
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.fcmToken = action.payload.fcmToken;
        state.deviceId = action.payload.deviceId;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Login failed';
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      // Logout user
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.fcmToken = null;
        state.deviceId = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Logout failed';
      });
  },
});

export const { clearError, updateUser, setFcmToken } = authSlice.actions;
export default authSlice.reducer;
