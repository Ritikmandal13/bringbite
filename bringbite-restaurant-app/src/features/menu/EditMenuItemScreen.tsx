import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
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
  });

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
          description: item.description,
          price: String(item.price),
          image: item.image,
          categoryId: item.categoryId || item.category?.id,
          veg: item.veg,
          available: item.available,
          popular: item.popular,
        });
        setCategories(catsRes.data.data || []);
      } catch {
        Alert.alert('Error', 'Failed to load item');
      } finally {
        setFetching(false);
      }
    };
    loadData();
  }, [id]);

  const set = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!form.name || !form.price) return Alert.alert('Error', 'Name and price are required');
    setLoading(true);
    try {
      await api.put(`/restaurant/menu/items/${id}`, { ...form, price: parseFloat(form.price) });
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

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <ChevronLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Item</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <Text style={styles.label}>ITEM NAME *</Text>
          <TextInput style={styles.input} value={form.name} onChangeText={v => set('name', v)} placeholderTextColor={Colors.textMuted} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, form.categoryId === cat.id && styles.catChipActive]}
                onPress={() => set('categoryId', cat.id)}
              >
                <Text style={[styles.catText, form.categoryId === cat.id && styles.catTextActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>PRICE (₹) *</Text>
          <TextInput style={styles.input} value={form.price} onChangeText={v => set('price', v)} keyboardType="numeric" placeholderTextColor={Colors.textMuted} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>DESCRIPTION</Text>
          <TextInput style={[styles.input, styles.textarea]} value={form.description} onChangeText={v => set('description', v)} multiline numberOfLines={3} placeholderTextColor={Colors.textMuted} />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>IMAGE URL</Text>
          <TextInput style={styles.input} value={form.image} onChangeText={v => set('image', v)} autoCapitalize="none" placeholderTextColor={Colors.textMuted} />
        </View>

        <View style={styles.togglesCard}>
          {[
            { key: 'veg', label: 'Pure Vegetarian' },
            { key: 'available', label: 'Available' },
            { key: 'popular', label: 'Popular' },
          ].map(t => (
            <View key={t.key} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{t.label}</Text>
              <Switch
                value={form[t.key]}
                onValueChange={v => set(t.key, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={form[t.key] ? Colors.primary : Colors.textMuted}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading
            ? <ActivityIndicator color={Colors.white} />
            : <Text style={styles.saveBtnText}>UPDATE ITEM</Text>
          }
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingTop: 56, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  backIcon: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#111827' },
  content: { padding: 20, gap: 16, paddingBottom: 100 },
  field: { gap: 6 },
  label: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  input: { backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 14, fontWeight: '500', color: Colors.text },
  textarea: { height: 80, textAlignVertical: 'top' },
  catRow: { gap: 8, paddingVertical: 4 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border },
  catChipActive: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  catText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  catTextActive: { color: Colors.white },
  togglesCard: { backgroundColor: Colors.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border, gap: 4 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  toggleLabel: { fontSize: 14, fontWeight: '600', color: Colors.dark },
  footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  saveBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1.5 },
});
