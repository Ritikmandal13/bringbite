import React from 'react';
import { View, Text, StyleSheet, Image, Switch, TouchableOpacity } from 'react-native';
import { Edit, Trash2, Star } from 'lucide-react-native';
import { THEME } from '@/constants/theme';
import { useRouter } from 'expo-router';

interface MenuItemCardProps {
  item: any;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
  isHubMode?: boolean;
}

export function MenuItemCard({ item, onToggle, onDelete, isHubMode = false }: MenuItemCardProps) {
  const router = useRouter();

  // Veg vs Non-Veg Indicator
  const isVeg = item.veg;
  const categoryName = item.categories?.name || item.category?.name || 'Main Course';

  // Status Colors
  const statusColors = {
    APPROVED: { bg: '#DEF7EC', text: '#03543F' },
    PENDING: { bg: '#FEF3C7', text: '#92400E' },
    REJECTED: { bg: '#FDE8E8', text: '#9B1C1C' },
  }[item.status as 'APPROVED' | 'PENDING' | 'REJECTED'] || { bg: '#F1F5F9', text: '#475569' };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {/* Left Side: Info */}
        <View style={styles.leftContent}>
          {/* Veg/Non-Veg & Category */}
          <View style={styles.badgeRow}>
            <View style={[styles.vegBox, { borderColor: isVeg ? '#10B981' : '#EF4444' }]}>
              <View style={[styles.vegDot, { backgroundColor: isVeg ? '#10B981' : '#EF4444' }]} />
            </View>
            <Text style={styles.categoryText}>{categoryName}</Text>
            {item.popular && (
              <View style={styles.popularBadge}>
                <Star size={10} color="#EAB308" fill="#EAB308" />
                <Text style={styles.popularText}>Trending</Text>
              </View>
            )}
          </View>

          {/* Title */}
          <Text style={styles.title} numberOfLines={2}>{item.name}</Text>
          
          {/* Price */}
          <Text style={styles.price}>₹{item.price}</Text>

          {/* Description */}
          {!!item.description && (
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          {/* Status for Hub Mode */}
          {isHubMode && (
            <View style={styles.statusRow}>
              <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                <Text style={[styles.statusText, { color: statusColors.text }]}>
                  {item.status}
                </Text>
              </View>
              {item.menu_customizations?.length > 0 && (
                <Text style={styles.customizationsText}>
                  • {item.menu_customizations.length} Customizations
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Right Side: Image & Availability Toggle */}
        <View style={styles.rightContent}>
          <View style={styles.imageContainer}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}
          </View>

          {/* Stock Availability Toggle */}
          <View style={styles.stockToggleContainer}>
            <Text style={styles.stockLabel}>In Stock</Text>
            <Switch
              value={item.available}
              onValueChange={() => onToggle(item.id)}
              trackColor={{ false: '#CBD5E1', true: '#10B981' }}
              thumbColor="#FFFFFF"
              style={styles.switchScale}
            />
          </View>
        </View>
      </View>

      {/* Footer / Actions - Available in Hub Mode */}
      {isHubMode && (
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => router.push(`/menu/${item.id}`)}
          >
            <Edit size={16} color="#475569" />
            <Text style={styles.actionBtnText}>Edit Item</Text>
          </TouchableOpacity>

          {onDelete && (
            <TouchableOpacity 
              style={[styles.actionBtn, styles.deleteBtn]}
              onPress={() => onDelete(item.id)}
            >
              <Trash2 size={16} color="#EF4444" />
              <Text style={[styles.actionBtnText, styles.deleteBtnText]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leftContent: {
    flex: 1,
    paddingRight: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  vegBox: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF08A',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  popularText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#713F12',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    fontWeight: '500',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  customizationsText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  rightContent: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 110,
  },
  imageContainer: {
    width: 110,
    height: 90,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
  },
  stockToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
    paddingHorizontal: 4,
  },
  stockLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  switchScale: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 16,
    paddingTop: 12,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  deleteBtn: {
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  deleteBtnText: {
    color: '#EF4444',
  },
});
