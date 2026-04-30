import { Tabs } from 'expo-router';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { ShoppingBag, Utensils, MessageSquare, Compass, Grid } from 'lucide-react-native';
import { THEME } from '../../src/constants/theme';

const { width } = Dimensions.get('window');

function CustomTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabContainer}>
      {/* Main Pill - Optimized with Orange Theme */}
      <View style={styles.mainPill}>
        {state.routes.slice(0, 4).map((route: any, index: number) => {
          const { descriptors: d } = descriptors[route.key] || {};
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          const Icon = route.name === 'index' ? ShoppingBag : 
                       route.name === 'menu' ? Utensils :
                       route.name === 'feedback' ? MessageSquare : Compass;

          const label = route.name === 'index' ? 'Orders' : 
                        route.name === 'menu' ? 'Inventory' :
                        route.name === 'feedback' ? 'Feedback' : 'Explore';

          return (
            <TouchableOpacity 
              key={route.key} 
              onPress={onPress} 
              style={[styles.tabItem]} 
              activeOpacity={0.7}
            >
              <View style={[styles.iconWrapper, isFocused && styles.activeIndicator]}>
                <Icon size={20} color={isFocused ? THEME.colors.primary : THEME.colors.text.muted} strokeWidth={isFocused ? 3 : 2} />
              </View>
              <Text style={[styles.tabLabel, { color: isFocused ? THEME.colors.primary : THEME.colors.text.light }]} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Hub Button - Matches Orange Accent */}
      <TouchableOpacity style={styles.hubBtn} activeOpacity={0.8}>
        <View style={styles.hubIconCircle}>
            <Grid size={24} color={THEME.colors.primary} strokeWidth={3} />
        </View>
        <Text style={styles.hubLabel}>TO HUB</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: 'Orders' }} />
      <Tabs.Screen name="menu" options={{ title: 'Inventory' }} />
      <Tabs.Screen name="feedback" options={{ title: 'Feedback' }} />
      <Tabs.Screen name="analytics" options={{ title: 'Explore' }} />
      
      {/* Hidden legacy tabs */}
      <Tabs.Screen name="earnings" options={{ href: null }} />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 40 : 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: width - 32,
    marginHorizontal: 16,
    zIndex: 1000,
  },
  mainPill: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: THEME.colors.secondary,
    borderRadius: 50,
    height: 85,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginRight: 12,
    shadowColor: THEME.colors.primary, // Glow effect
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 20,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconWrapper: {
    padding: 10,
    borderRadius: 25,
    marginBottom: 4,
  },
  activeIndicator: {
    backgroundColor: 'rgba(255,138,0,0.1)', // Subtle Orange bg for active icon
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  hubBtn: {
    width: 85,
    height: 85,
    backgroundColor: THEME.colors.white,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 1.5,
    borderColor: THEME.colors.primary + '20',
  },
  hubIconCircle: {
      marginBottom: 4,
  },
  hubLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#000',
    letterSpacing: 0.5,
  }
});
