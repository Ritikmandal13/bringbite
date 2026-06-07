import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, TouchableOpacity, ActivityIndicator, Alert 
} from 'react-native';
import { RefreshCcw, Search, ArrowLeft, Filter, Utensils, Plus } from 'lucide-react-native';
import { THEME } from '@/constants/theme';
import { useMenu } from '@/hooks';
import { useRouter } from 'expo-router';
import { MenuItemCard } from './components/MenuItemCard';

export default function MenuHubScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('All items');
  const { items, loading, toggleItem, deleteItem, refetch } = useMenu();

  const handleDelete = (id: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this menu item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            const success = await deleteItem(id);
            if (success) {
              Alert.alert('Success', 'Item deleted successfully');
            } else {
              Alert.alert('Error', 'Failed to delete item');
            }
          }
        }
      ]
    );
  };

  // Extract all customizations (Add-ons) across all menu items
  const addons = items.reduce((acc: any[], item: any) => {
    if (item.menu_customizations) {
      item.menu_customizations.forEach((cust: any) => {
        acc.push({
          ...cust,
          parentItemName: item.name
        });
      });
    }
    return acc;
  }, []);

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          {/* --- HEADER --- */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity 
                style={styles.backBtn}
                onPress={() => router.setParams({ mode: 'inventory' })}
              >
                <ArrowLeft size={22} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Menu Hub</Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconBtn} onPress={refetch}>
                <RefreshCcw size={22} color="#0F172A" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={THEME.colors.primary} />
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {/* --- USER INFO --- */}
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Spice Garden</Text>
                <Text style={styles.userCuisines}>North Indian, South Indian, Chinese, Starters</Text>
              </View>

              {/* --- PILL TABS --- */}
              <View style={styles.tabsContainer}>
                <TouchableOpacity 
                  onPress={() => setActiveTab('All items')}
                  style={[styles.tab, activeTab === 'All items' && styles.tabActive]}
                >
                  <Text style={[styles.tabText, activeTab === 'All items' && styles.tabTextActive]}>
                    All items ({items.length})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setActiveTab('Add-ons')}
                  style={[styles.tab, activeTab === 'Add-ons' && styles.tabActive]}
                >
                  <Text style={[styles.tabText, activeTab === 'Add-ons' && styles.tabTextActive]}>
                    Add-ons ({addons.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {/* --- CONTENT LIST --- */}
              <View style={styles.listContainer}>
                {activeTab === 'All items' ? (
                  items.length > 0 ? (
                    items.map((item: any) => (
                      <MenuItemCard
                        key={item.id}
                        item={item}
                        onToggle={toggleItem}
                        onDelete={handleDelete}
                        isHubMode={true}
                      />
                    ))
                  ) : (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyTitle}>No items found</Text>
                      <Text style={styles.emptySubtitle}>Click ADD button below to create menu items.</Text>
                    </View>
                  )
                ) : (
                  addons.length > 0 ? (
                    addons.map((addon: any) => {
                      const statusColors = {
                        APPROVED: { bg: '#DEF7EC', text: '#03543F' },
                        PENDING: { bg: '#FEF3C7', text: '#92400E' },
                        REJECTED: { bg: '#FDE8E8', text: '#9B1C1C' },
                      }[addon.status as 'APPROVED' | 'PENDING' | 'REJECTED'] || { bg: '#F1F5F9', text: '#475569' };

                      return (
                        <View key={addon.id} style={styles.addonCard}>
                          <View style={styles.addonInfo}>
                            <Text style={styles.addonName}>{addon.name}</Text>
                            <Text style={styles.addonParent}>For: {addon.parentItemName}</Text>
                            <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                              <Text style={[styles.statusText, { color: statusColors.text }]}>
                                {addon.status}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.addonPrice}>₹{addon.price}</Text>
                        </View>
                      );
                    })
                  ) : (
                    <View style={styles.emptyState}>
                      <Text style={styles.emptyTitle}>No add-ons found</Text>
                      <Text style={styles.emptySubtitle}>Add-ons can be created while adding or editing menu items.</Text>
                    </View>
                  )
                )}
              </View>
            </ScrollView>
          )}

          {/* --- FLOATING BUTTONS --- */}
          <View style={styles.floatingContainer}>
            <TouchableOpacity 
              style={styles.addBtn}
              onPress={() => router.push('/menu/add')}
            >
               <Plus size={20} color="#fff" strokeWidth={3} />
               <Text style={styles.addBtnText}>ADD NEW ITEM</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuFab}
              onPress={() => router.setParams({ mode: 'inventory' })}
            >
               <Utensils size={20} color="#0F172A" strokeWidth={2.5} />
               <Text style={styles.menuFabText}>View Inventory</Text>
            </TouchableOpacity>
          </View>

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 15,
  },
  iconBtn: { padding: 4 },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: { flexGrow: 1, paddingBottom: 150 },
  
  userInfo: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  userName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
  },
  userCuisines: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 4,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#0F172A',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  addonCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addonInfo: {
    flex: 1,
    gap: 4,
    alignItems: 'flex-start',
  },
  addonName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  addonParent: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  addonPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },

  floatingContainer: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    alignItems: 'flex-end',
    gap: 12,
  },
  addBtn: {
    backgroundColor: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  menuFab: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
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
    fontSize: 14,
    fontWeight: '700',
  },
});
