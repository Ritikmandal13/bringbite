// ─── Product Verification Screen ───────────────────────────────────────────────
// Partner verifies order items at restaurant before pickup.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  ScrollView, Platform, Modal, TextInput, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useOrderModal } from '../../../context/OrderModalContext';
import Colors from '../../../constants/Colors';
import { useAlert } from '../../../context/AlertContext';

const ProductVerificationScreen = () => {
  const navigation = useNavigation<any>();
  const { activeOrder, advanceDeliveryStep } = useOrderModal();
  const { showAlert } = useAlert();

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [issueModalVisible, setIssueModalVisible] = useState(false);
  const [issueText, setIssueText] = useState('');

  if (!activeOrder) {
    navigation.goBack();
    return null;
  }

  const { items } = activeOrder;
  const allChecked = items.every(item => checkedItems[item.itemId]);

  // ── Toggle checkbox ────────────────────────────────────────────────────

  const toggleItem = (itemId: string) => {
    setCheckedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  // ── Camera ─────────────────────────────────────────────────────────────

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      showAlert({ title: 'Permission Required', message: 'Camera permission is needed to take a photo of the items.', type: 'warning' });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  // ── Submit Issue ───────────────────────────────────────────────────────

  const submitIssue = () => {
    if (!issueText.trim()) return;
    // TODO: Send issue to API
    console.log(`[ProductVerification] Issue reported: ${issueText}`);
    setIssueModalVisible(false);
    setIssueText('');
    showAlert({ title: 'Issue Reported', message: 'Your issue has been reported. Support will contact you shortly.', type: 'success' });
  };

  // ── Proceed ────────────────────────────────────────────────────────────

  const handleProceed = () => {
    if (photoUri) {
      // TODO: Upload photo to API
      console.log(`[ProductVerification] Would upload photo: ${photoUri}`);
    }
    advanceDeliveryStep(); // reached_restaurant → picking_up
    navigation.navigate('PickupOTP');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBack}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verify Products</Text>
        <View style={{ width: 34 }} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {/* Instructions */}
        <View style={styles.instructionCard}>
          <View style={styles.instructionIcon}>
            <Ionicons name="information-circle" size={24} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.instructionTitle}>Verify the order items</Text>
            <Text style={styles.instructionText}>
              Check each item against the order list. Take a photo for your records if needed.
            </Text>
          </View>
        </View>

        {/* Items Checklist */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Items ({items.length})</Text>

          {items.map((item, i) => {
            const isChecked = !!checkedItems[item.itemId];
            return (
              <TouchableOpacity
                key={item.itemId}
                style={[styles.checklistRow, i === items.length - 1 && { borderBottomWidth: 0 }]}
                onPress={() => toggleItem(item.itemId)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                  {isChecked && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
                <View style={styles.checklistItemInfo}>
                  <Text style={[styles.checklistItemName, isChecked && styles.checklistItemChecked]}>
                    {item.name}
                  </Text>
                  <Text style={styles.checklistItemQty}>Qty: {item.quantity} · ₹{item.price * item.quantity}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Camera Section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Photo Proof (Optional)</Text>

          {photoUri ? (
            <View style={styles.photoPreviewContainer}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              <View style={styles.photoActions}>
                <TouchableOpacity style={styles.retakeBtn} onPress={takePhoto}>
                  <Ionicons name="camera-outline" size={18} color={Colors.primary} />
                  <Text style={styles.retakeBtnText}>Retake</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.removeBtn} onPress={() => setPhotoUri(null)}>
                  <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                  <Text style={styles.removeBtnText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.cameraButton} onPress={takePhoto} activeOpacity={0.7}>
              <Ionicons name="camera-outline" size={32} color={Colors.primary} />
              <Text style={styles.cameraButtonText}>Take Photo</Text>
              <Text style={styles.cameraButtonSub}>Take a photo of the order items</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Report Issue */}
        <TouchableOpacity
          style={styles.issueButton}
          onPress={() => setIssueModalVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="warning-outline" size={20} color={Colors.danger} />
          <Text style={styles.issueButtonText}>Report Issue</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.proceedButton, !allChecked && styles.proceedButtonDisabled]}
          onPress={handleProceed}
          disabled={!allChecked}
          activeOpacity={0.85}
        >
          <Ionicons name="checkbox-outline" size={22} color="#fff" style={{ marginRight: 10 }} />
          <Text style={styles.proceedButtonText}>Items Verified — Proceed to Pickup</Text>
        </TouchableOpacity>
      </View>

      {/* Issue Modal */}
      <Modal visible={issueModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report Issue</Text>
              <TouchableOpacity onPress={() => setIssueModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtitle}>
              Describe the issue with the order items
            </Text>
            <TextInput
              style={styles.modalInput}
              multiline
              numberOfLines={4}
              placeholder="e.g., Item is missing, item is damaged..."
              placeholderTextColor="#94A3B8"
              value={issueText}
              onChangeText={setIssueText}
              textAlignVertical="top"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setIssueModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSubmit, !issueText.trim() && { opacity: 0.5 }]}
                onPress={submitIssue}
                disabled={!issueText.trim()}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F9' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 44 : 8, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  headerBack: { padding: 6 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: Colors.text },

  body: { flex: 1 },
  bodyContent: { padding: 16, gap: 14 },

  // Instructions
  instructionCard: {
    flexDirection: 'row', backgroundColor: `${Colors.primary}08`,
    borderRadius: 14, padding: 16, gap: 12,
    borderWidth: 1, borderColor: `${Colors.primary}20`,
  },
  instructionIcon: { marginTop: 2 },
  instructionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  instructionText: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 18,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, marginBottom: 14 },

  // Checklist
  checklistRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  checkbox: {
    width: 26, height: 26, borderRadius: 8,
    borderWidth: 2, borderColor: '#CBD5E1',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  checkboxChecked: { backgroundColor: Colors.success, borderColor: Colors.success },
  checklistItemInfo: { flex: 1 },
  checklistItemName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  checklistItemChecked: { textDecorationLine: 'line-through', color: '#94A3B8' },
  checklistItemQty: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },

  // Camera
  cameraButton: {
    alignItems: 'center', justifyContent: 'center', paddingVertical: 30,
    borderWidth: 2, borderColor: '#E2E8F0', borderStyle: 'dashed',
    borderRadius: 14, backgroundColor: '#F8FAFC',
  },
  cameraButtonText: { fontSize: 15, fontWeight: '700', color: Colors.primary, marginTop: 8 },
  cameraButtonSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  photoPreviewContainer: { gap: 12 },
  photoPreview: { width: '100%', height: 200, borderRadius: 14, backgroundColor: '#E2E8F0' },
  photoActions: { flexDirection: 'row', gap: 10 },
  retakeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.primary,
  },
  retakeBtnText: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  removeBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.danger,
  },
  removeBtnText: { fontSize: 14, fontWeight: '700', color: Colors.danger },

  // Issue
  issueButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  issueButtonText: { fontSize: 15, fontWeight: '700', color: Colors.danger },

  // Bottom bar
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    borderTopWidth: 1, borderTopColor: '#E2E8F0',
  },
  proceedButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, paddingVertical: 17, borderRadius: 14,
  },
  proceedButtonDisabled: { backgroundColor: '#94A3B8' },
  proceedButtonText: { fontSize: 15, fontWeight: '800', color: '#fff' },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', padding: 24,
  },
  modalContent: { backgroundColor: '#fff', borderRadius: 20, padding: 24 },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.text },
  modalSubtitle: { fontSize: 14, color: Colors.textSecondary, marginBottom: 16 },
  modalInput: {
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12,
    padding: 14, fontSize: 14, minHeight: 100, color: Colors.text,
    backgroundColor: '#F8FAFC',
  },
  modalButtons: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalCancel: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center',
  },
  modalCancelText: { fontSize: 15, fontWeight: '700', color: Colors.textSecondary },
  modalSubmit: {
    flex: 1, paddingVertical: 14, borderRadius: 12,
    backgroundColor: Colors.danger, alignItems: 'center',
  },
  modalSubmitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

export default ProductVerificationScreen;
