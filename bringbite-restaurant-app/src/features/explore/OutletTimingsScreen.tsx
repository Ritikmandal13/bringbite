import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, Switch, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, Clock } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function OutletTimingsScreen() {
  const router = useRouter();
  const [expandedDay, setExpandedDay] = useState<string | null>('Monday');
  
  // Mock state for timings
  const [timings, setTimings] = useState(
    DAYS.reduce((acc, day) => {
      acc[day] = {
        isOpen: true,
        openTime: '09:00 AM',
        closeTime: '10:00 PM',
      };
      return acc;
    }, {} as Record<string, { isOpen: boolean, openTime: string, closeTime: string }>)
  );

  const toggleDayExpanded = (day: string) => {
    setExpandedDay(expandedDay === day ? null : day);
  };

  const toggleDayStatus = (day: string) => {
    setTimings({
      ...timings,
      [day]: { ...timings[day], isOpen: !timings[day].isOpen }
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Outlet timings</Text>
      </View>

      <View style={styles.tabContainer}>
        <View style={styles.activeTab}>
          <Text style={styles.activeTabText}>Bringbite delivery</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {DAYS.map((day) => {
          const isExpanded = expandedDay === day;
          const dayData = timings[day];

          return (
            <View key={day} style={[styles.dayCard, isExpanded && styles.dayCardExpanded]}>
              <TouchableOpacity 
                style={styles.dayHeader} 
                activeOpacity={0.7}
                onPress={() => toggleDayExpanded(day)}
              >
                <View style={styles.dayHeaderLeft}>
                  {isExpanded ? (
                    <ChevronUp size={20} color={THEME.colors.text.main} />
                  ) : (
                    <ChevronDown size={20} color={THEME.colors.text.main} />
                  )}
                  <Text style={styles.dayTitle}>{day}</Text>
                </View>
                <View style={styles.dayHeaderRight}>
                  <Text style={styles.statusText}>{dayData.isOpen ? 'Open' : 'Closed'}</Text>
                  <Switch
                    value={dayData.isOpen}
                    onValueChange={() => toggleDayStatus(day)}
                    trackColor={{ false: '#D1D5DB', true: THEME.colors.status.success }}
                    thumbColor="#FFFFFF"
                    style={styles.switch}
                  />
                </View>
              </TouchableOpacity>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  {/* Opening Time */}
                  <View style={styles.timeSection}>
                    <View style={styles.timeLabelContainer}>
                      <Clock size={16} color={THEME.colors.text.main} style={styles.timeIcon} />
                      <Text style={styles.timeLabel}>Opening time</Text>
                    </View>
                    <View style={styles.inputContainer}>
                      <TextInput 
                        style={styles.timeInput}
                        value={dayData.openTime}
                        editable={false} // In a real app, this would open a time picker
                      />
                      <Clock size={18} color={THEME.colors.text.muted} />
                    </View>
                    <Text style={styles.currentText}>Current: {dayData.openTime}</Text>
                  </View>

                  {/* Closing Time */}
                  <View style={styles.timeSection}>
                    <View style={styles.timeLabelContainer}>
                      <Clock size={16} color={THEME.colors.text.main} style={styles.timeIcon} />
                      <Text style={styles.timeLabel}>Closing time</Text>
                    </View>
                    <View style={styles.inputContainer}>
                      <TextInput 
                        style={styles.timeInput}
                        value={dayData.closeTime}
                        editable={false} // In a real app, this would open a time picker
                      />
                      <Clock size={18} color={THEME.colors.text.muted} />
                    </View>
                    <Text style={styles.currentText}>Current: {dayData.closeTime}</Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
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
    fontSize: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: THEME.spacing.md,
  },
  activeTab: {
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: THEME.colors.primary, // Using app's primary color instead of blue
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  activeTabText: {
    color: THEME.colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: 40,
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.md,
    marginBottom: 8,
    overflow: 'hidden',
  },
  dayCardExpanded: {
    backgroundColor: '#F8FAFC',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: THEME.spacing.md,
  },
  dayHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 12,
  },
  dayHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: THEME.colors.text.main,
    marginRight: 12,
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
  expandedContent: {
    paddingHorizontal: THEME.spacing.md,
    paddingBottom: THEME.spacing.md,
  },
  timeSection: {
    marginTop: 12,
  },
  timeLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeIcon: {
    marginRight: 6,
  },
  timeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.text.main,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    height: 44,
  },
  timeInput: {
    flex: 1,
    fontSize: 15,
    color: THEME.colors.secondary,
  },
  currentText: {
    fontSize: 12,
    color: THEME.colors.text.muted,
    marginTop: 6,
  },
});
