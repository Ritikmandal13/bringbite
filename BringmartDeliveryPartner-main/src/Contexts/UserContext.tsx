import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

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

interface UserContextType {
  user: UserData | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (loginData: LoginResponse) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<UserData>) => void;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

const STORAGE_KEYS = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
};

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is logged in
  const isLoggedIn = !!user;

  // Load user data from storage on app start
  useEffect(() => {
    loadUserFromStorage();
  }, []);

  const loadUserFromStorage = async () => {
    try {
      setIsLoading(true);
      const storedUserData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const storedToken = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);     
  
      
      if (storedUserData && storedToken) {
        const userData = JSON.parse(storedUserData);
        // Verify token is not expired (you can add token validation here)
        if (isTokenValid(userData.token)) {        
          setUser(userData);
        } else {        
          // Token expired, clear stored data
          await clearStoredData();
        }
      } else {
        // No stored authentication data found
      }
    } catch (error) {
      ToastService.showError('Error loading user from storage');
      // Clear corrupted data
      await clearStoredData();
    } finally {
      setIsLoading(false);
    }
  };

  const isTokenValid = (token: string): boolean => {
    try {
      // Basic token validation - you can enhance this with JWT validation
      if (!token || token.length < 10) {
        return false;
      }
      
      // You can add more sophisticated token validation here
      // For now, just check if token exists and has minimum length
      return true;
    } catch (error) {
      ToastService.showError('Token validation error');
      return false;
    }
  };

  const clearStoredData = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.AUTH_TOKEN,
      ]);
      setUser(null);
    } catch (error) {
      ToastService.showError('Error clearing stored data');
    }
  };

  const login = async (loginData: LoginResponse) => {
    try {
      if (loginData.status === 1 && loginData.data) {
        const userData = loginData.data;
        
        // Store user data and token
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, userData.token);
        
        setUser(userData);
      } else {
        throw new Error(loginData.message || 'Login failed');
      }
    } catch (error) {
      ToastService.showError('Login error');
      throw error;
    }
  };

  const logout = async () => {
    try {
      await clearStoredData();
    } catch (error) {
      ToastService.showError('Logout error');
    }
  };

  const updateUser = (userData: Partial<UserData>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      
      // Update stored data
      AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
    }
  };

  const refreshUser = async () => {
    // This can be used to refresh user data from API
    // For now, just reload from storage
    await loadUserFromStorage();
  };

  const value: UserContextType = {
    user,
    isLoggedIn,
    isLoading,
    login,
    logout,
    updateUser,
    refreshUser,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserContext;
