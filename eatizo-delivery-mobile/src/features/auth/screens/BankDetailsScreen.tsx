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
  StatusBar,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Landmark, Hash } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { bankDetailsSchema } from '../../../validation/schemas';

const BRAND = '#E8500A';

const STEPS = ['Profile Info', 'Bank Details', 'Documents'];

// ─── Progress Indicator (3 steps) ─────────────────────────────────────────────

const StepIndicator = ({ current }: { current: 0 | 1 | 2 }) => (
  <View style={stepStyles.row}>
    {STEPS.map((label, i) => {
      const isCompleted = i < current;
      const isCurrent = i === current;
      return (
        <React.Fragment key={label}>
          <View style={stepStyles.item}>
            <View style={[stepStyles.circle, (isCompleted || isCurrent) && stepStyles.circleActive]}>
              {isCompleted ? (
                <Ionicons name="checkmark" size={13} color="#fff" />
              ) : (
                <Text style={[stepStyles.num, isCurrent && stepStyles.numActive]}>{i + 1}</Text>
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

const BankDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const params = route.params as any;
  const profileFormData = params?.formData;
  const phone = params?.phone || '';
  
  // Pre-populate from previous step or existing bank data when navigating back
  const existingBankData = params?.bankDetails;

  const [formData, setFormData] = useState({
    accountHolderName: existingBankData?.accountHolderName || profileFormData?.fullName || '',
    bankName: existingBankData?.bankName || '',
    accountNumber: existingBankData?.accountNumber || '',
    confirmAccountNumber: existingBankData?.confirmAccountNumber || '',
    ifscCode: existingBankData?.ifscCode || '',
    accountType: existingBankData?.accountType || 'Savings',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAccountNumber, setShowAccountNumber] = useState(false);

  const accountTypes = [
    { label: 'Savings', icon: 'wallet-outline' },
    { label: 'Current', icon: 'briefcase-outline' },
  ];

  const updateForm = (key: string, value: string) => {
    setFormData((prev) => {
      const newData = { ...prev, [key]: value };
      
      // Auto-uppercase IFSC
      if (key === 'ifscCode') {
        newData.ifscCode = value.toUpperCase();
      }

      const result = bankDetailsSchema.safeParse(newData);
      setErrors(prevErr => {
        const nextErr = { ...prevErr };
        if (!result.success) {
          const issue = result.error.issues.find(i => i.path[0] === key);
          const val = newData[key as keyof typeof newData];
          if (issue && val && val.length > 0) {
            nextErr[key] = issue.message;
          } else {
            nextErr[key] = '';
          }
          // Also check confirmAccountNumber cross-validation
          if (key === 'accountNumber' || key === 'confirmAccountNumber') {
            const confirmIssue = result.error.issues.find(i => i.path[0] === 'confirmAccountNumber');
            if (confirmIssue && newData.confirmAccountNumber.length > 0) {
              nextErr['confirmAccountNumber'] = confirmIssue.message;
            } else if (!confirmIssue) {
              nextErr['confirmAccountNumber'] = '';
            }
          }
        } else {
          nextErr[key] = '';
          if (key === 'accountNumber' || key === 'confirmAccountNumber') {
            nextErr['confirmAccountNumber'] = '';
          }
        }
        return nextErr;
      });
      return newData;
    });
  };

  const isFormValid = () => {
    const result = bankDetailsSchema.safeParse(formData);
    return result.success;
  };

  const handleContinue = () => {
    const result = bankDetailsSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }
    // Navigate to Documents with both profile + bank data
    (navigation as any).navigate('DocumentUpload', { 
      formData: profileFormData,
      bankDetails: {
        accountHolderName: formData.accountHolderName,
        bankName: formData.bankName,
        accountNumber: formData.accountNumber,
        confirmAccountNumber: formData.confirmAccountNumber,
        ifscCode: formData.ifscCode,
        accountType: formData.accountType,
      },
      phone,
    });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  // ── Render helpers ──────────────────────────────────────────────────────────

  const renderInput = (
    label: string, 
    key: string, 
    placeholder: string, 
    icon: string | ((color: string) => React.ReactNode), 
    opts?: { 
      required?: boolean; 
      keyboard?: any; 
      caps?: any; 
      maxLen?: number; 
      secureToggle?: boolean;
    }
  ) => {
    const iconColor = errors[key] ? '#EF4444' : '#94A3B8';
    return (
    <View style={s.fieldWrap}>
      <Text style={s.label}>{label} {opts?.required && <Text style={s.req}>*</Text>}</Text>
      <View style={[s.inputRow, errors[key] && s.inputRowErr]}>
        {typeof icon === 'string' ? (
          <Ionicons name={icon as any} size={16} color={iconColor} style={{ marginRight: 10 }} />
        ) : (
          <View style={{ marginRight: 10 }}>{icon(iconColor)}</View>
        )}
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#CBD5E1"
          style={s.input}
          value={(formData as any)[key]}
          onChangeText={(t) => updateForm(key, t)}
          keyboardType={opts?.keyboard}
          autoCapitalize={opts?.caps}
          maxLength={opts?.maxLen}
          secureTextEntry={opts?.secureToggle ? !showAccountNumber : false}
        />
        {opts?.secureToggle && (
          <TouchableOpacity onPress={() => setShowAccountNumber(!showAccountNumber)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name={showAccountNumber ? 'eye-outline' : 'eye-off-outline'} size={18} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>
      {errors[key] ? <Text style={s.errText}>{errors[key]}</Text> : null}
    </View>
  );
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <View style={{ flex: 1 }}>

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={handleBack} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1C1C2E" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Complete Your Profile</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Progress */}
      <StepIndicator current={1} />

      <KeyboardAwareScrollView 
        style={{ flex: 1, backgroundColor: '#F8FAFC' }}
        contentContainerStyle={s.scroll} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={100}
      >
        {/* ── Bank Details Section ── */}
        <View style={s.sectionDivider}>
          <Landmark size={14} color={BRAND} />
          <Text style={s.sectionLabel}>Bank Details</Text>
        </View>

        {renderInput('Account Holder Name', 'accountHolderName', 'Enter account holder name', 'person-outline', { required: true })}
        {renderInput('Bank Name', 'bankName', 'e.g., State Bank of India', 'business-outline', { required: true })}
        {renderInput('Account Number', 'accountNumber', 'Enter account number', 'keypad-outline', { required: true, keyboard: 'number-pad', maxLen: 18, secureToggle: true })}
        {renderInput('Confirm Account Number', 'confirmAccountNumber', 'Re-enter account number', 'keypad-outline', { required: true, keyboard: 'number-pad', maxLen: 18 })}
        {renderInput('IFSC Code', 'ifscCode', 'e.g., SBIN0001234', (color) => <Hash size={16} color={color} />, { required: true, caps: 'characters', maxLen: 11 })}

        {/* Account Type Selector */}
        <View style={s.fieldWrap}>
          <Text style={s.label}>Account Type <Text style={s.req}>*</Text></Text>
          <View style={s.chipRow}>
            {accountTypes.map((at) => {
              const active = formData.accountType === at.label;
              return (
                <TouchableOpacity
                  key={at.label}
                  style={[s.chip, active && s.chipActive]}
                  onPress={() => updateForm('accountType', at.label)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={at.icon as any} size={16} color={active ? BRAND : '#94A3B8'} />
                  <Text style={[s.chipText, active && s.chipTextActive]}>{at.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Security Info Note */}
        <View style={s.infoNote}>
          <Ionicons name="lock-closed" size={14} color="#94A3B8" style={{ marginRight: 6, marginTop: 1 }} />
          <Text style={s.infoNoteText}>
            Your bank details are encrypted and stored securely. Used only for earnings withdrawal.
          </Text>
        </View>

      </KeyboardAwareScrollView>

      {/* Footer — fixed at bottom */}
      <View style={[s.footer, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 28 }]}>
        <TouchableOpacity 
          style={[s.continueBtn, !isFormValid() && s.continueBtnDisabled]} 
          onPress={handleContinue} 
          activeOpacity={0.85}
          disabled={!isFormValid()}
        >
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

  // Account type chips (same style as Vehicle Type in Step 1)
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

  // Info note
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  infoNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
    lineHeight: 17,
  },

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
  continueBtnDisabled: { backgroundColor: '#94A3B8', shadowOpacity: 0 },
  continueTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default BankDetailsScreen;
