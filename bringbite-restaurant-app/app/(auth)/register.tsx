import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import api from '../../services/api';
import {
  Store, ChefHat, ArrowRight, ArrowLeft,
  User, Mail, Phone, Lock, Eye, EyeOff,
  FileText, Clock, MapPin, Tag,
  CreditCard, CheckCircle, Zap, Star, Utensils,
} from 'lucide-react-native';

type Step = 1 | 2 | 3;

const STEPS = [
  { num: 1, label: 'DETAILS' },
  { num: 2, label: 'PROFILE' },
  { num: 3, label: 'LOCATION' },
];

// ─── Field component OUTSIDE the screen so it never remounts on re-render ───
type FieldProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string;
  keyboard?: any;
  secure?: boolean;
  showEye?: boolean;
  onToggleEye?: () => void;
  icon?: any;
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters';
};

function Field({
  label, value, onChange, placeholder, error,
  keyboard, secure, showEye, onToggleEye, icon: Icon, autoCapitalize,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputWrap, error ? styles.inputError : null]}>
        {Icon && <Icon size={16} color={Colors.textMuted} style={{ marginLeft: 14 }} />}
        <TextInput
          style={[styles.input, !Icon && { paddingLeft: 16 }]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          keyboardType={keyboard || 'default'}
          secureTextEntry={!!secure && !showEye}
          autoCapitalize={autoCapitalize ?? (keyboard === 'email-address' ? 'none' : 'words')}
        />
        {onToggleEye && (
          <TouchableOpacity style={styles.eyeBtn} onPress={onToggleEye}>
            {showEye ? <EyeOff size={16} color={Colors.textMuted} /> : <Eye size={16} color={Colors.textMuted} />}
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [partnerType, setPartnerType] = useState<'restaurant' | 'tiffin'>('restaurant');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    restaurantName: '', ownerName: '', email: '',
    phone: '+91 ', password: '', confirmPassword: '',
    cuisine: '', restaurantType: '', openingTime: '09:00', closingTime: '22:00',
    fssaiNumber: '', gstNumber: '',
    address: '', city: '', state: '', pincode: '',
    accountHolderName: '', bankAccountNumber: '', bankIfsc: '',
  });

  const set = (key: string, val: string) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  };

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!form.restaurantName.trim()) e.restaurantName = 'Restaurant name is required';
    if (!form.ownerName.trim()) e.ownerName = 'Owner name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required';
    const digits = form.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
    if (!/^[6-9][0-9]{9}$/.test(digits)) e.phone = 'Valid 10-digit mobile number required';
    if (form.password.length < 8) e.password = 'Min 8 characters required';
    if (form.confirmPassword !== form.password) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!form.cuisine.trim()) e.cuisine = 'Cuisine type is required';
    if (!form.fssaiNumber.trim() || !/^\d{14}$/.test(form.fssaiNumber)) e.fssaiNumber = 'Valid 14-digit FSSAI number required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep3 = () => {
    const e: Record<string, string> = {};
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.state.trim()) e.state = 'State is required';
    if (!/^[1-9][0-9]{5}$/.test(form.pincode)) e.pincode = 'Valid 6-digit pincode required';
    if (!form.accountHolderName.trim()) e.accountHolderName = 'Account holder name required';
    if (!/^\d{9,18}$/.test(form.bankAccountNumber)) e.bankAccountNumber = 'Valid account number required';
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.bankIfsc)) e.bankIfsc = 'Valid IFSC code required (e.g. SBIN0001234)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    if (!validateStep3()) return;
    setLoading(true);
    try {
      const digits = form.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
      await api.post('/restaurant/auth/register', {
        businessName: form.restaurantName.trim(),
        ownerName: form.ownerName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: digits,
        password: form.password,
        type: partnerType === 'restaurant' ? 'RESTAURANT' : 'TIFFIN',
        cuisine: form.cuisine.trim(),
        restaurantType: form.restaurantType,
        openingTime: form.openingTime,
        closingTime: form.closingTime,
        fssaiNumber: form.fssaiNumber.trim(),
        gstNumber: form.gstNumber.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        accountHolderName: form.accountHolderName.trim(),
        bankAccountNumber: form.bankAccountNumber.trim(),
        bankIfsc: form.bankIfsc.trim(),
      });
      Alert.alert('🎉 Application Submitted!', "Your registration is under review. You'll be live in 48 hours!", [
        { text: 'Sign In', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.root} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroBadge}>
            <Utensils size={11} color={Colors.primary} />
            <Text style={styles.heroBadgeText}>INDIA'S #1 RESTAURANT GROWTH PLATFORM</Text>
          </View>
          <Text style={styles.heroTitle}>SKYROCKET{'\n'}<Text style={styles.heroOrange}>YOUR SALES.</Text></Text>
          <View style={styles.trustRow}>
            <View style={styles.trustPill}><Utensils size={10} color={Colors.primary} /><Text style={styles.trustText}>2,400+ Restaurants</Text></View>
            <View style={styles.trustPill}><Zap size={10} color="#FBBF24" /><Text style={styles.trustText}>Go Live in 48hrs</Text></View>
            <View style={styles.trustPill}><Star size={10} color="#FBBF24" /><Text style={styles.trustText}>4.8 Rating</Text></View>
          </View>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>FREE{'\n'}<Text style={styles.freeBadgeSub}>SIGN UP</Text></Text>
          </View>

          <Text style={styles.cardTitle}>BECOME A PARTNER</Text>
          <Text style={styles.cardSub}>START SELLING IN UNDER 48 HOURS</Text>

          {/* Step Indicator */}
          <View style={styles.steps}>
            {STEPS.map((s, i) => (
              <View key={s.num} style={styles.stepItem}>
                <TouchableOpacity
                  style={[styles.stepCircle, step >= s.num && styles.stepCircleActive]}
                  onPress={() => { if (s.num < step) setStep(s.num as Step); }}
                >
                  <Text style={[styles.stepNum, step >= s.num && styles.stepNumActive]}>{s.num}</Text>
                </TouchableOpacity>
                <Text style={[styles.stepLabel, step === s.num && styles.stepLabelActive]}>{s.label}</Text>
                {i < STEPS.length - 1 && <View style={[styles.stepLine, step > s.num && styles.stepLineActive]} />}
              </View>
            ))}
          </View>

          {/* Partner Type Toggle */}
          {step === 1 && (
            <View style={styles.typeRow}>
              <TouchableOpacity style={[styles.typeBtn, partnerType === 'restaurant' && styles.typeBtnActive]} onPress={() => setPartnerType('restaurant')}>
                <Store size={16} color={partnerType === 'restaurant' ? Colors.primary : Colors.textMuted} />
                <Text style={[styles.typeBtnText, partnerType === 'restaurant' && styles.typeBtnTextActive]}>RESTAURANT</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.typeBtn, partnerType === 'tiffin' && styles.typeBtnActive]} onPress={() => setPartnerType('tiffin')}>
                <ChefHat size={16} color={partnerType === 'tiffin' ? Colors.primary : Colors.textMuted} />
                <Text style={[styles.typeBtnText, partnerType === 'tiffin' && styles.typeBtnTextActive]}>TIFFIN SERVICE</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <View style={styles.stepContent}>
              <Field label="RESTAURANT NAME" value={form.restaurantName} onChange={(v) => set('restaurantName', v)} placeholder="e.g. Spice Hub" error={errors.restaurantName} icon={Store} />
              <Field label="OWNER NAME" value={form.ownerName} onChange={(v) => set('ownerName', v)} placeholder="Full Name" error={errors.ownerName} icon={User} />
              <Field label="PHONE" value={form.phone} onChange={(v) => set('phone', v)} placeholder="+91 Enter phone number" keyboard="phone-pad" error={errors.phone} icon={Phone} autoCapitalize="none" />
              <Field label="EMAIL" value={form.email} onChange={(v) => set('email', v)} placeholder="hello@restaurant.com" keyboard="email-address" error={errors.email} icon={Mail} autoCapitalize="none" />
              <Field label="PASSWORD" value={form.password} onChange={(v) => set('password', v)} placeholder="Min 8 characters" secure showEye={showPassword} onToggleEye={() => setShowPassword(!showPassword)} error={errors.password} icon={Lock} autoCapitalize="none" />
              <Field label="CONFIRM PASSWORD" value={form.confirmPassword} onChange={(v) => set('confirmPassword', v)} placeholder="Re-enter password" secure showEye={showConfirm} onToggleEye={() => setShowConfirm(!showConfirm)} error={errors.confirmPassword} icon={Lock} autoCapitalize="none" />
            </View>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <View style={styles.stepContent}>
              <Field label="CUISINE TYPE" value={form.cuisine} onChange={(v) => set('cuisine', v)} placeholder="e.g. North Indian, Chinese" error={errors.cuisine} icon={Utensils} />
              <Field label="RESTAURANT TYPE" value={form.restaurantType} onChange={(v) => set('restaurantType', v)} placeholder="e.g. Casual Dining, QSR" icon={Store} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Field label="OPENING TIME" value={form.openingTime} onChange={(v) => set('openingTime', v)} placeholder="09:00" icon={Clock} autoCapitalize="none" />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="CLOSING TIME" value={form.closingTime} onChange={(v) => set('closingTime', v)} placeholder="22:00" icon={Clock} autoCapitalize="none" />
                </View>
              </View>
              <Field label="FSSAI LICENSE NUMBER" value={form.fssaiNumber} onChange={(v) => set('fssaiNumber', v)} placeholder="14-digit FSSAI number" keyboard="numeric" error={errors.fssaiNumber} icon={FileText} autoCapitalize="none" />
              <Field label="GST NUMBER (OPTIONAL)" value={form.gstNumber} onChange={(v) => set('gstNumber', v)} placeholder="e.g. 22AAAAA0000A1Z5" icon={Tag} autoCapitalize="characters" />
            </View>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <View style={styles.stepContent}>
              <Field label="FULL ADDRESS" value={form.address} onChange={(v) => set('address', v)} placeholder="Street, Area, Landmark" error={errors.address} icon={MapPin} />
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Field label="CITY" value={form.city} onChange={(v) => set('city', v)} placeholder="City" error={errors.city} icon={MapPin} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="STATE" value={form.state} onChange={(v) => set('state', v)} placeholder="State" error={errors.state} icon={MapPin} />
                </View>
              </View>
              <Field label="PINCODE" value={form.pincode} onChange={(v) => set('pincode', v)} placeholder="6-digit pincode" keyboard="numeric" error={errors.pincode} icon={MapPin} autoCapitalize="none" />
              <View style={styles.sectionDivider}>
                <View style={styles.sectionLine} />
                <Text style={styles.sectionDividerText}>BANK DETAILS</Text>
                <View style={styles.sectionLine} />
              </View>
              <Field label="ACCOUNT HOLDER NAME" value={form.accountHolderName} onChange={(v) => set('accountHolderName', v)} placeholder="As per bank records" error={errors.accountHolderName} icon={User} />
              <Field label="BANK ACCOUNT NUMBER" value={form.bankAccountNumber} onChange={(v) => set('bankAccountNumber', v)} placeholder="9-18 digit account number" keyboard="numeric" error={errors.bankAccountNumber} icon={CreditCard} autoCapitalize="none" />
              <Field label="IFSC CODE" value={form.bankIfsc} onChange={(v) => set('bankIfsc', v)} placeholder="e.g. SBIN0001234" error={errors.bankIfsc} icon={CreditCard} autoCapitalize="characters" />
            </View>
          )}

          {/* CTA */}
          {step < 3 ? (
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextBtnText}>NEXT — {step === 1 ? 'RESTAURANT PROFILE' : 'LOCATION & BANK'}</Text>
              <ArrowRight size={16} color={Colors.white} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.nextBtn} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color={Colors.white} /> : (
                <><CheckCircle size={16} color={Colors.white} /><Text style={styles.nextBtnText}>SUBMIT APPLICATION</Text></>
              )}
            </TouchableOpacity>
          )}

          {step > 1 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep((s) => (s - 1) as Step)}>
              <ArrowLeft size={14} color={Colors.textSecondary} />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.loginLinkText}>Already a partner? <Text style={{ color: Colors.primary, fontWeight: '700' }}>Sign In</Text></Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A' },
  container: { paddingBottom: 48 },
  hero: { padding: 24, paddingTop: 48, paddingBottom: 28 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,138,0,0.2)', borderWidth: 1, borderColor: 'rgba(255,138,0,0.3)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'flex-start', marginBottom: 16 },
  heroBadgeText: { fontSize: 9, fontWeight: '700', color: Colors.primary, letterSpacing: 1.2 },
  heroTitle: { fontSize: 42, fontWeight: '700', color: Colors.white, lineHeight: 46, letterSpacing: -1, marginBottom: 16 },
  heroOrange: { color: Colors.primary },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trustPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  trustText: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  card: { backgroundColor: Colors.white, borderRadius: 28, margin: 16, padding: 24, position: 'relative', overflow: 'hidden' },
  freeBadge: { position: 'absolute', top: -4, right: 16, backgroundColor: Colors.white, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 6, transform: [{ rotate: '12deg' }], borderWidth: 1, borderColor: Colors.border },
  freeBadgeText: { fontSize: 13, fontWeight: '800', color: Colors.primary, textAlign: 'center', lineHeight: 16 },
  freeBadgeSub: { fontSize: 7, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: Colors.dark, textTransform: 'uppercase', marginBottom: 2, paddingRight: 48 },
  cardSub: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1.5, marginBottom: 20 },
  steps: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 20 },
  stepItem: { alignItems: 'center', position: 'relative', width: 80 },
  stepCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: Colors.borderMid, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepCircleActive: { backgroundColor: Colors.primary, borderColor: Colors.primary, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  stepNum: { fontSize: 12, fontWeight: '700', color: Colors.textMuted },
  stepNumActive: { color: Colors.white },
  stepLabel: { fontSize: 8, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.8, textAlign: 'center' },
  stepLabelActive: { color: Colors.dark },
  stepLine: { position: 'absolute', top: 15, left: '60%', width: '80%', height: 2, backgroundColor: Colors.border },
  stepLineActive: { backgroundColor: Colors.primary },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: Colors.border, backgroundColor: Colors.white },
  typeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryFaint },
  typeBtnText: { fontSize: 10, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.5 },
  typeBtnTextActive: { color: Colors.primary },
  stepContent: { gap: 14, marginBottom: 20 },
  field: { gap: 5 },
  fieldLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1.5, textTransform: 'uppercase' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.slate50, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12 },
  inputError: { borderColor: Colors.error },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 13, fontSize: 14, fontWeight: '500', color: Colors.dark },
  eyeBtn: { padding: 12 },
  errorText: { fontSize: 10, color: Colors.error, fontWeight: '600', marginTop: 2 },
  row: { flexDirection: 'row', gap: 10 },
  sectionDivider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
  sectionLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  sectionDividerText: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, letterSpacing: 1.5 },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8 },
  nextBtnText: { color: Colors.white, fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  backBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, paddingVertical: 8 },
  backBtnText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  loginLink: { alignItems: 'center', marginTop: 16, paddingBottom: 8 },
  loginLinkText: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontWeight: '500' },
});
