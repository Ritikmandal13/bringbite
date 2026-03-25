import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Image, Switch, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, Search, Layers } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import api from '../../services/api';

export default function MenuScreen() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  const fetchData = async () => {
    try {
      const [itemsRes, catsRes] = await Promise.all([
        api.get('/restaurant/menu/items'),
        api.get('/restaurant/menu/categories'),
      ]);
      setItems(itemsRes.data.data || []);
      setCategories(catsRes.data.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleAvailability = async (id: string, current: boolean) => {
    try {
      await api.patch(`/restaurant/menu/items/${id}/toggle`);
      setItems((prev) => prev.map((i) => i.id === id ? { ...i, available: !current } : i));
    } catch (e) { Alert.alert('Error', 'Failed to update'); }
  };

  const deleteItem = (id: string) => {
    Alert.alert('Delete Item', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await api.delete(`/restaurant/menu/items/${id}`);
            setItems((prev) => prev.filter((i) => i.id !== id));
          } catch (e) { Alert.alert('Error', 'Failed to delete'); }
        },
      },
    ]);
  };

  const filtered = items.filter((item) => {
    const matchCat = selectedCat === 'all' || item.category?.name === selectedCat;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const stats = [
    { label: 'Total', value: items.length, color: Colors.text },
    { label: 'Available', value: items.filter((i) => i.available).length, color: Colors.success },
    { label: 'Out of Stock', value: items.filter((i) => !i.available).length, color: Colors.error },
    { label: 'Categories', value: categories.length, color: Colors.primary },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Menu</Text>
        <View style={styles.headerBtns}>
          <TouchableOpacity style={styles.iconBtn}>
            <Layers size={18} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/menu/add')}>
            <Plus size={18} color={Colors.white} />
            <Text style={styles.addBtnText}>Add Item</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Row */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll} contentContainerStyle={styles.statsRow}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statChip}>
            <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLbl}>{s.label}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Search */}
      <View style={styles.searchRow}>
        <Search size={16} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu items..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catsScroll} contentContainerStyle={styles.cats}>
        {[{ id: 'all', name: 'All' }, ...categories].map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.catChip, selectedCat === cat.name && styles.catChipActive]}
            onPress={() => setSelectedCat(cat.name)}
          >
            <Text style={[styles.catText, selectedCat === cat.name && styles.catTextActive]}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={Colors.primary} />}
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No items found</Text>
            </View>
          ) : (
            filtered.map((item) => (
              <View key={item.id} style={[styles.itemCard, !item.available && styles.itemCardDisabled]}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.itemImage} />
                ) : (
                  <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
                    <Text style={styles.itemImagePlaceholderText}>{item.name[0]}</Text>
                  </View>
                )}
                <View style={styles.itemInfo}>
                  <View style={styles.itemTop}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <View style={[styles.vegDot, { backgroundColor: item.veg ? Colors.success : Colors.error }]} />
                  </View>
                  <Text style={styles.itemCat}>{item.category?.name}</Text>
                  <Text style={styles.itemPrice}>₹{item.price}</Text>
                </View>
                <View style={styles.itemActions}>
                  <Switch
                    value={item.available}
                    onValueChange={() => toggleAvailability(item.id, item.available)}
                    trackColor={{ false: Colors.border, true: Colors.success + '60' }}
                    thumbColor={item.available ? Colors.success : Colors.textMuted}
                    style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
                  />
                  <TouchableOpacity onPress={() => router.push(`/menu/${item.id}`)} style={styles.editBtn}>
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteItem(item.id)} style={styles.deleteBtn}>
                    <Text style={styles.deleteBtnText}>Del</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.dark },
  headerBtns: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { color: Colors.white, fontWeight: '700', fontSize: 12 },
  statsScroll: { maxHeight: 60 },
  statsRow: { paddingHorizontal: 20, gap: 10, alignItems: 'center' },
  statChip: { backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800' },
  statLbl: { fontSize: 10, color: Colors.textMuted, fontWeight: '600' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 20, marginVertical: 10, backgroundColor: Colors.white, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border },
  searchInput: { flex: 1, fontSize: 13, color: Colors.text },
  catsScroll: { maxHeight: 44 },
  cats: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
  catChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border },
  catChipActive: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  catText: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary },
  catTextActive: { color: Colors.white },
  list: { padding: 20, gap: 12, paddingBottom: 32 },
  itemCard: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: Colors.border, gap: 12, alignItems: 'center' },
  itemCardDisabled: { opacity: 0.5 },
  itemImage: { width: 64, height: 64, borderRadius: 12 },
  itemImagePlaceholder: { backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  itemImagePlaceholderText: { fontSize: 22, fontWeight: '800', color: Colors.textMuted },
  itemInfo: { flex: 1, gap: 3 },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  itemName: { flex: 1, fontSize: 14, fontWeight: '700', color: Colors.dark },
  vegDot: { width: 10, height: 10, borderRadius: 5 },
  itemCat: { fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  itemPrice: { fontSize: 15, fontWeight: '800', color: Colors.primary },
  itemActions: { alignItems: 'center', gap: 6 },
  editBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: Colors.blueLight },
  editBtnText: { fontSize: 10, fontWeight: '700', color: Colors.blue },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: Colors.errorLight },
  deleteBtnText: { fontSize: 10, fontWeight: '700', color: Colors.error },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: Colors.textMuted },
});
