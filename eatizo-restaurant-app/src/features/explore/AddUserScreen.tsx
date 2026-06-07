import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Image as ImageIcon, Upload, ChevronDown } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function AddUserScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'Staff' | 'Manager'>('Staff');

  const isFormValid = name.length > 0 && phone.length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add user</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Name Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Name *</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter full name"
              placeholderTextColor={THEME.colors.text.muted}
              value={name}
              onChangeText={setName}
            />
          </View>
        </View>

        {/* Phone Input */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Phone number *</Text>
          <View style={styles.phoneContainer}>
            <TouchableOpacity style={styles.countryCodeSelector}>
              <Text style={styles.countryFlag}>🇮🇳</Text>
              <Text style={styles.countryCodeText}>+91</Text>
              <ChevronDown size={16} color={THEME.colors.text.main} />
            </TouchableOpacity>
            <View style={[styles.inputContainer, styles.phoneInputContainer]}>
              <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                placeholderTextColor={THEME.colors.text.muted}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          </View>
          <TouchableOpacity>
            <Text style={styles.linkText}>Add by email instead</Text>
          </TouchableOpacity>
        </View>

        {/* Photo Upload */}
        <View style={styles.inputSection}>
          <Text style={styles.label}>Photo (Optional)</Text>
          <View style={styles.photoUploadRow}>
            <View style={styles.photoPreview}>
              <ImageIcon size={32} color={THEME.colors.text.muted} />
            </View>
            <TouchableOpacity style={styles.uploadButton}>
              <Upload size={16} color={THEME.colors.secondary} style={styles.uploadIcon} />
              <Text style={styles.uploadButtonText}>Upload Photo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Role Selection */}
      <View style={styles.roleSectionContainer}>
        <View style={styles.roleHeader}>
          <Text style={styles.roleTitle}>Select user role</Text>
        </View>
        <TouchableOpacity style={styles.roleRow} onPress={() => setRole('Staff')} activeOpacity={0.7}>
          <Text style={styles.roleText}>Staff</Text>
          <View style={[styles.radioOuter, role === 'Staff' && styles.radioOuterSelected]}>
            {role === 'Staff' && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
        
        <View style={styles.divider} />

        <TouchableOpacity style={styles.roleRow} onPress={() => setRole('Manager')} activeOpacity={0.7}>
          <Text style={styles.roleText}>Manager</Text>
          <View style={[styles.radioOuter, role === 'Manager' && styles.radioOuterSelected]}>
            {role === 'Manager' && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>
      </View>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity 
          style={[styles.submitButton, !isFormValid && styles.submitButtonDisabled]} 
          disabled={!isFormValid}
          activeOpacity={0.8}
        >
          <Text style={[styles.submitButtonText, !isFormValid && styles.submitButtonTextDisabled]}>
            Add user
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
    fontSize: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  scrollContent: {
    padding: THEME.spacing.md,
  },
  inputSection: {
    marginBottom: THEME.spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.colors.text.main,
    marginBottom: 8,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#FAFAFA',
    height: 52,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  input: {
    fontSize: 15,
    color: THEME.colors.secondary,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  countryCodeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.md,
    backgroundColor: '#FAFAFA',
    height: 52,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  countryFlag: {
    fontSize: 16,
    marginRight: 4,
  },
  countryCodeText: {
    fontSize: 15,
    color: THEME.colors.text.main,
    marginRight: 4,
  },
  phoneInputContainer: {
    flex: 1,
  },
  linkText: {
    color: THEME.colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  photoUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  photoPreview: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: THEME.borderRadius.md,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  uploadIcon: {
    marginRight: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.colors.secondary,
  },
  roleSectionContainer: {
    marginTop: 'auto',
    marginHorizontal: THEME.spacing.md,
    marginBottom: THEME.spacing.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  roleHeader: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.secondary,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 18,
  },
  roleText: {
    fontSize: 16,
    color: THEME.colors.text.main,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: THEME.colors.primary,
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: THEME.colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginHorizontal: THEME.spacing.md,
  },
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
