import React, { useState, useRef, useEffect } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, 
  KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Pressable,
  Animated
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, Lock, Pencil, Check, X } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "~/src/store/store";
import { login, updateProfileThunk } from "~/src/store/slices/userSlice";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "~/src/utils/haptics";
import { useAppUI } from "~/src/context/AppUIProvider";
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileEditSchema, ProfileEditFormData } from '~/src/validation/schemas';

export default function EditProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state: RootState) => state.user);
  const { showAlert, showToast } = useAppUI();
  
  // react-hook-form
  const { control, handleSubmit, formState: { errors, isValid, touchedFields, dirtyFields }, watch, reset } = useForm<ProfileEditFormData>({
    resolver: zodResolver(profileEditSchema),
    mode: 'onChange',
    defaultValues: { 
      name: user?.name || '', 
      email: user?.email || '' 
    },
  });

  const nameValue = watch('name');
  const emailValue = watch('email');

  // Edit mode per field — locked by default
  const [editingField, setEditingField] = useState<string | null>(null);
  
  // Warning states for blocked input
  const [nameWarning, setNameWarning] = useState('');

  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);

  // Error fade animations
  const nameErrorFade = useRef(new Animated.Value(0)).current;
  const emailErrorFade = useRef(new Animated.Value(0)).current;

  const phoneNumber = user?.phone || '9876543210';

  // Check if anything actually changed
  const hasChanged = nameValue.trim() !== (user?.name || '') || emailValue.trim() !== (user?.email || '');

  const hasNameError = !!errors.name && (touchedFields.name || editingField === 'name');
  const hasEmailError = !!errors.email && (touchedFields.email || editingField === 'email');

  const isNameValid = !errors.name && touchedFields.name && nameValue.trim().length >= 2;
  const isEmailValid = !errors.email && touchedFields.email;

  // Error fade animations
  useEffect(() => {
    Animated.timing(nameErrorFade, {
      toValue: hasNameError ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [hasNameError]);

  useEffect(() => {
    Animated.timing(emailErrorFade, {
      toValue: hasEmailError ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [hasEmailError]);

  const handlePencilPress = (field: 'name' | 'email') => {
    triggerHaptic('light');
    
    const fieldLabel = field === 'name' ? 'Full Name' : 'Email Address';
    
    showAlert({
      title: `Edit ${fieldLabel}?`,
      message: `Are you sure you want to change your ${fieldLabel.toLowerCase()}?`,
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Edit', 
          style: 'default',
          onPress: () => {
            setEditingField(field);
            setTimeout(() => {
              if (field === 'name') nameRef.current?.focus();
              else emailRef.current?.focus();
            }, 100);
          }
        }
      ]
    });
  };

  const handleFieldConfirm = (field: 'name' | 'email') => {
    triggerHaptic('light');
    
    if (field === 'name' && errors.name) {
      return;
    }
    
    if (field === 'email' && errors.email) {
      return;
    }

    Keyboard.dismiss();
    setEditingField(null);
  };

  const handleFieldCancel = (field: 'name' | 'email') => {
    triggerHaptic('light');
    // Revert to original value
    reset({
      name: field === 'name' ? (user?.name || '') : nameValue,
      email: field === 'email' ? (user?.email || '') : emailValue,
    });
    Keyboard.dismiss();
    setEditingField(null);
  };

  const onSubmit = async (data: ProfileEditFormData) => {
    if (!hasChanged) return;

    try {
      triggerHaptic('success');
      
      const resultAction = await dispatch(updateProfileThunk({ 
        name: data.name.trim(), 
        email: data.email.trim() 
      }) as any);

      if (updateProfileThunk.fulfilled.match(resultAction)) {
        showToast({ type: 'success', message: 'Profile updated!' });
        router.back();
      } else {
        showToast({ type: 'error', message: resultAction.payload as string || 'Failed to update profile' });
      }
    } catch (error) {
      showToast({ type: 'error', message: 'Something went wrong' });
    }
  };

  const canSave = hasChanged && isValid && !errors.name && !errors.email && !loading;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" backgroundColor="transparent" translucent={true} />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => {
              triggerHaptic('light');
              router.back();
            }} 
            style={styles.backButton}
          >
            <ChevronLeft size={24} color="#1C1C2E" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Edit Profile</Text>
          
          <View style={{ width: 40 }} />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            
            {/* Name Field */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>FULL NAME</Text>
              <View 
                style={[
                  styles.inputContainer, 
                  editingField === 'name' && (hasNameError ? styles.inputError : styles.inputFocused),
                  editingField !== 'name' && isNameValid && styles.inputValid,
                  hasNameError && styles.inputError,
                ]}
              >
                <Controller
                  control={control}
                  name="name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      ref={nameRef}
                      style={styles.input}
                      value={value}
                      onChangeText={(text) => {
                        // Check if user tried to enter invalid characters
                        const hasInvalidChars = /[^a-zA-Z\s]/.test(text);
                        
                        if (hasInvalidChars) {
                          // Show persistent warning when invalid characters are attempted
                          setNameWarning('Name can only contain letters and spaces');
                          triggerHaptic('warning');
                        } else {
                          // Clear warning when input becomes valid
                          setNameWarning('');
                        }
                        
                        // STRICT: Only allow letters and spaces, block everything else
                        const cleaned = text.replace(/[^a-zA-Z\s]/g, '');
                        // Prevent consecutive spaces
                        const noConsecutiveSpaces = cleaned.replace(/\s{2,}/g, ' ');
                        // Prevent leading space
                        const noLeadingSpace = noConsecutiveSpaces.startsWith(' ') 
                          ? noConsecutiveSpaces.trimStart() 
                          : noConsecutiveSpaces;
                        onChange(noLeadingSpace);
                      }}
                      onFocus={() => setEditingField('name')}
                      onBlur={onBlur}
                      placeholder="Your Name"
                      placeholderTextColor="#A0A0A0"
                      autoCapitalize="words"
                      maxLength={30}
                      editable={editingField === 'name'}
                      pointerEvents={editingField === 'name' ? 'auto' : 'none'}
                    />
                  )}
                />
                {editingField === 'name' ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => handleFieldCancel('name')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                      <View style={styles.fieldActionBtn}>
                        <X size={14} color="#9CA3AF" strokeWidth={3} />
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleFieldConfirm('name')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                      <View style={[styles.fieldActionBtn, styles.fieldConfirmBtn]}>
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => handlePencilPress('name')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                    <Pencil size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
              {hasNameError ? (
                <Animated.Text style={[styles.errorText, { opacity: nameErrorFade }]}>
                  {errors.name?.message}
                </Animated.Text>
              ) : nameWarning ? (
                <Text style={[styles.errorText, { opacity: 1 }]}>
                  {nameWarning}
                </Text>
              ) : null}
            </View>

            {/* Email Field */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <View 
                style={[
                  styles.inputContainer, 
                  editingField === 'email' && (hasEmailError ? styles.inputError : styles.inputFocused),
                  editingField !== 'email' && isEmailValid && styles.inputValid,
                  hasEmailError && styles.inputError,
                ]}
              >
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      ref={emailRef}
                      style={styles.input}
                      value={value}
                      onChangeText={(text) => {
                        // Enforce max length client-side
                        if (text.length > 254) {
                          return; // Block input beyond 254 chars
                        }
                        onChange(text);
                      }}
                      onFocus={() => setEditingField('email')}
                      onBlur={onBlur}
                      placeholder="email@example.com"
                      placeholderTextColor="#A0A0A0"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      maxLength={254}
                      editable={editingField === 'email'}
                      pointerEvents={editingField === 'email' ? 'auto' : 'none'}
                    />
                  )}
                />
                {editingField === 'email' ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => handleFieldCancel('email')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                      <View style={styles.fieldActionBtn}>
                        <X size={14} color="#9CA3AF" strokeWidth={3} />
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleFieldConfirm('email')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                      <View style={[styles.fieldActionBtn, styles.fieldConfirmBtn]}>
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => handlePencilPress('email')} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                    <Pencil size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
              {hasEmailError && (
                <Animated.Text style={[styles.errorText, { opacity: emailErrorFade }]}>
                  {errors.email?.message}
                </Animated.Text>
              )}
            </View>

            {/* Phone Field (Disabled) */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>PHONE NUMBER</Text>
              <View style={[styles.inputContainer, styles.inputDisabled]}>
                <Text style={styles.countryCode}>+91</Text>
                <TextInput
                  style={[styles.input, { color: '#9CA3AF' }]}
                  value={`XXXXXX${phoneNumber.slice(-4)}`}
                  editable={false}
                />
                <Lock size={18} color="#9CA3AF" />
              </View>
              <Text style={styles.helperText}>Phone number cannot be changed</Text>
            </View>

            {/* Save Button */}
            <View style={{ marginTop: 8 }}>
              <TouchableOpacity 
                onPress={handleSubmit(onSubmit)}
                disabled={!canSave}
                activeOpacity={0.9}
                style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
              >
                <Text style={[styles.saveButtonText, !canSave && styles.saveButtonTextDisabled]}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>

          </ScrollView>

        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C2E',
  },
  headerSaveText: {
    color: '#FF6B00',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSaveDisabled: {
    color: '#D1D5DB',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  inputFocused: {
    borderColor: '#FF6B00',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputValid: {
    borderColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  inputError: {
    borderColor: '#EF4444',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  inputDisabled: {
    backgroundColor: '#F9FAFB',
    borderColor: '#F3F4F6',
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9CA3AF',
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C2E',
  },
  helperText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 8,
    marginLeft: 4,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 6,
    marginLeft: 4,
    fontWeight: '600',
  },
  fieldActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldConfirmBtn: {
    backgroundColor: '#FF6B00',
  },
  saveButton: {
    height: 56,
    backgroundColor: '#FF6B00',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#E8E8E8',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  saveButtonTextDisabled: {
    color: '#9CA3AF',
  }
});
