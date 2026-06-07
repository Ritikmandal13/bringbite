import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, Modal, TouchableOpacity, 
  TouchableWithoutFeedback, Platform 
} from 'react-native';
import { THEME } from '@/constants/theme';

interface MenuFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filter: string) => void;
}

export function MenuFilterModal({ visible, onClose, onApply }: MenuFilterModalProps) {
  const [selectedFilter, setSelectedFilter] = useState('In stock');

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
              {/* Title */}
              <Text style={styles.headerTitle}>Filters</Text>

              {/* Options List */}
              <View style={styles.optionsContainer}>
                <TouchableOpacity 
                  style={styles.optionItem} 
                  onPress={() => setSelectedFilter('Out of stock')}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.radioCircle, 
                    selectedFilter === 'Out of stock' && styles.radioCircleActive
                  ]}>
                    {selectedFilter === 'Out of stock' && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.optionText}>Out of stock items only</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.optionItem} 
                  onPress={() => setSelectedFilter('In stock')}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.radioCircle, 
                    selectedFilter === 'In stock' && styles.radioCircleActive
                  ]}>
                    {selectedFilter === 'In stock' && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.optionText}>In stock items only</Text>
                </TouchableOpacity>
              </View>

              {/* Apply Button */}
              <TouchableOpacity 
                style={styles.applyBtn}
                onPress={() => {
                  onApply(selectedFilter);
                  onClose();
                }}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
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
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000',
    marginBottom: 30,
  },
  optionsContainer: {
    marginBottom: 30,
    gap: 20,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: THEME.colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.colors.primary,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  applyBtn: {
    backgroundColor: THEME.colors.primary, // Using brand Orange
    height: 60,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  applyBtnText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
});

