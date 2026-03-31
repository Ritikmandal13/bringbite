import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { confirmStartup, confirmDelivery } from '../../../store/slices/riderSlice';

interface Mission {
  id?: string;
  restaurant: string;
  customer: string;
  distance: string;
  status: 'pickup' | 'delivery';
}

const ActiveMissionCard = ({ mission }: { mission: Mission }) => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(state => state.rider);

  const handleAction = async () => {
    if (!mission.id) return;
    if (mission.status === 'pickup') {
      await dispatch(confirmStartup(mission.id));
    } else {
      await dispatch(confirmDelivery(mission.id));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
           <Text style={styles.badgeText}>Active Mission</Text>
        </View>
        <TouchableOpacity style={styles.navButton}>
           <Ionicons name="navigate" size={18} color={Colors.light.primary} />
           <Text style={styles.navText}>Navigate</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.orderFlow}>
        <View style={styles.step}>
           <View style={[styles.stepIcon, mission.status === 'pickup' && styles.activeStep]}>
              <Ionicons name="cube" size={20} color={mission.status === 'pickup' ? '#fff' : '#94A3B8'} />
           </View>
           <View style={styles.stepInfo}>
              <Text style={styles.stepLabel}>Pickup From</Text>
              <Text style={styles.stepValue} numberOfLines={1}>{mission.restaurant}</Text>
           </View>
        </View>

        <View style={styles.line} />

        <View style={styles.step}>
           <View style={[styles.stepIcon, mission.status === 'delivery' && styles.activeStep]}>
              <Ionicons name="checkmark-circle" size={20} color={mission.status === 'delivery' ? '#fff' : '#94A3B8'} />
           </View>
           <View style={styles.stepInfo}>
              <Text style={styles.stepLabel}>Deliver To</Text>
              <Text style={styles.stepValue} numberOfLines={1}>{mission.customer}</Text>
           </View>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.mainAction, isLoading && styles.disabled]}
        onPress={handleAction}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.mainActionText}>
            {mission.status === 'pickup' ? 'Confirm Pickup' : 'Complete Delivery'}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default ActiveMissionCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 24,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: Colors.light.primary + '15'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25
  },
  badge: {
     paddingHorizontal: 12,
     paddingVertical: 6,
     backgroundColor: Colors.light.primary + '15',
     borderRadius: 12
  },
  badgeText: {
     color: Colors.light.primary,
     fontSize: 12,
     fontWeight: 'bold',
     textTransform: 'uppercase'
  },
  navButton: {
     flexDirection: 'row',
     alignItems: 'center',
     gap: 6
  },
  navText: {
     color: Colors.light.primary,
     fontWeight: 'bold',
     fontSize: 14
  },
  orderFlow: {
     marginBottom: 30
  },
  step: {
     flexDirection: 'row',
     alignItems: 'center',
  },
  stepIcon: {
     width: 44,
     height: 44,
     borderRadius: 14,
     backgroundColor: '#F1F5F9',
     justifyContent: 'center',
     alignItems: 'center',
     marginRight: 15
  },
  activeStep: {
     backgroundColor: Colors.light.primary,
  },
  stepInfo: {
     flex: 1
  },
  stepLabel: {
     fontSize: 12,
     color: '#64748B',
     marginBottom: 2
  },
  stepValue: {
     fontSize: 16,
     fontWeight: 'bold',
     color: '#1E293B'
  },
  line: {
     width: 2,
     height: 25,
     backgroundColor: '#F1F5F9',
     marginLeft: 21,
     marginVertical: 4
  },
  mainAction: {
     backgroundColor: Colors.light.primary,
     paddingVertical: 18,
     borderRadius: 18,
     alignItems: 'center',
     justifyContent: 'center',
     shadowColor: Colors.light.primary,
     shadowOffset: { width: 0, height: 8 },
     shadowOpacity: 0.25,
     shadowRadius: 15,
     elevation: 6
  },
  disabled: {
     opacity: 0.7
  },
  mainActionText: {
     color: '#fff',
     fontSize: 16,
     fontWeight: 'bold'
  }
});
