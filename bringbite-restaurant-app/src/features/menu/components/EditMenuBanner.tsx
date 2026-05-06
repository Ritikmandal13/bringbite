import React from 'react';
import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import { THEME } from '@/constants/theme';

interface EditMenuBannerProps {
  onEditPress: () => void;
}

export function EditMenuBanner({ onEditPress }: EditMenuBannerProps) {
  return (
    <TouchableOpacity style={styles.editBanner} activeOpacity={0.8} onPress={onEditPress}>
      <Text style={styles.bannerText}>Want to edit your menu?</Text>
      <TouchableOpacity style={styles.editBtn} onPress={onEditPress}>
        <Text style={styles.editBtnText}>Edit now</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  editBanner: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,138,0,0.1)',
    marginHorizontal: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  bannerText: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.primary,
  },
  editBtn: {
    backgroundColor: 'rgba(255,138,0,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.colors.primary,
  },
});
