import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  ArrowLeft, ChevronRight, Star, MapPin, Clock, Phone, Plus
} from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function OutletInfoScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Outlet info</Text>
        <Text style={styles.headerRightText}>Restaurant id: a30ef</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Cover Image Section */}
        <View style={styles.coverImageContainer}>
          <View style={styles.coverImagePlaceholder}>
            {/* Mock cover image pattern */}
            <Text style={styles.coverPlaceholderText}>Cover Image</Text>
          </View>
          <TouchableOpacity style={styles.addCoverButton}>
            <Plus size={16} color={THEME.colors.white} />
            <Text style={styles.addCoverText}>Add image</Text>
          </TouchableOpacity>
          
          {/* Profile Image Overlay */}
          <View style={styles.profileOverlayContainer}>
            <View style={styles.profileImagePlaceholder}>
              <Text style={styles.profilePlaceholderText}>Logo</Text>
            </View>
            <TouchableOpacity>
              <Text style={styles.editPhotoText}>Edit photo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Space for profile overlay to push content down */}
        <View style={styles.spacer} />

        {/* Ratings Section */}
        <View style={styles.ratingsSection}>
          <TouchableOpacity style={styles.ratingRow} activeOpacity={0.7}>
            <View style={[styles.ratingBadge, styles.ratingBadgeGreen]}>
              <Text style={styles.ratingBadgeText}>0.0</Text>
              <Star size={12} color={THEME.colors.white} fill={THEME.colors.white} style={styles.ratingIcon} />
            </View>
            <Text style={styles.ratingLabel}>0 DELIVERY REVIEWS</Text>
            <ChevronRight size={18} color={THEME.colors.text.muted} />
          </TouchableOpacity>

          <View style={styles.ratingRow}>
            <View style={[styles.ratingBadge, styles.ratingBadgeGrey]}>
              <Text style={styles.ratingBadgeTextGrey}>-</Text>
              <Star size={12} color={THEME.colors.text.light} style={styles.ratingIcon} />
            </View>
            <Text style={styles.ratingLabel}>NOT ENOUGH DINING REVIEWS</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Restaurant Information</Text>

        {/* Info Cards */}
        <View style={styles.cardsContainer}>
          {/* Name Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>Restaurant's name</Text>
              <TouchableOpacity>
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.cardValue}>Rishi's Kitchen</Text>
          </View>

          {/* Cuisine Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>Cuisine tags</Text>
              <TouchableOpacity>
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.cardValue}>North Indian, South Indian, Chinese</Text>
          </View>

          {/* Address Card */}
          <View style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardLabel}>Address</Text>
              <TouchableOpacity>
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.valueRow}>
              <MapPin size={18} color={THEME.colors.primary} style={styles.valueIcon} />
              <Text style={styles.cardValue}>Bank of India colony, Wardha</Text>
            </View>
          </View>

          {/* Action Cards */}
          <TouchableOpacity style={styles.actionCard} activeOpacity={0.7}>
            <View style={styles.actionCardLeft}>
              <Clock size={20} color={THEME.colors.primary} style={styles.actionIcon} />
              <Text style={styles.actionCardText}>Outlet Timings</Text>
            </View>
            <ChevronRight size={20} color={THEME.colors.text.muted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} activeOpacity={0.7}>
            <View style={styles.actionCardLeft}>
              <Phone size={20} color={THEME.colors.primary} style={styles.actionIcon} />
              <Text style={styles.actionCardText}>Contact Details</Text>
            </View>
            <ChevronRight size={20} color={THEME.colors.text.muted} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.white,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  headerRightText: {
    fontSize: 13,
    color: THEME.colors.text.light,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  coverImageContainer: {
    height: 180,
    position: 'relative',
  },
  coverImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderText: {
    color: THEME.colors.text.muted,
    fontWeight: '500',
  },
  addCoverButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: THEME.borderRadius.full,
  },
  addCoverText: {
    color: THEME.colors.white,
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6,
  },
  profileOverlayContainer: {
    position: 'absolute',
    bottom: -40,
    left: THEME.spacing.md,
    alignItems: 'flex-start',
  },
  profileImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: THEME.borderRadius.md,
    backgroundColor: THEME.colors.secondary,
    borderWidth: 3,
    borderColor: THEME.colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePlaceholderText: {
    color: THEME.colors.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  editPhotoText: {
    color: THEME.colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  spacer: {
    height: 60,
  },
  ratingsSection: {
    paddingHorizontal: THEME.spacing.md,
    marginBottom: THEME.spacing.lg,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  ratingBadgeGreen: {
    backgroundColor: THEME.colors.status.success,
  },
  ratingBadgeGrey: {
    backgroundColor: '#E2E8F0',
  },
  ratingBadgeText: {
    color: THEME.colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  ratingBadgeTextGrey: {
    color: THEME.colors.text.light,
    fontSize: 12,
    fontWeight: '700',
  },
  ratingIcon: {
    marginLeft: 2,
  },
  ratingLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: THEME.colors.text.main,
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.colors.secondary,
    textAlign: 'center',
    marginBottom: THEME.spacing.md,
    marginTop: THEME.spacing.sm,
  },
  cardsContainer: {
    paddingHorizontal: THEME.spacing.md,
  },
  infoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: THEME.borderRadius.md,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardLabel: {
    fontSize: 13,
    color: THEME.colors.text.light,
  },
  editButtonText: {
    color: THEME.colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  cardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.colors.secondary,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 2,
  },
  valueIcon: {
    marginRight: 6,
    marginTop: 1,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: THEME.borderRadius.md,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    marginRight: 12,
  },
  actionCardText: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.colors.secondary,
  },
});
