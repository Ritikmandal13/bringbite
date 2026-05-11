import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import { MOCK_AVAILABLE_GIGS, MOCK_MY_BOOKINGS } from '../../../api/mockData/gigs';
import type { AvailableGig, GigGroup, GigBooking } from '../../../api/mockData/gigs';
import { GigCard } from '../components/GigCard';
import { BookedGigCard } from '../components/BookedGigCard';
import { useAlert } from '../../../context/AlertContext';

type TabKey = 'AVAILABLE' | 'BOOKED';

const GigsOverviewScreen = () => {
  const navigation = useNavigation();
  const { showAlert } = useAlert();
  const [activeTab, setActiveTab] = useState<TabKey>('AVAILABLE');
  
  // Data State
  const [availableGroups, setAvailableGroups] = useState<GigGroup[]>([]);
  const [myBookings, setMyBookings] = useState<GigBooking[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection State for Available Gigs
  const [selectedGigs, setSelectedGigs] = useState<Set<string>>(new Set());
  
  // ── Load Data ──────────────────────────────────────────────────────────

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setAvailableGroups(MOCK_AVAILABLE_GIGS.data);
      setMyBookings(MOCK_MY_BOOKINGS.data);
      setLoading(false);
    }, 600);
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleBookSingleGig = (gig: AvailableGig) => {
    showAlert({
      title: 'Confirm Booking',
      message: `Are you sure you want to book the ${gig.title} shift?\nNote: You must maintain a minimum pocket balance to book slots.`,
      type: 'confirm',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: () => {
            showAlert({ title: 'Success', message: 'Your slot has been booked successfully!', type: 'success' });
            setActiveTab('BOOKED');
          }
        }
      ],
    });
  };

  const handleCancelBooking = (booking: GigBooking) => {
    showAlert({
      title: 'Cancel Booking',
      message: `Are you sure you want to cancel the shift on ${booking.date}?\nLate cancellations may incur a penalty.`,
      type: 'warning',
      buttons: [
        { text: 'No, Keep it', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            showAlert({ title: 'Cancelled', message: 'Your booking has been cancelled.', type: 'info' });
            setMyBookings(prev => 
              prev.map(b => b.bookingId === booking.bookingId ? { ...b, status: 'CANCELLED' } : b)
            );
          }
        }
      ],
    });
  };

  const formatBookingDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.getTime() === today.getTime();
    const isTomorrow = date.getTime() === tomorrow.getTime();

    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (isToday) {
      return `Today, ${formattedDate}`;
    } else if (isTomorrow) {
      return `Tomorrow, ${formattedDate}`;
    } else {
      return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }
  };

  // ── Render Helpers ─────────────────────────────────────────────────────

  const renderAvailableTab = () => {
    if (availableGroups.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Gigs Available</Text>
          <Text style={styles.emptySub}>There are currently no open slots in your area. Check back later.</Text>
        </View>
      );
    }

    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={20} color="#3B82F6" />
          <Text style={styles.infoBannerText}>
            Book shifts in advance to secure your earnings. Slots are filled on a first-come, first-served basis.
          </Text>
        </View>

        {availableGroups.map((group) => (
          <View key={group.type} style={styles.groupSection}>
            <View style={styles.groupHeader}>
              <Text style={styles.groupTitle}>{group.label}</Text>
              <Text style={styles.groupTime}>{group.timeRange}</Text>
            </View>
            
            {group.gigs.map((gig) => (
              <GigCard
                key={gig.gigId}
                timeRange={`${new Date(gig.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – ${new Date(gig.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                area={gig.area}
                pricePerHour={gig.pricePerHour}
                totalSlots={gig.totalSlots}
                bookedSlots={gig.bookedSlots}
                isAvailable={gig.isAvailable}
                onPress={() => handleBookSingleGig(gig)}
              />
            ))}
          </View>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>
    );
  };

  const renderBookedTab = () => {
    if (myBookings.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="calendar" size={64} color="#CBD5E1" style={{ marginBottom: 16 }} />
          <Text style={[styles.emptyTitle, { fontSize: 20, color: '#1C1C2E' }]}>No upcoming shifts</Text>
          <Text style={[styles.emptySub, { marginBottom: 24 }]}>Book a shift from the Available tab to start earning</Text>
          <TouchableOpacity 
            style={{ backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}
            onPress={() => setActiveTab('AVAILABLE')}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Browse Available Shifts</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {myBookings.map((booking) => (
          <BookedGigCard
            key={booking.bookingId}
            title={booking.gigTitle}
            date={formatBookingDate(booking.date)}
            startTime={booking.startTime}
            endTime={booking.endTime}
            area={booking.area}
            status={booking.status}
            earnings={booking.earnings}
            onCancel={() => handleCancelBooking(booking)}
          />
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gigs Schedule</Text>
        <View style={{ width: 34 }} />
      </View>

      {/* Custom Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'AVAILABLE' && styles.tabActive]}
          onPress={() => setActiveTab('AVAILABLE')}
        >
          <Text style={[styles.tabText, activeTab === 'AVAILABLE' && styles.tabTextActive]}>
            Available
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'BOOKED' && styles.tabActive]}
          onPress={() => setActiveTab('BOOKED')}
        >
          <Text style={[styles.tabText, activeTab === 'BOOKED' && styles.tabTextActive]}>
            My Bookings
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        activeTab === 'AVAILABLE' ? renderAvailableTab() : renderBookedTab()
      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff',
  },
  headerBack: { padding: 6 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.text },
  
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 16,
    paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
    gap: 12,
  },
  tab: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    backgroundColor: '#F1F5F9', alignItems: 'center',
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },
  tabTextActive: { color: '#fff' },

  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  
  infoBanner: {
    flexDirection: 'row', backgroundColor: '#EFF6FF', padding: 14, borderRadius: 12,
    marginBottom: 20, alignItems: 'flex-start', gap: 10, borderWidth: 1, borderColor: '#DBEAFE',
  },
  infoBannerText: { flex: 1, fontSize: 13, color: '#1E40AF', lineHeight: 18, fontWeight: '500' },
  
  groupSection: { marginBottom: 24 },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 },
  groupTitle: { fontSize: 18, fontWeight: '800', color: Colors.text },
  groupTime: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: Colors.text, marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  fabContainer: {
    position: 'absolute', bottom: Platform.OS === 'ios' ? 34 : 20, left: 20, right: 20,
  },
  bookButton: {
    backgroundColor: Colors.primary, borderRadius: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', paddingVertical: 16,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 8, gap: 8,
  },
  bookButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default GigsOverviewScreen;
