import React, { useState, useRef } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, 
  KeyboardAvoidingView, ScrollView, Alert, TouchableWithoutFeedback, Keyboard, Pressable
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, Lock, Pencil, Check } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../src/store/store";
import { login } from "../src/store/slices/userSlice";
import { StatusBar } from "expo-status-bar";
import triggerHaptic from "../src/utils/haptics";

export default function EditProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.user);
  
  // Field States
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Focus States
  const [activeInput, setActiveInput] = useState<string | null>(null);

  const nameRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);

  const phoneNumber = user?.phone || '9876543210';

  // Check if anything actually changed
  const hasChanged = name.trim() !== (user?.name || '') || email.trim() !== (user?.email || '');

  const validateEmail = (e: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(e);
  };

  const handleSave = () => {
    if (!hasChanged) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      Alert.alert('Invalid Name', 'Name must be at least 2 characters long.');
      return;
    }

    if (trimmedEmail && !validateEmail(trimmedEmail)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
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

    if (Platform.OS === 'android') {
      import('react-native').then(rn => rn.ToastAndroid.show('Profile updated!', rn.ToastAndroid.SHORT));
    }
    
    router.back();
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        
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
          
          <TouchableOpacity 
            onPress={handleSave} 
            disabled={!hasChanged}
            style={{ paddingHorizontal: 4 }}
          >
            <Text style={[styles.headerSaveText, !hasChanged && styles.headerSaveDisabled]}>
              Save
            </Text>
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            
            {/* Name Field */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>FULL NAME</Text>
              <Pressable 
                onPress={() => { setActiveInput('name'); setTimeout(() => nameRef.current?.focus(), 50); }}
                style={[styles.inputContainer, activeInput === 'name' && styles.inputFocused]}
              >
                <TextInput
                  ref={nameRef}
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  onFocus={() => setActiveInput('name')}
                  onBlur={() => setActiveInput(null)}
                  placeholder="Your Name"
                  placeholderTextColor="#A0A0A0"
                  autoCapitalize="words"
                  editable={activeInput === 'name'}
                  pointerEvents={activeInput === 'name' ? 'auto' : 'none'}
                />
                {activeInput === 'name' ? (
                  <TouchableOpacity onPress={() => Keyboard.dismiss()} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                    <Check size={20} color="#FF6B00" strokeWidth={3} />
                  </TouchableOpacity>
                ) : (
                  <Pencil size={18} color="#9CA3AF" />
                )}
              </Pressable>
            </View>

            {/* Email Field */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <Pressable 
                onPress={() => { setActiveInput('email'); setTimeout(() => emailRef.current?.focus(), 50); }}
                style={[styles.inputContainer, activeInput === 'email' && styles.inputFocused]}
              >
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setActiveInput('email')}
                  onBlur={() => setActiveInput(null)}
                  placeholder="email@example.com"
                  placeholderTextColor="#A0A0A0"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={activeInput === 'email'}
                  pointerEvents={activeInput === 'email' ? 'auto' : 'none'}
                />
                {activeInput === 'email' ? (
                  <TouchableOpacity onPress={() => Keyboard.dismiss()} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                    <Check size={20} color="#FF6B00" strokeWidth={3} />
                  </TouchableOpacity>
                ) : (
                  <Pencil size={18} color="#9CA3AF" />
                )}
              </Pressable>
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

            {/* Pin Save Button directly underneath with max 32px gap */}
            <View style={{ marginTop: 8 }}>
              <TouchableOpacity 
                onPress={handleSave}
                disabled={!hasChanged}
                activeOpacity={0.9}
                style={[styles.saveButton, !hasChanged && styles.saveButtonDisabled]}
              >
                <Text style={[styles.saveButtonText, !hasChanged && styles.saveButtonTextDisabled]}>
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
    color: '#D1D5DB', // Gray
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
