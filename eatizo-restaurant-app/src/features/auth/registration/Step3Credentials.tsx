import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Colors } from '@/constants/colors';
import { RegistrationField } from './RegistrationField';
import { Step3Data } from '@/types/registration';
import { Lock, Phone, ArrowLeft, ShieldCheck, CheckCircle } from 'lucide-react-native';
import { step3Schema, Step3Input } from './schemas';

interface Props {
  data: Step3Data;
  onChange: (data: Step3Data) => void;
  onBack: () => void;
  onSubmit: (data: Step3Data) => void;
  isLoading: boolean;
}

export const Step3Credentials = ({ data, onChange, onBack, onSubmit, isLoading }: Props) => {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<Step3Input>({
    resolver: zodResolver(step3Schema),
    defaultValues: data,
  });

  const onFinalSubmit = (formData: Step3Input) => {
    onChange(formData as Step3Data);
    onSubmit(formData as Step3Data);
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <ShieldCheck size={14} color={Colors.textMuted} />
        <Text style={styles.sectionTitle}>Security & Credentials</Text>
      </View>

      <Controller
        control={control}
        name="phone"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Login Phone Number" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="+91 00000 00000" 
            keyboard="phone-pad"
            icon={Phone}
            error={errors.phone?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Create Password" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Min 8 characters" 
            secure 
            showEye={showPass} 
            onToggleEye={() => setShowPass(!showPass)}
            icon={Lock}
            autoCapitalize="none"
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Confirm Password" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Repeat password" 
            secure 
            showEye={showConfirm} 
            onToggleEye={() => setShowConfirm(!showConfirm)}
            icon={Lock}
            autoCapitalize="none"
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <View style={styles.infoCard}>
        <CheckCircle size={16} color={Colors.primary} />
        <Text style={styles.infoText}>By clicking submit, you agree to our Terms of Service and Privacy Policy.</Text>
      </View>

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ArrowLeft size={18} color={Colors.slate600} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit(onFinalSubmit)} disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.submitBtnText}>FINISH & SUBMIT</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.slate900, textTransform: 'uppercase', letterSpacing: 1 },
  infoCard: { flexDirection: 'row', gap: 10, backgroundColor: Colors.primaryFaint, padding: 16, borderRadius: 16, borderColor: Colors.primary + '20', borderWidth: 1, marginBottom: 24 },
  infoText: { flex: 1, fontSize: 11, color: Colors.slate600, lineHeight: 16 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  backBtn: { width: 56, height: 56, borderRadius: 16, borderColor: Colors.slate200, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white },
  submitBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  submitBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1 },
});
