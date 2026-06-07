import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView 
} from 'react-native';
import { Info } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

// Sub-components
import { FeedbackHeader } from './components/FeedbackHeader';
import { FeedbackTabs } from './components/FeedbackTabs';
import { FeedbackSearchBar } from './components/FeedbackSearchBar';
import { DateRangeModal } from './components/DateRangeModal';
import { FeedbackGeneralFilterModal } from './components/FeedbackGeneralFilterModal';

export default function FeedbackScreen() {
  const [activeTab, setActiveTab] = useState('Reviews');
  const [isDateVisible, setIsDateVisible] = useState(false);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [selectedRange, setSelectedRange] = useState('Last 5 days');

  const handleApplyDate = (range: string) => {
    setSelectedRange(range);
  };

  const handleApplyFilters = (filters: any) => {
    console.log('General filters:', filters);
  };

  return (
    <View style={styles.outerContainer}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          
          <FeedbackHeader />

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            
            <FeedbackTabs activeTab={activeTab} onTabPress={setActiveTab} />

            <FeedbackSearchBar 
              selectedRange={selectedRange}
              onDatePress={() => setIsDateVisible(true)}
              onFilterPress={() => setIsFilterVisible(true)}
            />

            {/* --- STATS INFO --- */}
            <View style={styles.statsRow}>
              <Text style={styles.statsTitle}>{activeTab} (0)</Text>
              <View style={styles.infoRow}>
                <Info size={14} color="#94A3B8" />
                <Text style={styles.infoText}>Delivery reviews are only visible to you</Text>
              </View>
            </View>

            {/* --- EMPTY STATE --- */}
            <View style={styles.emptyContainer}>
               <Text style={styles.emptyText}>No {activeTab.toLowerCase()} found.</Text>
               <Text style={styles.rangeSubtext}>for {selectedRange}</Text>
            </View>

          </ScrollView>

          {/* --- DATE RANGE MODAL --- */}
          <DateRangeModal 
            visible={isDateVisible}
            onClose={() => setIsDateVisible(false)}
            onApply={handleApplyDate}
          />

          {/* --- GENERAL FILTER MODAL --- */}
          <FeedbackGeneralFilterModal 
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
  outerContainer: { flex: 1, backgroundColor: '#fff' },
  safeArea: { 
    flex: 1, 
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 100 },
  
  statsRow: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000',
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#94A3B8',
  },
  rangeSubtext: {
    fontSize: 14,
    color: '#CBD5E1',
    fontWeight: '500',
    marginTop: 4,
  },
});
