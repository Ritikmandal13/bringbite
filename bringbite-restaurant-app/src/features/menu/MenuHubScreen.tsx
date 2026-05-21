import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, TouchableOpacity 
} from 'react-native';
import { RefreshCcw, Search, Menu as MenuIcon, Filter, Utensils, Plus } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function MenuHubScreen() {
  const [activeTab, setActiveTab] = useState('All items');

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          {/* --- HEADER --- */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Menu</Text>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconBtn}>
                <RefreshCcw size={22} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Search size={22} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <MenuIcon size={22} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* --- USER INFO --- */}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Arjun</Text>
              <Text style={styles.userCuisines}>North Indian, South Indian, Chinese</Text>
            </View>

            {/* --- FILTER BUTTON --- */}
            <TouchableOpacity style={styles.filterBtn}>
              <Filter size={18} color="#fff" />
              <Text style={styles.filterBtnText}>Filter</Text>
            </TouchableOpacity>

            {/* --- PILL TABS --- */}
            <View style={styles.tabsContainer}>
              <TouchableOpacity 
                onPress={() => setActiveTab('All items')}
                style={[styles.tab, activeTab === 'All items' && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === 'All items' && styles.tabTextActive]}>
                  All items
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setActiveTab('Add-ons')}
                style={[styles.tab, activeTab === 'Add-ons' && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === 'Add-ons' && styles.tabTextActive]}>
                  Add-ons
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content area will be mapped here */}

          </ScrollView>

          {/* --- FLOATING BUTTONS --- */}
          <View style={styles.floatingContainer}>
            <TouchableOpacity style={styles.addBtn}>
               <Plus size={20} color="#fff" strokeWidth={3} />
               <Text style={styles.addBtnText}>ADD</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.menuFab}>
               <Utensils size={20} color="#0F172A" strokeWidth={2.5} />
               <Text style={styles.menuFabText}>Menu</Text>
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#fff' },
  safeArea: { 
    flex: 1, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0F172A',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 15,
  },
  iconBtn: { padding: 4 },
  
  scrollContent: { flexGrow: 1, paddingBottom: 120 },
  
  userInfo: {
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  userName: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  userCuisines: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 4,
  },

  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    alignSelf: 'flex-start',
    marginLeft: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
    marginBottom: 25,
  },
  filterBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    marginHorizontal: 16,
    borderRadius: 15,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: '#fff',
    // Subtle shadow for the active white tab
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#0F172A',
  },

  floatingContainer: {
    position: 'absolute',
    bottom: 120,
    right: 20,
    alignItems: 'flex-end',
    gap: 12,
  },
  addBtn: {
    backgroundColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  menuFab: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  menuFabText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '700',
  },
});
