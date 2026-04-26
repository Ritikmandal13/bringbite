import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image,
  RefreshControl, ActivityIndicator, StyleSheet, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight } from 'lucide-react-native';
import { useMenu } from '@/hooks';
import { COLORS } from '@/constants/colors';

export default function MenuScreen() {
  const router = useRouter();
  const { items, loading, error, refetch, deleteItem, toggleItem, deleting, toggling } = useMenu();

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Item', `Remove "${name}" from menu?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteItem(id) },
    ]);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
      )}
      <View style={styles.info}>
        <View style={styles.row}>
          <View style={[styles.vegDot, { borderColor: item.veg ? '#16A34A' : '#DC2626' }]}>
            <View style={[styles.vegDotInner, { backgroundColor: item.veg ? '#16A34A' : '#DC2626' }]} />
          </View>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        </View>
        <Text style={styles.price}>₹{item.price}</Text>
        {item.description && (
          <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        )}
        <Text style={styles.category}>{item.categories?.name ?? 'Uncategorized'}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={() => toggleItem(item.id)} disabled={toggling} style={styles.iconBtn}>
          {item.available
            ? <ToggleRight size={22} color="#10B981" />
            : <ToggleLeft size={22} color="#9CA3AF" />
          }
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push(`/menu/${item.id}`)} style={styles.iconBtn}>
          <Edit size={18} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} disabled={deleting} style={styles.iconBtn}>
          <Trash2 size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Menu</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/menu/add')}>
          <Plus size={18} color="#fff" />
          <Text style={styles.addBtnText}>Add Item</Text>
        </TouchableOpacity>
      </View>

      {loading && items.length === 0 ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={refetch} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No menu items yet</Text>
              <Text style={styles.emptySubText}>Tap "Add Item" to get started</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, flexDirection: 'row', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  image: { width: 90, height: 90 },
  info: { flex: 1, padding: 12, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  vegDot: { width: 14, height: 14, borderRadius: 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  vegDotInner: { width: 7, height: 7, borderRadius: 3.5 },
  name: { fontSize: 14, fontWeight: '700', color: '#111827', flex: 1 },
  price: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  desc: { fontSize: 12, color: '#9CA3AF', lineHeight: 16 },
  category: { fontSize: 11, color: '#6B7280', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  actions: { justifyContent: 'space-around', paddingHorizontal: 8, paddingVertical: 8 },
  iconBtn: { padding: 6 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  errorText: { color: '#EF4444', fontSize: 14, marginBottom: 12 },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '700' },
  emptyText: { color: '#374151', fontSize: 16, fontWeight: '700' },
  emptySubText: { color: '#9CA3AF', fontSize: 13, marginTop: 4 },
});
