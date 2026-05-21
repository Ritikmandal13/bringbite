import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { FileText, Package, MessageSquare, LayoutDashboard, RefreshCcw, TrendingUp, Wallet, Home } from 'lucide-react-native';

import { THEME } from '../../constants/theme';

const { width } = Dimensions.get('window');

/**
 * Professional Navigation Tab Bar Component
 */
export function CustomTabBar({ state, descriptors, navigation }: any) {
  // Check if current route has mode='hub' in params
  const currentRoute = state.routes[state.index];
  const routeParams = currentRoute.params as any;
  const isHubModeParam = routeParams?.mode === 'hub';

  // Determine if we are in the "Hub" section (starts from analytics at index 4)
  const isHubSection = state.index >= 4 || isHubModeParam;
  
  // Select the set of routes to display based on the section
  // Home: index, menu, feedback, analytics (Explore)
  // Hub: analytics (Hub), profile (Growth), orders (Menu), earnings (Finance)
  const displayRoutes = isHubSection 
    ? state.routes.filter((r: any) => ['analytics', 'profile', 'menu', 'earnings'].includes(r.name))
    : state.routes.slice(0, 4);

  return (
    <View style={[styles.tabContainer, isHubSection && { flexDirection: 'row-reverse' }]}>
      {/* Main Pill - Dynamic Content */}
      <View style={styles.mainPill}>
        {displayRoutes.map((route: any) => {
          const isFocused = state.routes[state.index].key === route.key;

          const onPress = () => {
            const event = navigation.emit({ 
                type: 'tabPress', 
                target: route.key, 
                canPreventDefault: true 
            });
            
            if (!isFocused && !event.defaultPrevented) {
                if (isHubSection && route.name === 'menu') {
                    navigation.navigate('menu', { mode: 'hub' });
                } else if (!isHubSection && route.name === 'menu') {
                    navigation.navigate('menu', { mode: 'inventory' });
                } else {
                    navigation.navigate(route.name);
                }
            }
          };

          const Icon = getRouteIcon(route.name, isHubSection);
          const label = getRouteLabel(route.name, isHubSection);

          return (
            <TouchableOpacity 
              key={route.key} 
              onPress={onPress} 
              style={[styles.tabItem]} 
              activeOpacity={0.7}
            >
              <View style={[styles.iconWrapper, isFocused && styles.activeIndicator]}>
                <Icon 
                    size={22} 
                    color={isFocused ? THEME.colors.primary : 'rgba(255,255,255,0.6)'} 
                    strokeWidth={2} 
                />
              </View>
              <Text 
                style={[
                  styles.tabLabel, 
                  { color: isFocused ? THEME.colors.primary : 'rgba(255,255,255,0.5)' }
                ]} 
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Hub/Home Switcher Button */}
      <TouchableOpacity 
        style={styles.hubBtn} 
        activeOpacity={0.8}
        onPress={() => navigation.navigate(isHubSection ? 'index' : 'analytics')}
      >
        <View style={styles.hubIconCircle}>
            <RefreshCcw size={24} color={THEME.colors.primary} strokeWidth={2.5} />
        </View>

        <Text style={styles.hubLabel}>{isHubSection ? 'To Orders' : 'To Hub'}</Text>
      </TouchableOpacity>
    </View>
  );
}


// Helpers for cleaner component logic
const getRouteIcon = (name: string, isHub: boolean) => {
    if (isHub) {
        switch (name) {
            case 'analytics': return Home;
            case 'profile': return TrendingUp;
            case 'menu': return Package;
            case 'earnings': return Wallet;
            default: return LayoutDashboard;
        }
    }
    switch (name) {
        case 'index': return FileText;
        case 'menu': return Package;
        case 'feedback': return MessageSquare;
        case 'explore': return LayoutDashboard;
        case 'analytics': return LayoutDashboard;
        default: return LayoutDashboard;
    }
};

const getRouteLabel = (name: string, isHub: boolean) => {
    if (isHub) {
        switch (name) {
            case 'analytics': return 'Hub';
            case 'profile': return 'Growth';
            case 'menu': return 'Menu';
            case 'earnings': return 'Finance';
            default: return 'Explore';
        }
    }
    switch (name) {
        case 'index': return 'Orders';
        case 'menu': return 'Inventory';
        case 'feedback': return 'Feedback';
        case 'explore': return 'Explore';
        case 'analytics': return 'Explore';
        default: return 'Explore';
    }
};

const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: width - 24,
    marginHorizontal: 12,
    zIndex: 1000,
  },
  mainPill: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#000000', // Solid Black as per screenshot
    borderRadius: 40,
    height: 75,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginHorizontal: 5,

    shadowColor: '#000',

    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconWrapper: {
    padding: 8,
    borderRadius: 20,
    marginBottom: 2,
  },
  activeIndicator: {
    backgroundColor: 'rgba(255,138,0,0.15)', // Back to original orange highlight
    borderRadius: 30,
  },

  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FFFFFF',
    marginTop: 2,
  },
  hubBtn: {
    width: 72,
    height: 72,
    backgroundColor: '#000000',
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 12,
  },
  hubIconCircle: {
      marginBottom: 2,
  },
  hubLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: THEME.colors.primary,
    letterSpacing: 0.2,
  }

});

