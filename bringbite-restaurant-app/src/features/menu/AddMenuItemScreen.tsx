import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Switch, ActivityIndicator, StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useMenu } from '@/hooks';
import { COLORS } from '@/constants/colors';

export default function AddMenuItemScreen() {
  const router = useRouter();
  const { addItem, adding } = useMenu();

  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    veg: true,
    available: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.price || isNaN(Number(form.price))) e.price = 'Valid price required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('price', form.price);
    fd.append('description', form.description.trim());
    fd.append('veg', String(form.veg));
    fd.append('available', String(form.available));

    const result = await addItem(fd);
    if (result) {
      Alert.alert('Success', 'Item added to menu!');
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Menu Item</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.field}>
          <Text style={styles.label}>Item Name *</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            value={form.name}
            onChangeText={v => update('name', v)}
            placeholder="e.g. Butter Chicken"
            placeholderTextColor="#9CA3AF"
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Price (₹) *</Text>
          <TextInput
            style={[styles.input, errors.price && styles.inputError]}
            value={form.price}
            onChangeText={v => update('price', v)}
            placeholder="e.g. 250"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
          />
          {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={form.description}
            onChangeText={v => update('description', v)}
            placeholder="Short description..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.label}>Vegetarian</Text>
            <Text style={styles.toggleSub}>Mark as pure veg item</Text>
          </View>
          <Switch
            value={form.veg}
            onValueChange={v => update('veg', v)}
            trackColor={{ true: '#16A34A', false: '#E5E7EB' }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.label}>Available</Text>
            <Text style={styles.toggleSub}>Show this item to customers</Text>
          </View>
          <Switch
            value={form.available}
            onValueChange={v => update('available', v)}
            trackColor={{ true: COLORS.primary, false: '#E5E7EB' }}
            thumbColor="#fff"
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitBtn, adding && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={adding}
        >
          {adding
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitBtnText}>Add to Menu</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingTop: 56, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  backIcon: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  content: { padding: 16, gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: '#374151' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827' },
  inputError: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
  textarea: { height: 80, textAlignVertical: 'top' },
  errorText: { fontSize: 12, color: '#EF4444' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  toggleSub: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  footer: { padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  submitBtn: { backgroundColor: COLORS.primary, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
