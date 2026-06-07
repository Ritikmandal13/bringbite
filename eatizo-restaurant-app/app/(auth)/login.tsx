import * as React from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Dimensions,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginRestaurant } from '@/store/slices/authSlice';
import { Colors } from '@/constants/colors';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react-native';
import { loginSchema, LoginInput } from '@/features/auth/registration/schemas';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((s) => s.auth);
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState('');

  const { control, handleSubmit, setValue, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const handleLogin = async (data: LoginInput) => {
    setServerError('');
    const result = await dispatch(loginRestaurant({ 
      email: data.email.trim().toLowerCase(), 
      password: data.password 
    }));
    if (loginRestaurant.fulfilled.match(result)) {
      router.replace('/(tabs)');
    } else {
      setServerError(result.payload as string || 'Login failed. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.root} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={Colors.dark} />
      
      {/* Background visual accent */}
      <View style={styles.topAccent} />

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand/Logo Section */}
        <View style={styles.brandContainer}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>BB</Text>
            <View style={styles.logoDot} />
          </View>
          <Text style={styles.brandName}>BringBite</Text>
          <Text style={styles.brandTagline}>Partner Portal</Text>
        </View>

        {/* main Form Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Lock size={16} color={Colors.primary} />
            <Text style={styles.cardTitle}>Welcome Back</Text>
          </View>
          <Text style={styles.cardSub}>Sign in to manage your outlet and orders</Text>

          {/* Server Error */}
          {!!serverError && (
            <View style={styles.errorBox}>
              <AlertCircle size={16} color={Colors.error} />
              <Text style={styles.errorText}>{serverError}</Text>
            </View>
          )}

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <>
                  <View style={[styles.inputWrap, !!errors.email && styles.inputWrapError]}>
                    <Mail size={18} color={errors.email ? Colors.error : Colors.slate500} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      value={value}
                      onChangeText={onChange}
                      placeholder="name@restaurant.com"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {errors.email && <Text style={styles.fieldError}>{errors.email.message}</Text>}
                </>
              )}
            />
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <>
                  <View style={[styles.inputWrap, !!errors.password && styles.inputWrapError]}>
                    <Lock size={18} color={errors.password ? Colors.error : Colors.slate500} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { paddingRight: 48 }]}
                      value={value}
                      onChangeText={onChange}
                      placeholder="Enter security password"
                      placeholderTextColor={Colors.textMuted}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff size={18} color={Colors.slate500} /> : <Eye size={18} color={Colors.slate500} />}
                    </TouchableOpacity>
                  </View>
                  {errors.password && <Text style={styles.fieldError}>{errors.password.message}</Text>}
                </>
              )}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.btn} onPress={handleSubmit(handleLogin)} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <View style={styles.btnInner}>
                <Text style={styles.btnText}>Enter Dashboard</Text>
                <ArrowRight size={16} color={Colors.white} />
              </View>
            )}
          </TouchableOpacity>

          {/* Demo Button - Modernized & Styled */}
          <TouchableOpacity
            style={styles.dummyBtn}
            activeOpacity={0.8}
            onPress={() => {
              setValue('email', 'test_restaurant@bringbite.com');
              setValue('password', 'Password123');
            }}
          >
            <Text style={styles.dummyBtnText}>Use Test Credentials</Text>
          </TouchableOpacity>

          {/* Register link */}
          <View style={styles.divider} />
          <View style={styles.registerContainer}>
            <Text style={styles.noAccount}>Want to join BringBite?</Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.registerLinkText}> Register here</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { 
    flex: 1, 
    backgroundColor: Colors.dark 
  },
  topAccent: {
    position: 'absolute',
    top: -width * 0.4,
    left: -width * 0.2,
    width: width * 1.4,
    height: width * 1.1,
    borderRadius: width * 0.7,
    backgroundColor: Colors.primary,
    opacity: 0.15,
  },
  container: { 
    paddingHorizontal: 24, 
    paddingTop: Platform.OS === 'ios' ? 80 : 60,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    position: 'relative',
    marginBottom: 16,
  },
  logoText: {
    color: Colors.white,
    fontSize: 24,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  logoDot: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.white,
  },
  brandName: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: 0.5,
  },
  brandTagline: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  card: { 
    width: '100%',
    backgroundColor: Colors.white, 
    borderRadius: 28, 
    padding: 24, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 20 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 30, 
    elevation: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  cardTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: Colors.slate900,
  },
  cardSub: { 
    fontSize: 13, 
    color: Colors.textSecondary, 
    fontWeight: '500', 
    marginBottom: 24,
  },
  errorBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8, 
    backgroundColor: Colors.errorLight, 
    borderWidth: 1, 
    borderColor: '#FECACA', 
    borderRadius: 14, 
    padding: 12, 
    marginBottom: 20,
  },
  errorText: { 
    flex: 1, 
    fontSize: 13, 
    color: Colors.error, 
    fontWeight: '500',
  },
  field: { 
    marginBottom: 18,
  },
  fieldLabel: { 
    fontSize: 12, 
    fontWeight: '700', 
    color: Colors.slate700, 
    marginBottom: 8,
  },
  fieldError: { 
    fontSize: 11, 
    color: Colors.error, 
    fontWeight: '600', 
    marginTop: 6, 
    marginLeft: 4,
  },
  inputWrap: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: Colors.slate50, 
    borderWidth: 1.5, 
    borderColor: Colors.slate100, 
    borderRadius: 16,
  },
  inputWrapError: { 
    borderColor: Colors.error, 
    backgroundColor: Colors.errorLight,
  },
  inputIcon: { 
    marginLeft: 16,
  },
  input: { 
    flex: 1, 
    paddingHorizontal: 12, 
    paddingVertical: 14, 
    fontSize: 14, 
    fontWeight: '600', 
    color: Colors.slate900,
  },
  eyeBtn: { 
    position: 'absolute', 
    right: 16, 
    padding: 4,
  },
  btn: { 
    backgroundColor: Colors.primary, 
    borderRadius: 16, 
    paddingVertical: 16, 
    alignItems: 'center', 
    marginTop: 10, 
    shadowColor: Colors.primary, 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 16, 
    elevation: 6,
  },
  btnInner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8,
  },
  btnText: { 
    color: Colors.white, 
    fontWeight: '700', 
    fontSize: 14,
  },
  dummyBtn: { 
    backgroundColor: 'transparent',
    borderWidth: 1.5, 
    borderColor: Colors.primaryLight, 
    borderRadius: 16, 
    paddingVertical: 14, 
    alignItems: 'center', 
    marginTop: 12, 
  },
  dummyBtnText: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: Colors.primary, 
  },
  divider: { 
    height: 1, 
    backgroundColor: Colors.slate100, 
    marginVertical: 24,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noAccount: { 
    fontSize: 13, 
    color: Colors.slate500, 
    fontWeight: '600', 
  },
  registerLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});
