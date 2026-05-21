// ─── GigsBannerCard ────────────────────────────────────────────────────────────
// Banner card for the home screen that promotes gig scheduling.
// Two variants:
//   1. Default: "Schedule Your Next Shift" with next available slot info
//   2. Booked: Green-tinted "Upcoming Shift" with booked gig details
// Tapping navigates to GigsOverviewScreen.
// ────────────────────────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

interface GigsBannerCardProps {
  hasUpcomingGig?: boolean;
  upcomingGigTime?: string;
  upcomingGigType?: string;
  nextAvailableSlot?: string;
}

const BRAND = {
  orange: '#E8500A',
  green: '#10B981',
  navy: '#1C1C2E',
};

const GigsBannerCard: React.FC<GigsBannerCardProps> = ({
  hasUpcomingGig = false,
  upcomingGigTime = '7:00 PM – 11:00 PM',
  upcomingGigType = 'Dinner Shift',
  nextAvailableSlot = 'Dinner slot available: 6PM–10PM',
}) => {
  const navigation = useNavigation<any>();

  const handlePress = () => {
    navigation.navigate('GigsOverview');
  };

  if (hasUpcomingGig) {
    return (
      <TouchableOpacity
        style={[styles.container, styles.bookedContainer]}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={[styles.iconContainer, styles.bookedIconContainer]}>
          <Ionicons name="checkmark-circle" size={24} color={BRAND.green} />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, styles.bookedTitle]}>Upcoming Shift</Text>
          <Text style={styles.bookedSubtitle}>
            {upcomingGigType} • {upcomingGigTime}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.actionBtn, styles.bookedActionBtn]}
          onPress={handlePress}
        >
          <Text style={[styles.actionBtnText, styles.bookedActionBtnText]}>View Details</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.iconContainer}>
        <Ionicons name="calendar" size={24} color={BRAND.orange} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>Schedule Your Next Shift</Text>
        <Text style={styles.subtitle} numberOfLines={1}>{nextAvailableSlot}</Text>
      </View>

      <TouchableOpacity
        style={styles.actionBtn}
        onPress={handlePress}
      >
        <Text style={styles.actionBtnText}>Book Now</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFEDD5',
    gap: 12,
    shadowColor: '#E8500A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  bookedContainer: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    shadowColor: '#10B981',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${BRAND.orange}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookedIconContainer: {
    backgroundColor: `${BRAND.green}15`,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1C1C2E',
    marginBottom: 3,
  },
  bookedTitle: {
    color: '#065F46',
  },
  subtitle: {
    fontSize: 12,
    color: '#D97706',
    fontWeight: '500',
  },
  bookedSubtitle: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
  },
  actionBtn: {
    backgroundColor: BRAND.orange,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookedActionBtn: {
    backgroundColor: BRAND.green,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  bookedActionBtnText: {},
});

export default GigsBannerCard;
