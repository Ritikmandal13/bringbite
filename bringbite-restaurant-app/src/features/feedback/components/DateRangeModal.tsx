import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, Modal, TouchableOpacity, 
  TouchableWithoutFeedback, Platform, ScrollView 
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Calendar } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

interface DateRangeModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (range: string) => void;
}

const RANGES = [
  { id: 'today', title: 'Today so far', subtitle: 'Sun, 3 May 2026' },
  { id: 'yesterday', title: 'Yesterday', subtitle: 'Sat, 2 May 2026' },
  { id: 'this_week', title: 'This week so far', subtitle: '27 Apr - 3 May' },
  { id: 'last_week', title: 'Last week', subtitle: '20 Apr - 26 Apr' },
  { id: 'this_month', title: 'This month so far', subtitle: '1 May - 3 May' },
  { id: 'last_month', title: 'Last month', subtitle: '1 Apr - 30 Apr' },
  { id: 'last_5_days', title: 'Last 5 days', subtitle: '29 Apr - 3 May' },
  { id: 'custom', title: 'Custom date', subtitle: 'Select start and end date' },
];

export function DateRangeModal({ visible, onClose, onApply }: DateRangeModalProps) {
  const [selectedId, setSelectedId] = useState('last_5_days');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [pickerMode, setPickerMode] = useState<'start' | 'end' | null>(null);

  const formatDate = (date: Date | null) => {
    if (!date) return 'Select date';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleConfirm = (date: Date) => {
    if (pickerMode === 'start') setStartDate(date);
    if (pickerMode === 'end') setEndDate(date);
    setPickerMode(null);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.content}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Date range selection</Text>
              </View>

              <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
                {RANGES.map((item) => (
                  <View key={item.id}>
                    <TouchableOpacity 
                      style={styles.optionItem}
                      onPress={() => setSelectedId(item.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.textContainer}>
                        <Text style={styles.optionTitle}>{item.title}</Text>
                        <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                      </View>
                      <View style={[
                        styles.radioCircle, 
                        selectedId === item.id && styles.radioCircleActive
                      ]}>
                        {selectedId === item.id && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>

                    {/* Custom Date Inputs */}
                    {item.id === 'custom' && selectedId === 'custom' && (
                      <View style={styles.customDateContainer}>
                        <TouchableOpacity 
                          style={styles.dateInput} 
                          onPress={() => setPickerMode('start')}
                        >
                          <Text style={styles.dateLabel}>Start Date</Text>
                          <View style={styles.dateValueRow}>
                            <Text style={styles.dateValue}>{formatDate(startDate)}</Text>
                            <Calendar size={16} color={THEME.colors.primary} />
                          </View>
                        </TouchableOpacity>
                        
                        <View style={styles.dateSeparator} />

                        <TouchableOpacity 
                          style={styles.dateInput} 
                          onPress={() => setPickerMode('end')}
                        >
                          <Text style={styles.dateLabel}>End Date</Text>
                          <View style={styles.dateValueRow}>
                            <Text style={styles.dateValue}>{formatDate(endDate)}</Text>
                            <Calendar size={16} color={THEME.colors.primary} />
                          </View>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </ScrollView>

              <View style={styles.footer}>
                <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.applyBtn}
                  onPress={() => {
                    const range = RANGES.find(r => r.id === selectedId);
                    if (selectedId === 'custom' && startDate && endDate) {
                      onApply(`${formatDate(startDate)} - ${formatDate(endDate)}`);
                    } else {
                      onApply(range?.title || '');
                    }
                    onClose();
                  }}
                >
                  <Text style={styles.applyBtnText}>Apply</Text>
                </TouchableOpacity>
              </View>

              <DateTimePickerModal
                isVisible={pickerMode !== null}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={() => setPickerMode(null)}
              />
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '85%',
  },
  header: {
    paddingVertical: 25,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  scrollArea: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 18,
  },
  textContainer: { flex: 1 },
  optionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  radioCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 15,
  },
  radioCircleActive: {
    borderColor: THEME.colors.primary,
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: THEME.colors.primary,
  },
  customDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
    marginTop: -5,
  },
  dateInput: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dateValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  dateSeparator: {
    width: 1,
    height: 30,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 15,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
  },
  cancelBtn: {
    flex: 1,
    height: 60,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  applyBtn: {
    flex: 1,
    height: 60,
    borderRadius: 15,
    backgroundColor: THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
  },
});

