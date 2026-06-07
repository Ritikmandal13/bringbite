import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Colors } from '@/constants/colors';
import { RegistrationField } from './RegistrationField';
import { Step2Data } from '@/types/registration';
import { FileText, CreditCard, Landmark, ArrowLeft } from 'lucide-react-native';
import { step2Schema, Step2Input } from './schemas';

interface Props {
  data: Step2Data;
  onChange: (data: Step2Data) => void;
  onNext: () => void;
  onBack: () => void;
}

export const Step2Documents = ({ data, onChange, onNext, onBack }: Props) => {
  const { control, handleSubmit, formState: { errors } } = useForm<Step2Input>({
    resolver: zodResolver(step2Schema),
    defaultValues: data,
  });

  const onSubmit = (formData: Step2Input) => {
    onChange(formData as Step2Data);
    onNext();
  };

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <FileText size={14} color={Colors.textMuted} />
        <Text style={styles.sectionTitle}>KYC & Legal Documents</Text>
      </View>

      <Controller
        control={control}
        name="panNumber"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="PAN Card Number" 
            value={value} 
            onChange={(v) => onFieldChange(v.toUpperCase())} 
            placeholder="ABCDE1234F" 
            icon={FileText}
            autoCapitalize="characters"
            error={errors.panNumber?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="fssaiNumber"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="FSSAI License Number" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="14-digit number" 
            keyboard="numeric"
            icon={FileText}
            error={errors.fssaiNumber?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="gstNumber"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="GST Number (Optional)" 
            value={value || ''} 
            onChange={(v) => onFieldChange(v.toUpperCase())} 
            placeholder="15-digit GSTIN" 
            icon={FileText}
            autoCapitalize="characters"
            error={errors.gstNumber?.message}
          />
        )}
      />

      <View style={styles.sectionHeader}>
        <Landmark size={14} color={Colors.textMuted} />
        <Text style={styles.sectionTitle}>Bank Account Details</Text>
      </View>

      <Controller
        control={control}
        name="accountHolder"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Account Holder Name" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="As per bank records" 
            icon={Landmark}
            error={errors.accountHolder?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="accountNumber"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Account Number" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Enter your account number" 
            keyboard="numeric"
            icon={CreditCard}
            error={errors.accountNumber?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="reAccountNumber"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Re-enter Account Number" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Repeat account number" 
            keyboard="numeric"
            icon={CreditCard}
            error={errors.reAccountNumber?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="ifsc"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="IFSC Code" 
            value={value} 
            onChange={(v) => onFieldChange(v.toUpperCase())} 
            placeholder="SBIN0001234" 
            icon={Landmark}
            autoCapitalize="characters"
            error={errors.ifsc?.message}
          />
        )}
      />

      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ArrowLeft size={18} color={Colors.slate600} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={handleSubmit(onSubmit)}>
          <Text style={styles.nextBtnText}>CONTINUE TO SECURITY</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.slate900, textTransform: 'uppercase', letterSpacing: 1 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  backBtn: { width: 56, height: 56, borderRadius: 16, borderColor: Colors.slate200, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white },
  nextBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  nextBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1 },
});
