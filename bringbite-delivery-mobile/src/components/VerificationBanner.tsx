import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

interface VerificationBannerProps {
  onLocationPress?: () => void;
}

const VerificationBanner: React.FC<VerificationBannerProps> = ({ onLocationPress }) => {
  return (
    <View style={styles.outerContainer}>
      <TouchableOpacity 
        style={styles.locationButton} 
        onPress={onLocationPress}
        activeOpacity={0.8}
      >
        <Ionicons name="location-outline" size={24} color="#334155" />
      </TouchableOpacity>
      
      <View style={styles.bannerCard}>
        <Text style={styles.title}>Verification Done in 24 Hours</Text>
        <Text style={styles.subtitle}>
          Your account is under verification. You'll be notified once approved.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: 110,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  locationButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#fff',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  bannerCard: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default VerificationBanner;
