import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  ArrowLeft, Search, User, Home, ChevronRight, Info, Clock, Users, 
  Truck, MapPin, FileText, Star, MessageSquare, HelpCircle, Edit, 
  IndianRupee, Receipt 
} from 'lucide-react-native';
import { THEME } from '@/constants/theme'; // Assuming THEME is in constants

const exploreSections = [
  {
    title: 'Manage outlet',
    items: [
      { id: 'info', label: 'Outlet info', icon: Info },
      { id: 'timings', label: 'Outlet timings', icon: Clock },
      { id: 'staff', label: 'Manage staff', icon: Users },
      { id: 'tiffin', label: 'Tiffin Plans', icon: FileText },
    ],
  },
  {
    title: 'Settings',
    items: [
      { id: 'delivery', label: 'Delivery settings', icon: Truck },
      { id: 'zone', label: 'Zone Setup', icon: MapPin },
    ],
  },
  {
    title: 'Orders',
    items: [
      { id: 'history', label: 'Order history', icon: FileText },
      { id: 'complaints', label: 'Complaints', icon: Star },
      { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    ],
  },
  {
    title: 'Help',
    items: [
      { id: 'help', label: 'Help centre', icon: HelpCircle },
      { id: 'feedback', label: 'Share your feedback', icon: Edit },
    ],
  },
  {
    title: 'Accounting',
    items: [
      { id: 'payout', label: 'Payout', icon: IndianRupee },
      { id: 'invoices', label: 'Invoices', icon: Receipt },
    ],
  },
];

export default function ExploreScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Explore more</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Search size={22} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileButton}>
            <User size={20} color="#555" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity 
          style={styles.restaurantCard} 
          activeOpacity={0.7}
          onPress={() => router.push('/switch-outlet')}
        >
          <View style={styles.restaurantIconWrapper}>
            <Home size={20} color="#000" />
          </View>
          <View style={styles.restaurantInfo}>
            <Text style={styles.restaurantName}>Rishi's Kitchen</Text>
            <Text style={styles.restaurantAddress}>Bank of India colony, Wardha</Text>
          </View>
          <ChevronRight size={20} color="#999" />
        </TouchableOpacity>

        {exploreSections.map((section, index) => (
          <View key={index} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.gridContainer}>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <TouchableOpacity 
                    key={item.id} 
                    style={styles.gridItem} 
                    activeOpacity={0.7}
                    onPress={() => {
                      if (item.id === 'info') {
                        router.push('/outlet-info');
                      } else if (item.id === 'timings') {
                        router.push('/outlet-timings');
                      } else if (item.id === 'staff') {
                        router.push('/manage-staff');
                      } else if (item.id === 'tiffin') {
                        router.push('/tiffin');
                      } else if (item.id === 'delivery') {
                        router.push('/delivery-settings');
                      } else if (item.id === 'help') {
                        router.push('/help-centre');
                      } else if (item.id === 'feedback') {
                        router.push('/share-feedback');
                      }
                    }}
                  >
                    <View style={styles.card}>
                      <Icon size={24} color="#000" />
                    </View>
                    <Text style={styles.cardLabel}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {index < exploreSections.length - 1 && <View style={styles.divider} />}
          </View>
        ))}
        {/* Add extra padding at the bottom for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  scrollContent: {
    padding: 16,
  },
  restaurantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  restaurantIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  restaurantInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  restaurantAddress: {
    fontSize: 13,
    color: '#777',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  gridItem: {
    width: '33.33%',
    paddingHorizontal: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAEAEA',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 13,
    color: '#444',
    textAlign: 'center',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginTop: 8,
    marginBottom: 4,
  },
});
