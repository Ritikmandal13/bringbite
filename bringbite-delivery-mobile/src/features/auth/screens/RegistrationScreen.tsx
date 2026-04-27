import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  Modal,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import { useAppDispatch } from '../../../store/hooks';
import { login } from '../../../store/slices/authSlice';
import axios from 'axios';
import { useAlert } from '../../../context/AlertContext';
import { registrationSchema } from '../../../validation/schemas';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
const BRAND = '#E8500A';

const STEPS = ['Profile Info', 'Bank Details', 'Documents'];

// ─── Progress Indicator (3 steps) ─────────────────────────────────────────────

const StepIndicator = ({ current }: { current: 0 | 1 | 2 }) => (
  <View style={stepStyles.row}>
    {STEPS.map((label, i) => {
      const isCompleted = i < current;
      const isCurrent = i === current;
      const isFuture = i > current;
      return (
        <React.Fragment key={label}>
          <View style={stepStyles.item}>
            <View style={[stepStyles.circle, (isCompleted || isCurrent) && stepStyles.circleActive]}>
              {isCompleted ? (
                <Ionicons name="checkmark" size={13} color="#fff" />
              ) : (
                <Text style={[stepStyles.num, (isCurrent) && stepStyles.numActive]}>{i + 1}</Text>
              )}
            </View>
            <Text style={[stepStyles.label, isCurrent && stepStyles.labelActive, isCompleted && stepStyles.labelCompleted]}>{label}</Text>
          </View>
          {i < STEPS.length - 1 && (
            <View style={[stepStyles.line, i < current && stepStyles.lineActive]} />
          )}
        </React.Fragment>
      );
    })}
  </View>
);

const stepStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 16, backgroundColor: '#fff' },
  item: { alignItems: 'center', flexDirection: 'row' },
  circle: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  circleActive: { backgroundColor: BRAND },
  num: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
  numActive: { color: '#fff' },
  label: { fontSize: 11, fontWeight: '600', color: '#94A3B8', marginLeft: 5 },
  labelActive: { color: BRAND, fontWeight: '700' },
  labelCompleted: { color: BRAND, fontWeight: '600' },
  line: { width: 24, height: 2.5, backgroundColor: '#E2E8F0', borderRadius: 2, marginHorizontal: 6 },
  lineActive: { backgroundColor: BRAND },
});

// ─── Main Component ───────────────────────────────────────────────────────────

const RegistrationScreen = ({ route }: any) => {
  const phone = route?.params?.phone || '';
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { showAlert } = useAlert();
  const insets = useSafeAreaInsets();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    vehicleType: 'Bike',
    vehicleModel: '',
    vehicleNumber: '',
    panNumber: '',
    aadharNumber: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [predictions, setPredictions] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const vehicleTypes = [
    { label: 'Bike', icon: 'bicycle' },
    { label: 'Scooter', icon: 'speedometer' },
    { label: 'EV', icon: 'flash' },
    { label: 'Cycle', icon: 'fitness' },
  ];

  const updateForm = (keyOrObject: string | Record<string, string>, value?: string) => {
    setFormData((prev) => {
      let newData: any;
      if (typeof keyOrObject === 'string') {
        newData = { ...prev, [keyOrObject]: value };
      } else {
        newData = { ...prev, ...keyOrObject };
      }
      const result = registrationSchema.safeParse(newData);
      const updatedKeys = typeof keyOrObject === 'string' ? [keyOrObject] : Object.keys(keyOrObject);
      setErrors(prevErr => {
        const nextErr = { ...prevErr };
        updatedKeys.forEach(key => {
          if (!result.success) {
            const issue = result.error.issues.find(i => i.path[0] === key);
            const val = newData[key];
            if (issue && val && val.length > 0) {
              nextErr[key] = issue.message;
            } else {
              nextErr[key] = '';
            }
          } else {
            nextErr[key] = '';
          }
        });
        return nextErr;
      });
      return newData;
    });
  };

  const handleCitySearch = async (query: string) => {
    setCitySearchQuery(query);
    if (query.trim().length < 2) { setPredictions([]); return; }
    setSearchLoading(true);
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&types=(cities)&key=${GOOGLE_MAPS_API_KEY}&components=country:in`
      );
      if (response.data.status === 'OK') setPredictions(response.data.predictions);
    } catch (error) {
      console.error('Google Maps Error:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const selectCity = async (prediction: any) => {
    const mainText = prediction.structured_formatting.main_text;
    const secondaryText = prediction.structured_formatting.secondary_text;
    const statePart = secondaryText.split(',')[0].trim();
    updateForm({ city: mainText, state: statePart });
    setShowCitySearch(false);
    setPredictions([]);
    setCitySearchQuery('');
  };

  const handleContinue = async () => {
    const result = registrationSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      showAlert({ title: "Validation Error", message: "Please fix the highlighted fields", type: "error" });
      return;
    }
    (navigation as any).navigate('BankDetails', { formData: result.data, phone });
  };

  // ── Render helpers ──────────────────────────────────────────────────────────

  const renderInput = (
    label: string, 
    key: string, 
    placeholder: string, 
    icon: string, 
    opts?: { required?: boolean; keyboard?: any; caps?: any; multiline?: boolean; maxLen?: number }
  ) => (
    <View style={s.fieldWrap}>
      <Text style={s.label}>{label} {opts?.required && <Text style={s.req}>*</Text>}</Text>
      <View style={[s.inputRow, errors[key] && s.inputRowErr, opts?.multiline && { height: 80, alignItems: 'flex-start', paddingTop: 12 }]}>
        <Ionicons name={icon as any} size={16} color={errors[key] ? '#EF4444' : '#94A3B8'} style={{ marginRight: 10, marginTop: opts?.multiline ? 2 : 0 }} />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          style={[s.input, opts?.multiline && { textAlignVertical: 'top', minHeight: 54 }]}
          value={(formData as any)[key]}
          onChangeText={(t) => updateForm(key, t)}
          keyboardType={opts?.keyboard}
          autoCapitalize={opts?.caps}
          multiline={opts?.multiline}
          maxLength={opts?.maxLen}
        />
      </View>
      {errors[key] ? <Text style={s.errText}>{errors[key]}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <View style={{ flex: 1 }}>

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1C1C2E" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Complete Your Profile</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Progress */}
      <StepIndicator current={0} />

      <KeyboardAwareScrollView 
        style={{ flex: 1, backgroundColor: '#F8FAFC' }}
        contentContainerStyle={s.scroll} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={100}
      >
        {/* ── Personal Info ── */}
        <View style={s.sectionDivider}>
          <Ionicons name="person" size={14} color={BRAND} />
          <Text style={s.sectionLabel}>Personal Information</Text>
        </View>

        {renderInput('Full Name', 'fullName', 'Enter your full name', 'person-outline', { required: true })}
        {renderInput('Email', 'email', 'your.email@example.com', 'mail-outline', { keyboard: 'email-address', caps: 'none' })}
        {renderInput('Address', 'address', 'Enter your full address', 'home-outline', { required: true, multiline: true })}

        {/* City & State */}
        <View style={s.fieldWrap}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>City <Text style={s.req}>*</Text></Text>
              <TouchableOpacity 
                style={[s.inputRow, errors.city && s.inputRowErr]} 
                onPress={() => setShowCitySearch(true)}
                activeOpacity={0.7}
              >
                <Ionicons name="location-outline" size={16} color={errors.city ? '#EF4444' : '#94A3B8'} style={{ marginRight: 10 }} />
                <Text style={[s.input, { paddingVertical: 0 }, !formData.city && { color: '#CBD5E1' }]} numberOfLines={1}>
                  {formData.city || 'Select city'}
                </Text>
                <Ionicons name="chevron-down" size={16} color="#94A3B8" />
              </TouchableOpacity>
              {errors.city ? <Text style={s.errText}>{errors.city}</Text> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>State <Text style={s.req}>*</Text></Text>
              <View style={[s.inputRow, { backgroundColor: '#F1F5F9' }]}>
                <Ionicons name="map-outline" size={16} color="#94A3B8" style={{ marginRight: 10 }} />
                <Text style={[s.input, { paddingVertical: 0 }, !formData.state && { color: '#CBD5E1' }]} numberOfLines={1}>
                  {formData.state || 'Auto-filled'}
                </Text>
              </View>
              {errors.state ? <Text style={s.errText}>{errors.state}</Text> : null}
            </View>
          </View>
        </View>

        {/* ── Vehicle Details ── */}
        <View style={s.sectionDivider}>
          <Ionicons name="car-sport" size={14} color={BRAND} />
          <Text style={s.sectionLabel}>Vehicle Details</Text>
        </View>

        {/* Vehicle Type Chips */}
        <View style={s.fieldWrap}>
          <Text style={s.label}>Vehicle Type <Text style={s.req}>*</Text></Text>
          <View style={s.chipRow}>
            {vehicleTypes.map((vt) => {
              const active = formData.vehicleType === vt.label || 
                (vt.label === 'EV' && formData.vehicleType === 'EV (Electric Vehicle)');
              return (
                <TouchableOpacity
                  key={vt.label}
                  style={[s.chip, active && s.chipActive]}
                  onPress={() => updateForm('vehicleType', vt.label === 'EV' ? 'EV (Electric Vehicle)' : vt.label)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={vt.icon as any} size={16} color={active ? BRAND : '#94A3B8'} />
                  <Text style={[s.chipText, active && s.chipTextActive]}>{vt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {renderInput('Vehicle Model', 'vehicleModel', 'e.g., Honda Activa', 'car-outline')}
        {renderInput('Vehicle Number', 'vehicleNumber', 'e.g., MH12AB1234', 'document-text-outline', { required: true, caps: 'characters' })}

        {/* ── Identity ── */}
        <View style={s.sectionDivider}>
          <Ionicons name="shield-checkmark" size={14} color={BRAND} />
          <Text style={s.sectionLabel}>Identity Verification</Text>
        </View>

        {renderInput('PAN Number', 'panNumber', 'ABCDE1234F', 'card-outline', { required: true, caps: 'characters' })}
        {renderInput('Aadhar Number', 'aadharNumber', '1234 5678 9012', 'finger-print-outline', { required: true, keyboard: 'number-pad', maxLen: 12 })}
      </KeyboardAwareScrollView>

      {/* City Search Modal */}
      <Modal visible={showCitySearch} animationType="slide">
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
          <View style={s.searchHeader}>
            <TouchableOpacity onPress={() => setShowCitySearch(false)} style={s.searchBackBtn}>
              <Ionicons name="arrow-back" size={22} color="#1C1C2E" />
            </TouchableOpacity>
            <View style={s.searchBarWrap}>
              <Ionicons name="search" size={16} color="#94A3B8" />
              <TextInput
                autoFocus
                placeholder="Search for your city..."
                placeholderTextColor="#CBD5E1"
                style={s.searchBarInput}
                value={citySearchQuery}
                onChangeText={handleCitySearch}
              />
            </View>
            {searchLoading && <ActivityIndicator size="small" color={BRAND} style={{ marginLeft: 8 }} />}
          </View>

          <ScrollView style={{ paddingHorizontal: 16 }} keyboardShouldPersistTaps="always">
            {predictions.map((item, index) => (
              <TouchableOpacity 
                key={index} 
                style={s.predItem}
                onPress={() => selectCity(item)}
              >
                <View style={s.predIcon}>
                  <Ionicons name="location" size={16} color={BRAND} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.predMain}>{item.structured_formatting.main_text}</Text>
                  <Text style={s.predSub}>{item.structured_formatting.secondary_text}</Text>
                </View>
              </TouchableOpacity>
            ))}
            {!searchLoading && citySearchQuery.length > 1 && predictions.length === 0 && (
              <View style={{ alignItems: 'center', marginTop: 60 }}>
                <Ionicons name="location-outline" size={44} color="#E2E8F0" />
                <Text style={{ color: '#64748B', fontSize: 15, fontWeight: '600', marginTop: 12 }}>No cities found</Text>
                <Text style={{ color: '#94A3B8', fontSize: 13, marginTop: 4 }}>Try a different spelling</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    
      {/* Footer — fixed at bottom */}
      <View style={[s.footer, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 28 }]}>
        <TouchableOpacity style={s.continueBtn} onPress={handleContinue} activeOpacity={0.85}>
          <Text style={s.continueTxt}>Continue</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 6 }} />
        </TouchableOpacity>
      </View>
      </View>
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#1C1C2E' },
  scroll: { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 8 },

  // Section dividers
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 6,
    marginBottom: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionLabel: { fontSize: 14, fontWeight: '800', color: '#1C1C2E' },

  // Fields
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: '#475569', marginBottom: 6 },
  req: { color: '#EF4444' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  inputRowErr: { borderColor: '#FCA5A5', backgroundColor: '#FFF5F5' },
  input: { flex: 1, fontSize: 15, color: '#1C1C2E', fontWeight: '500' },
  errText: { color: '#EF4444', fontSize: 11, marginTop: 4, marginLeft: 2, fontWeight: '600' },

  // Vehicle chips
  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: 12, borderWidth: 1.5, borderColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  chipActive: { borderColor: BRAND, backgroundColor: '#FFF7ED' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  chipTextActive: { color: BRAND, fontWeight: '700' },

  // Footer
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  continueBtn: {
    backgroundColor: BRAND,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 15, borderRadius: 14,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8,
    elevation: 4,
  },
  continueTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },

  // City Search Modal
  searchHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    backgroundColor: '#fff',
  },
  searchBackBtn: { padding: 6, marginRight: 10 },
  searchBarWrap: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 10,
    paddingHorizontal: 12, height: 40, gap: 8,
  },
  searchBarInput: { flex: 1, fontSize: 15, color: '#1C1C2E', fontWeight: '500' },
  predItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  predIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#FFF7ED', justifyContent: 'center', alignItems: 'center',
  },
  predMain: { fontSize: 15, fontWeight: '700', color: '#1C1C2E' },
  predSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
});

export default RegistrationScreen;
