import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { store } from './src/store/store';
import LoginScreen from './src/features/auth/screens/LoginScreen';
import SplashScreen from './src/features/auth/screens/SplashScreen';
import RegistrationScreen from './src/features/auth/screens/RegistrationScreen';
import DocumentUploadScreen from './src/features/auth/screens/DocumentUploadScreen';
import TabNavigator from './src/navigation/TabNavigator';
import ProfileDetailsScreen from './src/features/profile/screens/ProfileDetailsScreen';
import { AlertProvider } from './src/context/AlertContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Provider store={store}>
      <AlertProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator 
            initialRouteName="Splash"
            screenOptions={{ 
              headerShown: false,
              animation: 'fade' 
            }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Registration" component={RegistrationScreen} />
            <Stack.Screen name="DocumentUpload" component={DocumentUploadScreen} />
            <Stack.Screen name="Home" component={TabNavigator} />
            <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </AlertProvider>
    </Provider>
  );
}
