import { useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import { useLoading } from '../Contexts/LoadingContext';

export const useNavigationWithLoading = () => {
  const navigation = useNavigation();
  const { showLoading, hideLoading } = useLoading();

  const navigateWithLoading = useCallback(
    (screenName: string, params?: any) => {
      showLoading();
      
      // Simulate navigation delay (you can adjust this based on your needs)
      setTimeout(() => {
        (navigation as any).navigate(screenName, params);
        // Hide loading after a short delay to ensure screen is rendered
        setTimeout(() => {
          hideLoading();
        }, 300);
      }, 100);
    },
    [navigation, showLoading, hideLoading]
  );

  const navigate = useCallback(
    (screenName: string, params?: any) => {
      navigateWithLoading(screenName, params);
    },
    [navigateWithLoading]
  );

  return {
    ...navigation,
    navigate,
    navigateWithLoading,
  };
};
