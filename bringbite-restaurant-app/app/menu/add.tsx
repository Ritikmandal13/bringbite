import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import api from '../../services/api';

export default function AddMenuItemScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: '', description: '', price: '', image: '',
    categoryId: '', veg: true, available: true, popular: false,
  });

  useEffect(() => {
    api.get('/restaurant/menu/categories')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const set = (key: string, val: any) => setForm((p) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!form.name || !form.price || !form.categoryId) {
      return Alert.alert('Error', 'Name, price and category are required');
    }
    setLoading(true);
    try {
      await api.post('/restaurant/menu/items', { ...form, price: parseFloat(form.price) });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Name */}
        <View style={styles.field}>
          <Text style={styles.label}>ITEM NAME *</Text>
          <TextInput style={styles.input} value={form.name} onChangeText={(v) => set('name', v)} placeholder="e.g. Classic Cheese Burger" placeholderTextColor={Colors.textMuted} />
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={styles.label}>CATEGORY *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catChip, form.categoryId === cat.id && styles.catChipActive]}
                onPress={() => set('categoryId', cat.id)}
              >
                <Text style={[styles.catText, form.categoryId === cat.id && styles.catTextActive]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Price */}
        <View style={styles.field}>
          <Text style={styles.label}>PRICE (₹) *</Text>
          <TextInput style={styles.input} value={form.price} onChangeText={(v) => set('price', v)} placeholder="180" placeholderTextColor={Colors.textMuted} keyboardType="numeric" />
        </View>

        {/* Description */}
        <View style={styles.field}>
          <Text style={styles.label}>DESCRIPTION</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={form.description}
            onChangeText={(v) => set('description', v)}
            placeholder="Describe the item..."
            placeholderTextColor={Colors.textMuted}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Image URL */}
        <View style={styles.field}>
          <Text style={styles.label}>IMAGE URL</Text>
          <TextInput style={styles.input} value={form.image} onChangeText={(v) => set('image', v)} placeholder="https://..." placeholderTextColor={Colors.textMuted} autoCapitalize="none" />
        </View>

        {/* Toggles */}
        <View style={styles.togglesCard}>
          {[
            { key: 'veg', label: 'Pure Vegetarian', desc: 'Mark as veg item' },
            { key: 'available', label: 'Available', desc: 'Show on menu' },
            { key: 'popular', label: 'Popular', desc: 'Mark as bestseller' },
          ].map((t) => (
            <View key={t.key} style={styles.toggleRow}>
              <View>
                <Text style={styles.toggleLabel}>{t.label}</Text>
                <Text style={styles.toggleDesc}>{t.desc}</Text>
              </View>
              <Switch
                value={(form as any)[t.key]}
                onValueChange={(v) => set(t.key, v)}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={(form as any)[t.key] ? Colors.primary : Colors.textMuted}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.saveBtnText}>SAVE ITEM</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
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
  toggleDesc: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  saveBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1.5 },
});
