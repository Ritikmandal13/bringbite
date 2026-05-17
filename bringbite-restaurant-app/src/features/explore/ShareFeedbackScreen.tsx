import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Platform, StatusBar, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function ShareFeedbackScreen() {
  const router = useRouter();
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const handleContinue = () => {
    if (selectedRating !== null) {
      // Frontend-only working logic: just navigate back for now or show a success message
      alert(`Thank you for your rating of ${selectedRating}!`);
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Share your feedback</Text>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <X size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>Tell us about your</Text>
        <Text style={styles.mainTitle}>Overall experience with Bringbite</Text>

        {/* Rating Selector */}
        <View style={styles.ratingContainer}>
          <View style={styles.ratingRow}>
            {Array.from({ length: 11 }).map((_, index) => {
              const isSelected = selectedRating === index;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.ratingBox,
                    isSelected && styles.ratingBoxSelected,
                    index === 0 && styles.ratingBoxFirst,
                    index === 10 && styles.ratingBoxLast,
                  ]}
                  onPress={() => setSelectedRating(index)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.ratingText,
                    isSelected && styles.ratingTextSelected
                  ]}>
                    {index}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.ratingLabels}>
            <Text style={styles.badLabel}>Very Bad</Text>
            <Text style={styles.goodLabel}>Very Good</Text>
          </View>
        </View>

        {/* Decorative Illustration */}
        <View style={styles.illustrationCard}>
          <View style={[styles.bar, styles.barBlue, { height: 60 }]} />
          <View style={[styles.bar, styles.barPink, { height: 100 }]} />
          <View style={[styles.bar, styles.barPurple, { height: 75 }]} />
          <View style={[styles.bar, styles.barGreen, { height: 90 }]} />
          <View style={[styles.bar, styles.barYellow, { height: 65 }]} />
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity 
          style={[styles.submitButton, selectedRating === null && styles.submitButtonDisabled]} 
          disabled={selectedRating === null}
          activeOpacity={0.8}
          onPress={handleContinue}
        >
          <Text style={[styles.submitButtonText, selectedRating === null && styles.submitButtonTextDisabled]}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.colors.secondary,
  },
  iconButton: {
    padding: 8,
    marginRight: -8,
  },
  scrollContent: {
    paddingHorizontal: THEME.spacing.md,
    paddingTop: THEME.spacing.lg,
  },
  subtitle: {
    fontSize: 16,
    color: THEME.colors.text.main,
    marginBottom: 8,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: THEME.spacing.xl,
  },
  ratingContainer: {
    marginBottom: 40,
  },
  ratingRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.sm,
    overflow: 'hidden',
  },
  ratingBox: {
    flex: 1,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  ratingBoxFirst: {
    borderTopLeftRadius: THEME.borderRadius.sm,
    borderBottomLeftRadius: THEME.borderRadius.sm,
  },
  ratingBoxLast: {
    borderRightWidth: 0,
    borderTopRightRadius: THEME.borderRadius.sm,
    borderBottomRightRadius: THEME.borderRadius.sm,
  },
  ratingBoxSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.colors.secondary,
  },
  ratingTextSelected: {
    color: '#FFFFFF',
  },
  ratingLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  badLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.colors.status.error,
  },
  goodLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.colors.status.success,
  },
  illustrationCard: {
    height: 180,
    backgroundColor: '#FAFAFA',
    borderRadius: THEME.borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
    paddingHorizontal: 20,
    paddingBottom: 30,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bar: {
    width: '14%',
    borderRadius: 20,
  },
  barBlue: { backgroundColor: '#93C5FD' },
  barPink: { backgroundColor: '#F9A8D4' },
  barPurple: { backgroundColor: '#C4B5FD' },
  barGreen: { backgroundColor: '#86EFAC' },
  barYellow: { backgroundColor: '#FDE047' },
  bottomContainer: {
    padding: THEME.spacing.md,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 10,
  },
  submitButton: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.borderRadius.lg,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#F1F5F9', // light grey disabled background
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: THEME.colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonTextDisabled: {
    color: '#94A3B8', // muted text
  },
});
