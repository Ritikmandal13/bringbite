import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Colors } from '@/constants/colors';
import { Eye, EyeOff } from 'lucide-react-native';

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: any;
  secure?: boolean;
  showEye?: boolean;
  onToggleEye?: () => void;
  keyboard?: any;
  multiline?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  error?: string;
}

export const RegistrationField = ({ 
  label, value, onChange, placeholder, icon: Icon, 
  secure, showEye, onToggleEye, keyboard, multiline,
  autoCapitalize, maxLength, error
}: FieldProps) => {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, !!error && styles.inputWrapperError]}>
        {Icon && <Icon size={18} color={error ? Colors.error : Colors.textMuted} style={styles.icon} />}
        <TextInput
          style={[styles.input, multiline && styles.textarea]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={Colors.slate400}
          secureTextEntry={secure && !showEye}
          keyboardType={keyboard || 'default'}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
        />
        {secure && (
          <TouchableOpacity onPress={onToggleEye} style={styles.eyeBtn}>
            {showEye ? <EyeOff size={18} color={error ? Colors.error : Colors.slate500} /> : <Eye size={18} color={error ? Colors.error : Colors.slate500} />}
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontSize: 10, fontWeight: '800', color: Colors.slate500, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.slate50, borderRadius: 16, borderWidth: 1, borderColor: Colors.slate200 },
  inputWrapperError: { borderColor: Colors.error, backgroundColor: 'rgba(255, 68, 68, 0.02)' },
  icon: { marginLeft: 14, marginTop: Platform.OS === 'android' ? 2 : 0 },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 14, fontSize: 14, color: Colors.slate900, fontWeight: '600' },
  textarea: { height: 80, textAlignVertical: 'top' },
  eyeBtn: { padding: 14 },
  errorText: { color: Colors.error, fontSize: 10, fontWeight: '600', marginTop: 4, marginLeft: 4 },
});
