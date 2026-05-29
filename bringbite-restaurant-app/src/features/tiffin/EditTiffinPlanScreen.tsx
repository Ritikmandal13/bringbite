import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Switch, ActivityIndicator, StyleSheet, Alert, Modal, Pressable,
  Platform, Image
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Plus } from 'lucide-react-native';
import { useMenu } from '@/hooks';
import { COLORS } from '@/constants/colors';
import api from '@/services/api';

export default function EditTiffinPlanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  const [form, setForm] = useState<any>({
    name: '',
    price: '',
    description: '',
    categoryId: '',
    image: '',
    veg: true,
    available: true,
    mealType: 'LUNCH',
    planType: 'DAILY',
  });
  
  // Category Picker Modal
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  
  // Add Category Modal
  const [newCatModalVisible, setNewCatModalVisible] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [itemRes, catsRes] = await Promise.all([
          api.get(`/restaurant/menu/items/${id}`),
          api.get('/restaurant/menu/categories'),
        ]);
        const item = itemRes.data.data;
        setForm({
          name: item.name,
          description: item.description || '',
          price: String(item.price),
          image: item.image || '',
          categoryId: item.categoryId || item.category?.id || '',
          veg: item.veg,
          available: item.available,
          mealType: item.mealType || 'LUNCH',
          planType: item.planType || 'DAILY',
        });
        setCategories(catsRes.data.data || []);
      } catch {
        Alert.alert('Error', 'Failed to load plan');
      } finally {
        setFetching(false);
      }
    };
    if (id) loadData();
  }, [id]);

  const update = (field: string, value: any) => {
    setForm((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setAddingCategory(true);
    try {
      const res = await api.post('/restaurant/menu/categories', { name: newCatName.trim() });
      if (res.data.success) {
        const newCat = res.data.data;
        setCategories(prev => [...prev, newCat]);
        update('categoryId', newCat.id);
        setNewCatName('');
        setNewCatModalVisible(false);
        Alert.alert('Success', 'Category created successfully!');
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create category');
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.price) return Alert.alert('Error', 'Name and price are required');
    if (!form.categoryId) return Alert.alert('Error', 'Category is required');
    
    setSaving(true);
    try {
      await api.put(`/restaurant/menu/items/${id}`, { 
        ...form, 
        price: parseFloat(form.price),
        isTiffin: true,
      });
      Alert.alert('Success', 'Tiffin Plan updated successfully!');
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update item');
    } finally {
      setSaving(false);
    }
  };

  if (fetching) return (
    <ActivityIndicator color={COLORS.primary} style={{ flex: 1, marginTop: 40 }} />
  );

  const selectedCategoryName = categories.find((c: any) => c.id === form.categoryId)?.name || 'Select Category';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Tiffin Subscription</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Item Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Plan / Package Name *</Text>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={v => update('name', v)}
            placeholder="e.g. Premium Veg Meal Plan"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* Category Selection */}
        <View style={styles.field}>
          <Text style={styles.label}>Category *</Text>
          <View style={styles.categoryPickerRow}>
            <TouchableOpacity 
              style={[styles.input, styles.categorySelectBox]}
              activeOpacity={0.7}
              onPress={() => setCategoryModalVisible(true)}
            >
              <Text style={{ 
                color: form.categoryId ? '#0F172A' : '#94A3B8',
                fontSize: 15,
                fontWeight: form.categoryId ? '600' : '500'
              }}>
                {selectedCategoryName}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.addCategoryBtn}
              activeOpacity={0.8}
              onPress={() => setNewCatModalVisible(true)}
            >
              <Plus size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Price */}
        <View style={styles.field}>
          <Text style={styles.label}>Subscription Price (₹) *</Text>
          <TextInput
            style={styles.input}
            value={form.price}
            onChangeText={v => update('price', v)}
            placeholder="e.g. 3500"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
          />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>Description & Menu Details</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={form.description}
            onChangeText={v => update('description', v)}
            placeholder="Describe meals detail (e.g. 4 Roti, 2 Sabzi, Rice, Daal, Salad)..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Image Link */}
        <View style={styles.field}>
          <Text style={styles.label}>Tiffin Image URL</Text>
          <TextInput
            style={styles.input}
            value={form.image}
            onChangeText={v => update('image', v)}
            placeholder="Paste food image URL here..."
            placeholderTextColor="#94A3B8"
          />
          {!!form.image.trim() && (
            <View style={styles.previewContainer}>
              <Image source={{ uri: form.image }} style={styles.imagePreview} resizeMode="cover" />
              <Text style={styles.previewLabel}>Image Preview</Text>
            </View>
          )}
        </View>

        {/* Tiffin Configurations */}
        <View style={styles.tiffinContainer}>
          <Text style={styles.tiffinHeader}>Tiffin Sub Details</Text>
          
          {/* Meal Type Selection */}
          <View style={styles.tiffinField}>
            <Text style={styles.tiffinLabel}>Meal Type</Text>
            <View style={styles.chipRow}>
              {[
                { value: 'LUNCH', label: 'Lunch Only' },
                { value: 'DINNER', label: 'Dinner Only' },
                { value: 'BOTH', label: 'Both Meals' }
              ].map(type => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.chip,
                    form.mealType === type.value && styles.chipActive
                  ]}
                  activeOpacity={0.8}
                  onPress={() => update('mealType', type.value)}
                >
                  <Text style={[
                    styles.chipText,
                    form.mealType === type.value && styles.chipTextActive
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Plan Duration Selection */}
          <View style={styles.tiffinField}>
            <Text style={styles.tiffinLabel}>Plan Duration</Text>
            <View style={styles.chipRow}>
              {[
                { value: 'DAILY', label: 'Daily' },
                { value: 'WEEKLY', label: 'Weekly' },
                { value: 'MONTHLY', label: 'Monthly' }
              ].map(plan => (
                <TouchableOpacity
                  key={plan.value}
                  style={[
                    styles.chip,
                    form.planType === plan.value && styles.chipActive
                  ]}
                  activeOpacity={0.8}
                  onPress={() => update('planType', plan.value)}
                >
                  <Text style={[
                    styles.chipText,
                    form.planType === plan.value && styles.chipTextActive
                  ]}>
                    {plan.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Veg Toggle */}
        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.toggleLabel}>Pure Vegetarian</Text>
            <Text style={styles.toggleSub}>Mark this tiffin as pure veg</Text>
          </View>
          <Switch
            value={form.veg}
            onValueChange={v => update('veg', v)}
            trackColor={{ true: '#10B981', false: '#E2E8F0' }}
            thumbColor="#fff"
          />
        </View>

        {/* Available Toggle */}
        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.toggleLabel}>Available / Active</Text>
            <Text style={styles.toggleSub}>Allow customers to order this plan</Text>
          </View>
          <Switch
            value={form.available}
            onValueChange={v => update('available', v)}
            trackColor={{ true: COLORS.primary, false: '#E2E8F0' }}
            thumbColor="#fff"
          />
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, saving && styles.submitBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Update Tiffin Plan</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* --- CATEGORY LIST MODAL --- */}
      <Modal
        visible={categoryModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCategoryModalVisible(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setCategoryModalVisible(false)}>
                <Text style={styles.closeModalText}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.categoryList}>
              {categories.map((cat: any) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryItem, 
                    form.categoryId === cat.id && styles.categoryItemActive
                  ]}
                  onPress={() => {
                    update('categoryId', cat.id);
                    setCategoryModalVisible(false);
                  }}
                >
                  <Text style={[
                    styles.categoryItemText,
                    form.categoryId === cat.id && styles.categoryItemTextActive
                  ]}>
                    {cat.name}
                  </Text>
                  {form.categoryId === cat.id && (
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: COLORS.primary }}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* --- CREATE NEW CATEGORY MODAL --- */}
      <Modal
        visible={newCatModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setNewCatModalVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setNewCatModalVisible(false)} />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>New Category</Text>
            <TextInput
              style={styles.alertInput}
              value={newCatName}
              onChangeText={setNewCatName}
              placeholder="e.g. Tiffin Meals"
              placeholderTextColor="#94A3B8"
              autoFocus
            />
            <View style={styles.alertButtons}>
              <TouchableOpacity 
                style={[styles.alertBtn, styles.alertBtnCancel]}
                onPress={() => {
                  setNewCatName('');
                  setNewCatModalVisible(false);
                }}
              >
                <Text style={styles.alertBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.alertBtn, styles.alertBtnAdd, addingCategory && styles.alertBtnDisabled]}
                onPress={handleCreateCategory}
                disabled={addingCategory || !newCatName.trim()}
              >
                {addingCategory ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.alertBtnAddText}>Add</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12, 
    paddingHorizontal: 16, 
    paddingTop: Platform.OS === 'ios' ? 60 : 44, 
    paddingBottom: 16, 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1.5, 
    borderBottomColor: '#F1F5F9' 
  },
  backIcon: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 20, gap: 18 },
  field: { gap: 8 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155' },
  input: { 
    backgroundColor: '#ffffff', 
    borderWidth: 1.5, 
    borderColor: '#E2E8F0', 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    paddingVertical: 14, 
    fontSize: 15, 
    color: '#0F172A',
    fontWeight: '600'
  },
  categorySelectBox: { justifyContent: 'center', flex: 1 },
  categoryPickerRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  addCategoryBtn: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  textarea: { height: 90, textAlignVertical: 'top' },
  previewContainer: { 
    marginTop: 10, 
    alignItems: 'center', 
    backgroundColor: '#FFFFFF', 
    padding: 12, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    borderColor: '#F1F5F9' 
  },
  imagePreview: { width: '100%', height: 160, borderRadius: 12 },
  previewLabel: { fontSize: 11, fontWeight: '600', color: '#64748B', marginTop: 8 },
  toggleRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: '#ffffff', 
    padding: 16, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    borderColor: '#F1F5F9' 
  },
  toggleLabel: { fontSize: 14, fontWeight: '700', color: '#334155' },
  toggleSub: { fontSize: 12, color: '#94A3B8', marginTop: 2, fontWeight: '500' },
  footer: { 
    padding: 20, 
    backgroundColor: '#ffffff', 
    borderTopWidth: 1.5, 
    borderTopColor: '#F1F5F9',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  submitBtn: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 16, 
    borderRadius: 16, 
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  
  // Tiffin configs style
  tiffinContainer: {
    backgroundColor: '#FFFBF8',
    borderWidth: 1.5,
    borderColor: COLORS.primaryLight,
    borderRadius: 20,
    padding: 16,
    gap: 16,
    marginTop: 4,
  },
  tiffinHeader: { fontSize: 14, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  tiffinField: { gap: 8 },
  tiffinLabel: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  // Modals Styling
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#ffffff', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '60%', padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', flex: 1 },
  closeModalText: { fontSize: 14, fontWeight: '700', color: '#64748B' },
  categoryList: { gap: 10 },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  categoryItemActive: { backgroundColor: '#FFF8F0', borderWidth: 1, borderColor: COLORS.primaryLight },
  categoryItemText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  categoryItemTextActive: { color: COLORS.primary, fontWeight: '700' },
  
  // Inline/Alert Modal
  alertContent: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, width: '85%', alignSelf: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 8 },
  alertTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  alertInput: { backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#0F172A', fontWeight: '600', marginBottom: 20 },
  alertButtons: { flexDirection: 'row', gap: 10 },
  alertBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  alertBtnCancel: { backgroundColor: '#F1F5F9' },
  alertBtnCancelText: { color: '#475569', fontSize: 14, fontWeight: '700' },
  alertBtnAdd: { backgroundColor: COLORS.primary },
  alertBtnAddText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  alertBtnDisabled: { opacity: 0.7 },
});
