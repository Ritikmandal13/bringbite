import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { useNavigationWithLoading } from '../../Hooks';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS, FONTS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';

interface FooterProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
}

const Footer: React.FC<FooterProps> = ({ activeTab, onTabPress }) => {
  const { bottom } = useSafeAreaInsets();
  const route = useRoute();
  const { theme, isDark } = useTheme();
  const navigation = useNavigationWithLoading();
  const { user } = useAppSelector((state) => state.auth) as { user: any };

  // Map route names to tab keys
  const getTabKeyFromRoute = (routeName: string) => {
    switch (routeName) {
      case 'Dashboard':
        return 'home';
      case 'Earnings':
        return 'earnings';
      case 'TripHistory':
        return 'tripHistory';
      case 'Profile':
        return 'profile';
      default:
        return 'home';
    }
  };

  const currentTab = getTabKeyFromRoute(route.name);

  const navItems: Array<{
    key: string;
    label: string;
    icon: any;
    activeIcon: any;
    badge?: string | number;
  }> = [
    { 
      key: 'home', 
      label: 'Feed', 
      icon: 'home-outline' as const,
      activeIcon: 'home' as const
    },
    { 
      key: 'earnings', 
      label: 'Pocket', 
      icon: 'wallet-outline' as const,
      activeIcon: 'wallet' as const
    },
    { 
      key: 'tripHistory', 
      label: 'Trip History', 
      icon: 'time-outline' as const,
      activeIcon: 'time' as const
    },
    { 
      key: 'profile', 
      label: 'Profile', 
      icon: 'person-outline' as const,
      activeIcon: 'person' as const
    },
  ];

  return (
    <View style={[styles.bottomNavigation, { paddingBottom: bottom + SPACING.sm, backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
      {navItems.map((item) => {
        const isActive = currentTab === item.key;
        const isProfileTab = item.key === 'profile';
        
        return (
          <TouchableOpacity
            key={item.key}
            style={styles.navItem}
            onPress={() => onTabPress(item.key)}
          >
            <View style={isActive ? styles.activeNavIcon : styles.navIcon}>
              {isProfileTab && user?.delivery_boy_selfie_url ? (
                <Image
                  source={{ uri: user.delivery_boy_selfie_url }}
                  style={[styles.profileImage, { borderWidth: isActive ? 2 : 0, borderColor: COLORS.primary }]}
                />
              ) : (
                <Ionicons 
                  name={isActive ? item.activeIcon : item.icon}
                  size={moderateScale(20)} 
                  color={isActive ? COLORS.primary : theme.colors.onSurfaceVariant}
                />
              )}
              {item.badge && (
                <View style={[styles.badge, { backgroundColor: isActive ? COLORS.primary : COLORS.gray500 }]}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
            </View>
            <Text style={[isActive ? styles.activeNavText : styles.navText, { color: isActive ? COLORS.primary : theme.colors.onSurfaceVariant }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.sm),  
    borderWidth: 1,
    borderColor: COLORS.gray200,
    ...SHADOWS.xl,
    zIndex: 20,
  },
  navItem: {
    alignItems: 'center',
    flex: 1,
  },
  navIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeNavIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),    
    justifyContent: 'center',
    alignItems: 'center',   
  },
  navText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray500,
    fontWeight: FONTS.weight.normal,
  },
  activeNavText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.primary,
    fontWeight: FONTS.weight.medium,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(SPACING.xs),
  },
  badgeText: {
    fontSize: moderateScale(10),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  profileImage: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
  },
});

export default Footer;
