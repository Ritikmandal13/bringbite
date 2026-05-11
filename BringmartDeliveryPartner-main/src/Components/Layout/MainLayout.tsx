import React, { useMemo } from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import { Header } from '../Header';
import type { UserData } from '../Header';
import { Footer } from '../Footer';
import { HeaderSkeleton, FooterSkeleton } from '../Common';
import { useTheme } from '../../Contexts/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../Constants/constants';

interface MainLayoutProps {
  children: React.ReactNode;
  activeTab?: 'home' | 'earnings' | 'orders' | 'gigs' | 'profile' | 'settings' | 'orderDetails' | 'login' | 'register' | 'tripHistory';
  onTabPress?: (tab: 'home' | 'earnings' | 'orders' | 'gigs' | 'profile' | 'settings' | 'tripHistory') => void;
  onNotificationPress?: () => void;
  onStatusToggle?: (isOnline: boolean) => void;
  stats?: {
    totalEarnings: number;
    totalOrders: number;
    pendingOrders: number;
  };
  user?: UserData | null;
  showHeaderSkeleton?: boolean;
  showFooterSkeleton?: boolean;
  hideFooter?: boolean;
  hideHeader?: boolean;
}

const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  activeTab = 'home',
  onTabPress,
  onNotificationPress,
  onStatusToggle,
  stats = {
    totalEarnings: 0,
    totalOrders: 0,
    pendingOrders: 0,
  },
  user,
  showHeaderSkeleton = false,
  showFooterSkeleton = false,
  hideFooter = false,
  hideHeader = false,
}) => {
  const { theme } = useTheme();
  
  // Memoized footer visibility check
  const shouldShowFooter = useMemo(() => 
    !hideFooter &&
    activeTab !== 'orderDetails' &&
    activeTab !== 'login' &&
    activeTab !== 'register',
    [hideFooter, activeTab]
  );

  // Memoized header visibility check
  const shouldShowHeader = useMemo(() => 
    !hideHeader &&
    activeTab === 'home',
    [hideHeader, activeTab]
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: COLORS.primary }]}      
      edges={['top']}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Fixed Header - Only show on home screen */}
        {shouldShowHeader && (
          showHeaderSkeleton ? (
            <HeaderSkeleton />
          ) : (
            <Header
              onNotificationPress={onNotificationPress}
              onStatusToggle={onStatusToggle}
              stats={stats}
              user={user}
            />
          )
        )}

        {/* Main Content */}
        <View style={styles.content}>
          {children}
        </View>

        {/* Optimized Footer */}
        {shouldShowFooter && (
          showFooterSkeleton ? (
            <FooterSkeleton />
          ) : (
            <Footer
              activeTab={activeTab}
              onTabPress={onTabPress ? (tab: string) => onTabPress(tab as 'home' | 'earnings' | 'orders' | 'gigs' | 'profile' | 'settings' | 'tripHistory') : (() => {})}
            />
          )
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    // Add padding if needed to prevent content from being hidden behind header/footer
  },
});

export default MainLayout;
