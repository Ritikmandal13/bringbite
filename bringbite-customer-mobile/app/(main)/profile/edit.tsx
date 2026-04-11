import React, { useState, useRef } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, 
  KeyboardAvoidingView, ScrollView, TouchableWithoutFeedback, Keyboard, Pressable
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, Lock, Pencil, Check, X } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "~/src/store/store";
import { login } from "~/src/store/slices/userSlice";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "~/src/utils/haptics";
import { useAppUI } from "~/src/context/AppUIProvider";

export default function EditProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.user);
  const { showAlert, showToast } = useAppUI();
  
  // Field States
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Edit mode per field — locked by default
  const [editingField, setEditingField] = useState<string | null>(null);

  // Validation errors
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');

  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);

  const phoneNumber = user?.phone || '9876543210';

  // Check if anything actually changed
  const hasChanged = name.trim() !== (user?.name || '') || email.trim() !== (user?.email || '');

  const validateEmail = (e: string) => {
    if (!e) return true; // email is optional
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(e);
  };

  const validateName = (n: string) => {
    const trimmed = n.trim();
    if (trimmed.length === 0) return 'Name is required';
    if (trimmed.length < 2) return 'Name must be at least 2 characters';
    if (trimmed.length > 50) return 'Name must be under 50 characters';
    if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) return 'Name can only contain letters, spaces, and hyphens';
    return '';
  };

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
    
    if (field === 'name') {
      const error = validateName(name);
      if (error) {
        setNameError(error);
        return;
      }
      setNameError('');
    }
    
    if (field === 'email') {
      const trimmedEmail = email.trim();
      if (trimmedEmail && !validateEmail(trimmedEmail)) {
        setEmailError('Please enter a valid email address');
        return;
      }
      setEmailError('');
    }

    Keyboard.dismiss();
    setEditingField(null);
  };

  const handleFieldCancel = (field: 'name' | 'email') => {
    triggerHaptic('light');
    // Revert to original value
    if (field === 'name') {
      setName(user?.name || '');
      setNameError('');
    } else {
      setEmail(user?.email || '');
      setEmailError('');
    }
    Keyboard.dismiss();
    setEditingField(null);
  };

  const handleNameChange = (text: string) => {
    setName(text);
    if (nameError) {
      const error = validateName(text);
      setNameError(error);
    }
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (emailError) {
      const trimmed = text.trim();
      if (!trimmed || validateEmail(trimmed)) {
        setEmailError('');
      }
    }
  };

  const handleSave = () => {
    if (!hasChanged) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    // Run validation
    const nameErr = validateName(trimmedName);
    if (nameErr) {
      setNameError(nameErr);
      return;
    }

    if (trimmedEmail && !validateEmail(trimmedEmail)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    triggerHaptic('success');
    
    // Simulate updating global Auth context
    // TODO: PATCH /user/profile API call
    dispatch(login({ 
      phone: phoneNumber, 
      name: trimmedName, 
      email: trimmedEmail 
    }));

    showToast({ type: 'success', message: 'Profile updated!' });
    
    router.back();
  };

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
                  editingField === 'name' && styles.inputFocused,
                  !!nameError && styles.inputError,
                ]}
              >
                <TextInput
                  ref={nameRef}
                  style={styles.input}
                  value={name}
                  onChangeText={handleNameChange}
                  onFocus={() => setEditingField('name')}
                  placeholder="Your Name"
                  placeholderTextColor="#A0A0A0"
                  autoCapitalize="words"
                  editable={editingField === 'name'}
                  pointerEvents={editingField === 'name' ? 'auto' : 'none'}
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
              {!!nameError && <Text style={styles.errorText}>{nameError}</Text>}
            </View>

            {/* Email Field */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <View 
                style={[
                  styles.inputContainer, 
                  editingField === 'email' && styles.inputFocused,
                  !!emailError && styles.inputError,
                ]}
              >
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  value={email}
                  onChangeText={handleEmailChange}
                  onFocus={() => setEditingField('email')}
                  placeholder="email@example.com"
                  placeholderTextColor="#A0A0A0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={editingField === 'email'}
                  pointerEvents={editingField === 'email' ? 'auto' : 'none'}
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
              {!!emailError && <Text style={styles.errorText}>{emailError}</Text>}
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
                onPress={handleSave}
                disabled={!hasChanged || !!nameError || !!emailError}
                activeOpacity={0.9}
                style={[styles.saveButton, (!hasChanged || !!nameError || !!emailError) && styles.saveButtonDisabled]}
              >
                <Text style={[styles.saveButtonText, (!hasChanged || !!nameError || !!emailError) && styles.saveButtonTextDisabled]}>
                  Save Changes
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
