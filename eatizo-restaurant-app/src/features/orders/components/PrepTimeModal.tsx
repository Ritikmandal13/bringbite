import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, TouchableOpacity, TextInput } from 'react-native';
import { THEME } from '@/constants/theme';

interface PrepTimeModalProps {
  visible: boolean;
  order: any;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
}

export function PrepTimeModal({ visible, order, onClose, onConfirm }: PrepTimeModalProps) {
  const [customPrepTime, setCustomPrepTime] = useState('');

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Set Prep Duration</Text>
          <Text style={styles.modalSub}>Select minutes needed to cook order #{order?.orderNumber}</Text>
          
          <View style={styles.grid}>
            {[15, 20, 30, 45].map(mins => (
              <TouchableOpacity
                key={mins}
                style={styles.timeBtn}
                onPress={() => {
                  onConfirm(mins);
                  setCustomPrepTime('');
                }}
              >
                <Text style={styles.timeBtnText}>{mins} Mins</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.customRow}>
            <TextInput
              style={styles.customInput}
              value={customPrepTime}
              onChangeText={setCustomPrepTime}
              placeholder="Enter custom mins"
              keyboardType="numeric"
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              style={[styles.customConfirm, !customPrepTime && styles.customConfirmDisabled]}
              disabled={!customPrepTime}
              onPress={() => {
                onConfirm(Number(customPrepTime));
                setCustomPrepTime('');
              }}
            >
              <Text style={styles.customConfirmText}>Set</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    gap: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: -8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 10,
  },
  timeBtn: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  timeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  customRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  customInput: {
    flex: 2,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '700',
  },
  customConfirm: {
    flex: 1,
    backgroundColor: THEME.colors.primary,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  customConfirmDisabled: {
    opacity: 0.5,
  },
  customConfirmText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  closeBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#64748B',
    fontWeight: '800',
    fontSize: 14,
  },
});
