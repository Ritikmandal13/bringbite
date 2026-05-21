import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet, Platform } from 'react-native';
import Colors from '../constants/Colors';
import HomeScreen from '../features/dashboard/screens/HomeScreen';
import TasksScreen from '../features/tasks/screens/TasksScreen';
import EarningsScreen from '../features/earnings/screens/EarningsScreen';
import StatsScreen from '../features/stats/screens/StatsScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import { useOrderModal } from '../context/OrderModalContext';

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
  background: '#F5F5F5',
};

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const { showOrderModal, activeOrder } = useOrderModal();

  // Hide tab bar when the full-screen order overlay or active delivery sheet is showing
  const hideTabBar = showOrderModal || !!activeOrder;

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarStyle: hideTabBar ? { display: 'none' } : styles.tabBar,
          tabBarActiveTintColor: BRAND.orange,
          tabBarInactiveTintColor: '#94A3B8',
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tab.Screen 
          name="HomeTab" 
          component={HomeScreen} 
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Orders" 
          component={TasksScreen}
          options={{
            tabBarLabel: 'Orders',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "cube" : "cube-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Earnings" 
          component={EarningsScreen}
          options={{
            tabBarLabel: 'Earnings',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "wallet" : "wallet-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Stats" 
          component={StatsScreen}
          options={{
            tabBarLabel: 'Stats',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "bar-chart" : "bar-chart-outline"} size={24} color={color} />
            ),
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "person" : "person-outline"} size={24} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default TabNavigator;

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20,
    left: 20,
    right: 20,
    height: 70,
    backgroundColor: '#fff',
    borderRadius: 24,
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 8,
    paddingBottom: 10,
    paddingTop: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '700',
    paddingBottom: 2,
  },
});
