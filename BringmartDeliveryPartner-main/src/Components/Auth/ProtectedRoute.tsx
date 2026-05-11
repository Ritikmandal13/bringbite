import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CommonActions } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';
import { useTheme } from '../../Contexts/ThemeContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAuth?: boolean; // If true, requires authentication. If false, redirects if authenticated
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAuth = false 
}) => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {    
      
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Introduction' }],
          })
        );
      } else if (!requireAuth && isAuthenticated) {        
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Dashboard' }],
          })
        );
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, navigation]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: theme.colors.background 
      }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ 
          marginTop: 10, 
          fontSize: 16, 
          color: theme.colors.onSurface 
        }}>
          Checking authentication...
        </Text>
      </View>
    );
  }

  // If user needs auth but isn't authenticated, don't render children
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // If user is authenticated but trying to access login/register, don't render children
  if (!requireAuth && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
