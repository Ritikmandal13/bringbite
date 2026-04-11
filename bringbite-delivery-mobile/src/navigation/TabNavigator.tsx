import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';
import HomeScreen from '../features/dashboard/screens/HomeScreen';
import TasksScreen from '../features/tasks/screens/TasksScreen';
import EarningsScreen from '../features/earnings/screens/EarningsScreen';
import StatsScreen from '../features/stats/screens/StatsScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';

import { useAppSelector } from '../store/hooks';
import VerificationBanner from '../components/VerificationBanner';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
        }}
      >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
               <Ionicons name={focused ? "home" : "home-outline"} size={focused ? 24 : 20} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      <Tab.Screen 
        name="Tasks" 
        component={TasksScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
               <Ionicons name={focused ? "cube" : "cube-outline"} size={focused ? 24 : 20} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      <Tab.Screen 
        name="Earnings" 
        component={EarningsScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
               <Ionicons name={focused ? "cash" : "cash-outline"} size={focused ? 24 : 20} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      <Tab.Screen 
        name="Stats" 
        component={StatsScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
               <Ionicons name={focused ? "bar-chart" : "bar-chart-outline"} size={focused ? 24 : 20} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
               <Ionicons name={focused ? "person" : "person-outline"} size={focused ? 24 : 20} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      </Tab.Navigator>
      
      {!user?.isVerified && <VerificationBanner />}
    </View>
  );
};

export default TabNavigator;

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    height: 70,
    backgroundColor: '#fff',
    borderRadius: 35,
    borderTopWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    paddingBottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  activeIconContainer: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  }
});
