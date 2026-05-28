import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Switch, Alert, ActivityIndicator, Modal, Pressable,
  Platform, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Plus, X } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import api from '@/services/api';

interface Props {
  id: string;
}

export default function EditMenuItemScreen({ id }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState<any>({
    name: '', description: '', price: '', image: '',
    categoryId: '', veg: true, available: true, popular: false,
    isTiffin: false, mealType: 'LUNCH', planType: 'DAILY',
    customizations: [],
  });

  // Modal Visibility States
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [newCatModalVisible, setNewCatModalVisible] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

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
        popular: item.popular,
        isTiffin: item.isTiffin || false,
        mealType: item.mealType || 'LUNCH',
        planType: item.planType || 'DAILY',
        customizations: item.menu_customizations || item.customizations || [],
      });
      setCategories(catsRes.data.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load item');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setAddingCategory(true);
    try {
      const res = await api.post('/restaurant/menu/categories', { name: newCatName.trim() });
      if (res.data.success) {
        const newCat = res.data.data;
        setCategories(prev => [...prev, newCat]);
        set('categoryId', newCat.id);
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
    
    setLoading(true);
    try {
      await api.put(`/restaurant/menu/items/${id}`, { 
        ...form, 
        price: parseFloat(form.price),
        mealType: form.isTiffin ? form.mealType : null,
        planType: form.isTiffin ? form.planType : null,
        customizations: form.customizations.map((c: any) => ({
          id: c.id || undefined,
          name: c.name.trim(),
          price: parseFloat(c.price) || 0,
        })),
      });
      Alert.alert('Success', 'Item updated successfully!');
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update item');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <ActivityIndicator color={Colors.primary} style={{ flex: 1, marginTop: 40 }} />
  );

  const selectedCategoryName = categories.find(c => c.id === form.categoryId)?.name || 'Select Category';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Item</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Item Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Item Name *</Text>
          <TextInput style={styles.input} value={form.name} onChangeText={v => set('name', v)} placeholderTextColor={Colors.textMuted} />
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
          <Text style={styles.label}>Price (₹) *</Text>
          <TextInput style={styles.input} value={form.price} onChangeText={v => set('price', v)} keyboardType="numeric" placeholderTextColor={Colors.textMuted} />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput style={[styles.input, styles.textarea]} value={form.description} onChangeText={v => set('description', v)} multiline numberOfLines={3} placeholderTextColor={Colors.textMuted} />
        </View>

        {/* Image Link */}
        <View style={styles.field}>
          <Text style={styles.label}>Item Image URL</Text>
          <TextInput style={styles.input} value={form.image} onChangeText={v => set('image', v)} autoCapitalize="none" placeholderTextColor={Colors.textMuted} />
          {!!form.image.trim() && (
            <View style={styles.previewContainer}>
              <Image source={{ uri: form.image }} style={styles.imagePreview} resizeMode="cover" />
              <Text style={styles.previewLabel}>Image Preview</Text>
            </View>
          )}
        </View>

        {/* Toggles */}
        <View style={styles.togglesCard}>
          {[
            { key: 'veg', label: 'Pure Vegetarian', activeColor: '#10B981' },
            { key: 'available', label: 'In Stock', activeColor: Colors.primary },
            { key: 'popular', label: 'Popular / Trending', activeColor: '#3B82F6' },
          ].map(t => (
            <View key={t.key} style={styles.toggleRow}>
              <View>
                <Text style={styles.toggleLabel}>{t.label}</Text>
              </View>
              <Switch
                value={form[t.key]}
                onValueChange={v => set(t.key, v)}
                trackColor={{ false: '#E2E8F0', true: t.activeColor }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        {/* Tiffin Plan Toggle */}
        <View style={styles.toggleRowCard}>
          <View>
            <Text style={styles.toggleLabel}>Tiffin Subscription Plan</Text>
            <Text style={styles.toggleSub}>Mark as a recurring subscription meal</Text>
          </View>
          <Switch
            value={form.isTiffin}
            onValueChange={v => set('isTiffin', v)}
            trackColor={{ true: Colors.primary, false: '#E2E8F0' }}
            thumbColor="#fff"
          />
        </View>

        {/* Conditional Tiffin Options */}
        {form.isTiffin && (
          <View style={styles.tiffinContainer}>
            <Text style={styles.tiffinHeader}>Tiffin Configurations</Text>
            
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
                    onPress={() => set('mealType', type.value)}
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
                    onPress={() => set('planType', plan.value)}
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
        )}

        {/* Customizations / Add-ons */}
        <View style={styles.field}>
          <View style={styles.customHeader}>
            <Text style={styles.label}>Customizations / Add-ons</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                const newCustomizations = [...form.customizations, { name: '', price: '' }];
                set('customizations', newCustomizations);
              }}
            >
              <Text style={styles.addOptionText}>+ Add Option</Text>
            </TouchableOpacity>
          </View>
          
          {form.customizations.map((custom: any, idx: number) => (
            <View key={idx} style={styles.customRowContainer}>
              <View style={styles.customRow}>
                <TextInput
                  style={[styles.input, { flex: 2 }]}
                  value={custom.name}
                  onChangeText={text => {
                    const newCust = [...form.customizations];
                    newCust[idx].name = text;
                    set('customizations', newCust);
                  }}
                  placeholder="Option Name (e.g. Extra Cheese)"
                  placeholderTextColor="#94A3B8"
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={String(custom.price)}
                  onChangeText={text => {
                    const newCust = [...form.customizations];
                    newCust[idx].price = text;
                    set('customizations', newCust);
                  }}
                  placeholder="Price (₹)"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                />
                <TouchableOpacity
                  style={styles.deleteOptionBtn}
                  onPress={() => {
                    const newCust = form.customizations.filter((_: any, i: number) => i !== idx);
                    set('customizations', newCust);
                  }}
                >
                  <X size={18} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Status Badge */}
              {custom.status && (
                <View style={styles.statusContainer}>
                  <Text style={[
                    styles.statusBadge,
                    custom.status === 'APPROVED' && styles.statusApproved,
                    custom.status === 'REJECTED' && styles.statusRejected,
                    custom.status === 'PENDING' && styles.statusPending,
                  ]}>
                    {custom.status}
                  </Text>
                </View>
              )}
            </View>
          ))}
          {form.customizations.length === 0 && (
            <View style={styles.emptyCustomBox}>
              <Text style={styles.emptyCustomText}>No customizations added yet</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.saveBtnText}>Update Item</Text>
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
                    set('categoryId', cat.id);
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
                    <Text style={{ fontSize: 18, fontWeight: 'bold', color: Colors.primary }}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
              {categories.length === 0 && (
                <Text style={styles.emptyCategories}>No categories found</Text>
              )}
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
              placeholder="e.g. Soups, Italian, Special Meals"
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12, 
    paddingHorizontal: 16, 
    paddingTop: Platform.OS === 'ios' ? 16 : 44, 
    paddingBottom: 16, 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1.5, 
    borderBottomColor: '#F1F5F9' 
  },
  backIcon: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  content: { padding: 20, gap: 18, paddingBottom: 120 },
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
  categorySelectBox: {
    justifyContent: 'center',
    flex: 1,
  },
  categoryPickerRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  addCategoryBtn: {
    backgroundColor: Colors.primary,
    padding: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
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
  togglesCard: { 
    backgroundColor: '#ffffff', 
    borderRadius: 16, 
    padding: 16, 
    borderWidth: 1.5, 
    borderColor: '#F1F5F9',
    gap: 4 
  },
  toggleRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 10 
  },
  toggleLabel: { fontSize: 14, fontWeight: '700', color: '#334155' },
  footer: { 
    padding: 20, 
    backgroundColor: '#ffffff', 
    borderTopWidth: 1.5, 
    borderTopColor: '#F1F5F9',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  saveBtn: { 
    backgroundColor: Colors.primary, 
    borderRadius: 16, 
    paddingVertical: 16, 
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  saveBtnText: { color: Colors.white, fontWeight: '800', fontSize: 16 },

  // Modals Styling
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '60%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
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
  categoryItemActive: {
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  categoryItemText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  categoryItemTextActive: { color: Colors.primary, fontWeight: '700' },
  emptyCategories: { textAlign: 'center', color: '#94A3B8', marginVertical: 32, fontSize: 14, fontWeight: '500' },
  
  // Inline/Alert Modal
  alertContent: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    width: '85%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  alertTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  alertInput: { 
    backgroundColor: '#F8FAFC', 
    borderWidth: 1.5, 
    borderColor: '#E2E8F0', 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    fontSize: 15, 
    color: '#0F172A',
    fontWeight: '600',
    marginBottom: 20,
  },
  alertButtons: { flexDirection: 'row', gap: 10 },
  alertBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  alertBtnCancel: { backgroundColor: '#F1F5F9' },
  alertBtnCancelText: { color: '#475569', fontSize: 14, fontWeight: '700' },
  alertBtnAdd: { backgroundColor: Colors.primary },
  alertBtnAddText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  alertBtnDisabled: { opacity: 0.7 },
  toggleRowCard: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: '#ffffff', 
    padding: 16, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    borderColor: '#F1F5F9',
    marginTop: 16
  },
  toggleSub: { fontSize: 12, color: '#94A3B8', marginTop: 2, fontWeight: '500' },
  tiffinContainer: {
    backgroundColor: '#FFFBF8',
    borderWidth: 1.5,
    borderColor: Colors.primaryLight,
    borderRadius: 20,
    padding: 16,
    gap: 16,
    marginTop: 16,
  },
  tiffinHeader: { fontSize: 14, fontWeight: '800', color: Colors.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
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
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  customHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  addOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
  },
  customRowContainer: {
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  customRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  deleteOptionBtn: {
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'flex-start',
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  statusApproved: {
    backgroundColor: '#DEF7EC',
    color: '#03543F',
  },
  statusRejected: {
    backgroundColor: '#FDE8E8',
    color: '#9B1C1C',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },
  emptyCustomBox: {
    paddingVertical: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#E2E8F0',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  emptyCustomText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
});
