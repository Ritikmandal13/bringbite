import React from 'react';
import { StyleSheet, Text, View, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';

interface Props {
  isOnline: boolean;
  onToggle: () => void;
  isLoading?: boolean;
}

const OnlineStatusCard = ({ isOnline, onToggle, isLoading }: Props) => {
  return (
    <View style={[styles.container, isOnline ? styles.onlineBorder : styles.offlineBorder]}>
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: isOnline ? '#F0FDF4' : '#FFF1F2' }]}>
          {isOnline ? (
            <Ionicons name="wifi" size={24} color={Colors.light.success} />
          ) : (
            <Ionicons name="wifi-outline" size={24} color={Colors.light.danger} />
          )}
        </View>
        
        <View style={styles.info}>
          <Text style={styles.statusTitle}>
            {isOnline ? "You're Online" : "You're Offline"}
          </Text>
          <View style={styles.locationContainer}>
             <Ionicons name="location-outline" size={12} color={Colors.light.subtext} />
             <Text style={styles.locationText}>Noida, Sector 62</Text>
          </View>
        </View>

        <Switch 
          value={isOnline}
          onValueChange={onToggle}
          trackColor={{ false: '#CBD5E1', true: Colors.light.success }}
          thumbColor="#fff"
          disabled={isLoading}
        />
      </View>
    </View>
  );
};

export default OnlineStatusCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  onlineBorder: { borderColor: Colors.light.success + '40' },
  offlineBorder: { borderColor: Colors.light.danger + '40' },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  info: {
    flex: 1
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B'
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4
  }
});
