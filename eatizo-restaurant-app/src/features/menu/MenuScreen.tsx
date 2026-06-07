import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar,
  TouchableOpacity, ScrollView, Modal, Pressable, ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Utensils, X } from 'lucide-react-native';
import { THEME } from '@/constants/theme';
import { useMenu } from '@/hooks';

// Sub-components
import { MenuHeader } from './components/MenuHeader';
import { MenuTabs } from './components/MenuTabs';
import { EditMenuBanner } from './components/EditMenuBanner';
import { MenuSearchBar } from './components/MenuSearchBar';
import { MenuFilterModal } from './components/MenuFilterModal';
import { MenuEmptyState } from './components/MenuEmptyState';
import { MenuItemCard } from './components/MenuItemCard';
import MenuHubScreen from './MenuHubScreen';

export default function MenuScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [mode, setMode] = useState<'inventory' | 'hub'>('inventory');
  const [activeTab, setActiveTab] = useState('All items');
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isMenuModalVisible, setIsMenuModalVisible] = useState(false);
  const { items, loading, toggleItem } = useMenu();

  useEffect(() => {
    if (params.mode === 'hub') {
      setMode('hub');
    } else {
      setMode('inventory');
    }
  }, [params.mode]);

  const handleApplyFilters = (filters: any) => {
    console.log('Applying filters:', filters);
  };

  // If in Hub mode, show the new premium design
  if (mode === 'hub') {
    return <MenuHubScreen />;
  }

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          <MenuHeader />

          <ScrollView showsVerticalScrollIndicator={false}>
            <MenuTabs 
              activeTab={activeTab} 
              onTabPress={setActiveTab} 
              itemCount={items.length} 
            />

            <EditMenuBanner onEditPress={() => router.setParams({ mode: 'hub' })} />

            <MenuSearchBar onFilterPress={() => setIsFilterVisible(true)} />

            {/* --- CONTENT AREA --- */}
            <View style={styles.contentArea}>
              {loading ? (
                <ActivityIndicator color={THEME.colors.primary} style={{ marginTop: 40 }} />
              ) : activeTab === 'All items' ? (
                items.length > 0 ? (
                  <View style={styles.itemsList}>
                    {items.map((item: any) => (
                      <MenuItemCard 
                        key={item.id}
                        item={item}
                        onToggle={toggleItem}
                        isHubMode={false}
                      />
                    ))}
                  </View>
                ) : (
                  <MenuEmptyState 
                    title="No items available" 
                    subtitle="Items you add will appear here" 
                  />
                )
              ) : (
                <MenuEmptyState 
                  title="No add-ons available" 
                  subtitle="Approved add-ons will appear here" 
                />
              )}
            </View>
          </ScrollView>


          {/* --- FLOATING MENU BUTTON --- */}
          {!isMenuModalVisible && (
            <TouchableOpacity 
              style={styles.floatingMenuBtn} 
              activeOpacity={0.9}
              onPress={() => setIsMenuModalVisible(true)}
            >
              <Utensils size={20} color={THEME.colors.primary} strokeWidth={2.5} />
              <Text style={styles.floatingMenuText}>Menu</Text>
            </TouchableOpacity>
          )}

          {/* --- MENU MODAL --- */}
          <Modal
            visible={isMenuModalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setIsMenuModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <Pressable style={StyleSheet.absoluteFill} onPress={() => setIsMenuModalVisible(false)} />
              
              <View style={styles.menuModalContent}>
                <Text style={styles.menuModalTitle}>Menu</Text>
                <View style={styles.menuModalDivider} />
                {/* ScrollView for menu items can go here later */}
                <ScrollView showsVerticalScrollIndicator={false}>
                   {/* Empty state as per requirement */}
                </ScrollView>
              </View>

              <TouchableOpacity 
                style={styles.floatingCloseBtn} 
                activeOpacity={0.9}
                onPress={() => setIsMenuModalVisible(false)}
              >
                <X size={20} color="#0F172A" strokeWidth={2.5} />
                <Text style={styles.floatingCloseText}>Close</Text>
              </TouchableOpacity>
            </View>
          </Modal>

          <MenuFilterModal 
            visible={isFilterVisible}
            onClose={() => setIsFilterVisible(false)}
            onApply={handleApplyFilters}
          />

        </View>
      </SafeAreaView>
    </View>
  );
}


const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  safeArea: { 
    flex: 1, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  contentArea: { flex: 1 },
  itemsList: { paddingHorizontal: 16, paddingBottom: 20 },
  floatingMenuBtn: {
    position: 'absolute',
    right: 16,
    bottom: 110,
    flexDirection: 'row',
    backgroundColor: THEME.colors.white,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: THEME.colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingMenuText: {
    fontSize: 15,
    fontWeight: '800',
    color: THEME.colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  menuModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: 170, // Leave space for close button and bottom nav
    height: '45%', // Take up some space like in the image
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  menuModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  menuModalDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 16,
  },
  floatingCloseBtn: {
    position: 'absolute',
    right: 16,
    bottom: 110, // Same as floatingMenuBtn
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  floatingCloseText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
});
