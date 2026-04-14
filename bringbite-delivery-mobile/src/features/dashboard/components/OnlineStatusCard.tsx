import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface OnlineStatusCardProps {
  isOnline: boolean;
  onToggle: () => void;
  isLoading?: boolean;
  locationName: string;
}

const BRAND = {
  orange: '#E8500A',
  green: '#4CAF50',
  navy: '#1C1C2E',
};

const OnlineStatusCard: React.FC<OnlineStatusCardProps> = ({
  isOnline,
  onToggle,
  isLoading,
  locationName,
}) => {
  const bgAnim = useRef(new Animated.Value(isOnline ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: isOnline ? 1 : 0,
      duration: 300,
      useNativeDriver: false, // color interpolation cannot use native driver
    }).start();
  }, [isOnline]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle();
  };

  const backgroundColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFF0F2', '#F0FDF4'], // Subtle red/pink to subtle green
  });

  return (
    <Animated.View style={[styles.card, { backgroundColor }]}>
      {/* Left: Icon */}
      <View style={styles.iconContainer}>
        {isLoading ? (
          <ActivityIndicator color={isOnline ? BRAND.green : BRAND.orange} size="small" />
        ) : (
          <Ionicons
            name={isOnline ? 'wifi' : 'wifi-outline'}
            size={24}
            color={isOnline ? BRAND.green : '#EF4444'}
          />
        )}
      </View>

      {/* Center: Text */}
      <View style={styles.textContainer}>
        <Text style={[styles.statusText, { color: isOnline ? BRAND.green : '#EF4444' }]}>
          {isOnline ? "You're Online" : "You're Offline"}
        </Text>
        <Text style={styles.locationText} numberOfLines={1}>
          {locationName || 'Unknown area'}
        </Text>
      </View>

      {/* Right: Toggle */}
      <TouchableOpacity 
        style={[styles.toggleContainer, isOnline ? styles.toggleOn : styles.toggleOff]} 
        onPress={handlePress}
        activeOpacity={0.8}
        disabled={isLoading}
      >
        <View style={[styles.toggleThumb, isOnline ? styles.thumbOn : styles.thumbOff]} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  toggleContainer: {
    width: 52,
    height: 30,
    borderRadius: 15,
    padding: 2,
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: BRAND.green,
    alignItems: 'flex-end',
  },
  toggleOff: {
    backgroundColor: '#CBD5E1',
    alignItems: 'flex-start',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbOn: {},
  thumbOff: {},
});

export default OnlineStatusCard;
