import * as React from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginRestaurant } from '@/store/slices/authSlice';
import { Colors } from '@/constants/colors';
import { Mail, Lock, Eye, EyeOff, TrendingUp, BarChart3, ArrowRight, AlertCircle } from 'lucide-react-native';
import { loginSchema, LoginInput } from '@/features/auth/registration/schemas';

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
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      {/* Top brand strip */}
      <View style={styles.brandStrip}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>BB</Text>
        </View>
        <View style={styles.partnerBadge}>
          <Text style={styles.partnerBadgeText}>PARTNER PORTAL</Text>
        </View>
      </View>

      {/* Hero text */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Empower your{'\n'}
          <Text style={styles.heroOrange}>culinary</Text>{'\n'}
          <Text style={styles.heroUpper}>Enterprise.</Text>
        </Text>
        <Text style={styles.heroSub}>
          Access your BringBite dashboard to manage orders, analyze growth, and reach thousands of customers.
        </Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>15k+</Text>
          <Text style={styles.statLabel}>ACTIVE PARTNERS</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNum}>45%</Text>
          <Text style={styles.statLabel}>AVG. REVENUE GROWTH</Text>
        </View>
      </View>

      {/* Form card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>PARTNER LOGIN</Text>
        <Text style={styles.cardSub}>Manage your culinary operations efficiently.</Text>

        {/* Server Error */}
        {!!serverError && (
          <View style={styles.errorBox}>
            <AlertCircle size={16} color={Colors.error} />
            <Text style={styles.errorText}>{serverError}</Text>
          </View>
        )}

        {/* Dummy credentials hint */}
        <TouchableOpacity
          style={styles.dummyBtn}
          onPress={() => {
            setValue('email', 'demo@bringbite.com');
            setValue('password', 'demo123');
          }}
        >
          <Text style={styles.dummyBtnText}>🧪 Use Demo Credentials</Text>
        </TouchableOpacity>

        {/* Email */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <>
                <View style={[styles.inputWrap, !!errors.email && styles.inputWrapError]}>
                  <Mail size={18} color={errors.email ? Colors.error : Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChange}
                    placeholder="partnership@bringbite.com"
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
          <Text style={styles.fieldLabel}>SECURITY PASSWORD</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <>
                <View style={[styles.inputWrap, !!errors.password && styles.inputWrapError]}>
                  <Lock size={18} color={errors.password ? Colors.error : Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { paddingRight: 48 }]}
                    value={value}
                    onChangeText={onChange}
                    placeholder="••••••••"
                    placeholderTextColor={Colors.textMuted}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} color={Colors.textMuted} /> : <Eye size={18} color={Colors.textMuted} />}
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
              <Text style={styles.btnText}>ENTER DASHBOARD</Text>
              <ArrowRight size={16} color={Colors.white} />
            </View>
          )}
        </TouchableOpacity>

        {/* Register link */}
        <View style={styles.divider} />
        <Text style={styles.noAccount}>Not a partner yet?</Text>
        <TouchableOpacity style={styles.registerBtn} onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.registerBtnText}>LEARN MORE & REGISTER</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom badges */}
      <View style={styles.badges}>
        <View style={styles.badge}>
          <TrendingUp size={14} color={Colors.success} />
          <Text style={styles.badgeText}>GROWTH FIRST</Text>
        </View>
        <View style={styles.badge}>
          <BarChart3 size={14} color={Colors.primary} />
          <Text style={styles.badgeText}>REAL-TIME ANALYTICS</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.cream },
  container: { padding: 24, paddingBottom: 48 },
  brandStrip: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32, marginTop: 16 },
  logoBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.dark, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: Colors.white, fontSize: 16, fontWeight: '900', fontStyle: 'italic' },
  partnerBadge: { backgroundColor: Colors.primaryFaint, borderWidth: 1, borderColor: Colors.primaryLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  partnerBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.primary, letterSpacing: 1.5 },
  hero: { marginBottom: 28 },
  heroTitle: { fontSize: 36, fontWeight: '700', color: Colors.dark, lineHeight: 42, letterSpacing: -0.5, marginBottom: 12 },
  heroOrange: { color: Colors.primary },
  heroUpper: { textTransform: 'uppercase', opacity: 0.9 },
  heroSub: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22, fontWeight: '500' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 32 },
  statItem: { gap: 4 },
  statNum: { fontSize: 26, fontWeight: '700', color: Colors.dark },
  statLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1.2 },
  statDivider: { width: 1, height: 36, backgroundColor: Colors.borderMid },
  card: { backgroundColor: Colors.white, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: Colors.border, marginBottom: 24 },
  cardTitle: { fontSize: 22, fontWeight: '700', color: Colors.dark, letterSpacing: -0.3, textTransform: 'uppercase', marginBottom: 4 },
  cardSub: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500', marginBottom: 20 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.errorLight, borderWidth: 1, borderColor: '#FECACA', borderRadius: 12, padding: 12, marginBottom: 16 },
  errorText: { flex: 1, fontSize: 13, color: Colors.error, fontWeight: '500' },
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1.5, marginBottom: 6, textTransform: 'uppercase' },
  fieldError: { fontSize: 10, color: Colors.error, fontWeight: '600', marginTop: 4, marginLeft: 4 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderWidth: 2, borderColor: Colors.border, borderRadius: 16 },
  inputWrapError: { borderColor: Colors.error },
  inputIcon: { marginLeft: 14 },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 14, fontSize: 14, fontWeight: '600', color: Colors.dark },
  eyeBtn: { position: 'absolute', right: 14, padding: 4 },
  btn: { backgroundColor: Colors.dark, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 8, shadowColor: Colors.dark, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: Colors.white, fontWeight: '700', fontSize: 12, letterSpacing: 1.5 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 20 },
  dummyBtn: { backgroundColor: Colors.primaryFaint, borderWidth: 1, borderColor: Colors.primaryLight, borderRadius: 12, paddingVertical: 10, alignItems: 'center', marginBottom: 16 },
  dummyBtnText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  noAccount: { fontSize: 13, color: Colors.textMuted, fontWeight: '600', textAlign: 'center', marginBottom: 12 },
  registerBtn: { borderWidth: 2, borderColor: Colors.borderMid, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  registerBtnText: { fontSize: 10, fontWeight: '700', color: Colors.slate600, letterSpacing: 1.5 },
  badges: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badgeText: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1 },
});
