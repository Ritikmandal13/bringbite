import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  ArrowLeft, Globe, ClipboardList, Search, 
  Power, Utensils, Store, FileText, Wallet, ChevronRight 
} from 'lucide-react-native';
import { THEME } from '@/constants/theme';

const HELP_CATEGORIES = [
  {
    id: 'status',
    title: 'Outlet online / offline status',
    subtitle: 'Current status & details',
    icon: Power,
  },
  {
    id: 'orders',
    title: 'Order related issues',
    subtitle: 'Cancellations & delivery related concerns',
    icon: Utensils,
  },
  {
    id: 'restaurant',
    title: 'Restaurant',
    subtitle: 'Timings, contacts, FSSAI, bank details, location etc.',
    icon: Store,
  },
  {
    id: 'menu',
    title: 'Menu',
    subtitle: 'Items, photos, prices, charges etc.',
    icon: FileText,
  },
  {
    id: 'payments',
    title: 'Payments',
    subtitle: 'Statement of account, invoices etc.',
    icon: Wallet,
  },
];

export default function HelpCentreScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help centre</Text>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <Globe size={22} color={THEME.colors.secondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <ClipboardList size={22} color={THEME.colors.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>How can we help you</Text>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color={THEME.colors.text.muted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by issue"
            placeholderTextColor={THEME.colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Categories List */}
        <View style={styles.categoriesContainer}>
          {HELP_CATEGORIES.map((category, index) => {
            const Icon = category.icon;
            const isLast = index === HELP_CATEGORIES.length - 1;
            
            return (
              <TouchableOpacity 
                key={category.id} 
                style={[styles.categoryRow, !isLast && styles.categoryRowBorder]}
                activeOpacity={0.7}
              >
                <View style={styles.categoryIconWrapper}>
                  <Icon size={22} color={THEME.colors.secondary} />
                </View>
                <View style={styles.categoryTextContainer}>
                  <Text style={styles.categoryTitle}>{category.title}</Text>
                  <Text style={styles.categorySubtitle} numberOfLines={1}>{category.subtitle}</Text>
                </View>
                <ChevronRight size={20} color={THEME.colors.text.muted} />
              </TouchableOpacity>
            );
          })}
        </View>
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
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    padding: 8,
    marginLeft: 8,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.md,
    height: 48,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: THEME.colors.secondary,
  },
  categoriesContainer: {
    backgroundColor: '#FFFFFF',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  categoryRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryIconWrapper: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginBottom: 4,
  },
  categorySubtitle: {
    fontSize: 13,
    color: THEME.colors.text.main,
  },
});
