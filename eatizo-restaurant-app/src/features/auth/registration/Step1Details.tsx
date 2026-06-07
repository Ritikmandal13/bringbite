import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Colors } from '@/constants/colors';
import { RegistrationField } from './RegistrationField';
import { Step1Data } from '@/types/registration';
import { Store, ChefHat, User, Mail, Phone, MapPin } from 'lucide-react-native';
import { step1Schema, Step1Input } from './schemas';

interface Props {
  data: Step1Data;
  onChange: (data: Step1Data) => void;
  onNext: () => void;
}

export const Step1Details = ({ data, onChange, onNext }: Props) => {
  const { control, handleSubmit, formState: { errors }, watch } = useForm<Step1Input>({
    resolver: zodResolver(step1Schema),
    defaultValues: data,
  });

  const partnerType = watch('partnerType');

  const onSubmit = (formData: Step1Input) => {
    onChange(formData as Step1Data);
    onNext();
  };

  return (
    <View style={styles.container}>
      {/* Partner Type Selector */}
      <Controller
        control={control}
        name="partnerType"
        render={({ field: { onChange: onTypeChange, value } }) => (
          <View style={styles.typeRow}>
            <TouchableOpacity 
              style={[styles.typeBtn, value === 'RESTAURANT' && styles.typeBtnActive]} 
              onPress={() => onTypeChange('RESTAURANT')}
            >
              <Store size={18} color={value === 'RESTAURANT' ? Colors.primary : Colors.textMuted} />
              <Text style={[styles.typeBtnText, value === 'RESTAURANT' && styles.typeBtnTextActive]}>RESTAURANT</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.typeBtn, value === 'TIFFIN' && styles.typeBtnActive]} 
              onPress={() => onTypeChange('TIFFIN')}
            >
              <ChefHat size={18} color={value === 'TIFFIN' ? Colors.primary : Colors.textMuted} />
              <Text style={[styles.typeBtnText, value === 'TIFFIN' && styles.typeBtnTextActive]}>TIFFIN SERVICE</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Controller
        control={control}
        name="restaurantName"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Business Name" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="e.g. Spice Kitchen" 
            icon={Store}
            error={errors.restaurantName?.message}
          />
        )}
      />

      <View style={styles.sectionHeader}>
        <User size={14} color={Colors.textMuted} />
        <Text style={styles.sectionTitle}>Owner Details</Text>
      </View>

      <Controller
        control={control}
        name="ownerName"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Owner Full Name" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Name as per PAN" 
            icon={User}
            error={errors.ownerName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="ownerEmail"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Email Address" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="business@gmail.com" 
            keyboard="email-address"
            icon={Mail}
            autoCapitalize="none"
            error={errors.ownerEmail?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="ownerPhone"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Owner Phone" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="+91 00000 00000" 
            keyboard="phone-pad"
            icon={Phone}
            error={errors.ownerPhone?.message}
          />
        )}
      />

      <View style={styles.sectionHeader}>
        <MapPin size={14} color={Colors.textMuted} />
        <Text style={styles.sectionTitle}>Business Location</Text>
      </View>

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Controller
            control={control}
            name="city"
            render={({ field: { onChange: onFieldChange, value } }) => (
              <RegistrationField 
                label="City" 
                value={value} 
                onChange={onFieldChange} 
                placeholder="City" 
                icon={MapPin}
                error={errors.city?.message}
              />
            )}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Controller
            control={control}
            name="pincode"
            render={({ field: { onChange: onFieldChange, value } }) => (
              <RegistrationField 
                label="Pincode" 
                value={value} 
                onChange={onFieldChange} 
                placeholder="6-digit" 
                keyboard="numeric"
                icon={MapPin}
                maxLength={6}
                error={errors.pincode?.message}
              />
            )}
          />
        </View>
      </View>

      <Controller
        control={control}
        name="area"
        render={({ field: { onChange: onFieldChange, value } }) => (
          <RegistrationField 
            label="Full Address (Area/Street)" 
            value={value} 
            onChange={onFieldChange} 
            placeholder="Shop No, Area, Landmark" 
            icon={MapPin}
            multiline
            error={errors.area?.message}
          />
        )}
      />

      <TouchableOpacity style={styles.nextBtn} onPress={handleSubmit(onSubmit)}>
        <Text style={styles.nextBtnText}>CONTINUE TO DOCUMENTS</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 20 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 16, borderWidth: 1.5, borderColor: Colors.slate200, backgroundColor: Colors.white },
  typeBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryFaint },
  typeBtnText: { fontSize: 11, fontWeight: '700', color: Colors.textMuted, letterSpacing: 0.5 },
  typeBtnTextActive: { color: Colors.primary },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: Colors.slate900, textTransform: 'uppercase', letterSpacing: 1 },
  row: { flexDirection: 'row' },
  nextBtn: { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 12, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  nextBtnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1 },
});
