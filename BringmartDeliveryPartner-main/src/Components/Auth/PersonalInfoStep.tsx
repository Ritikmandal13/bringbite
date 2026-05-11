import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';

interface PersonalInfoStepProps {
  formData: {
    name: string;
    dateOfBirth: string;
    mobileNumber: string;
    email: string;
    fatherName: string;
    gender: string;
  };
  updateFormData: (field: keyof PersonalInfoStepProps['formData'], value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const PersonalInfoStep: React.FC<PersonalInfoStepProps> = ({
  formData,
  updateFormData,
  onValidationChange,
}) => {
  const { theme, isDark } = useTheme();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});

  // Allow selecting DOB from a reasonable past date up to (today - 18 years)
  const getMinDate = () => {
    return new Date(1900, 0, 1);
  };

  const getMaxDate = () => {
    const today = new Date();
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() - 18);
    return maxDate;
  };

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setSelectedDate(selectedDate);
      updateFormData('dateOfBirth', formatDate(selectedDate));
      setTouched(prev => ({ ...prev, dateOfBirth: true }));
      const err = getFieldError('dateOfBirth', formatDate(selectedDate));
      setErrors(prev => ({ ...prev, dateOfBirth: err }));
    }
  };

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email);
  };

  const validateMobile = (mobile: string) => {
    // Remove any spaces or special characters
    const cleanMobile = mobile.replace(/\D/g, '');
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(cleanMobile);
  };

  const validateName = (name: string) => {
    // Name should be at least 2 characters, only letters and spaces
    const nameRegex = /^[a-zA-Z\s]{2,}$/;
    return nameRegex.test(name.trim());
  };

  const validateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return false;
    
    // Parse the date string (DD/MM/YYYY format)
    const [day, month, year] = dateOfBirth.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    
    // Calculate age
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= 18;
  };

  const getFieldError = (field: string, value?: string): string => {
    switch (field) {
      case 'name': {
        const v = value !== undefined ? value : formData.name;
        if (!v || !v.trim()) return 'Name is required';
        if (!validateName(v)) return 'Name must be at least 2 characters and contain only letters';
        return '';
      }
      case 'dateOfBirth': {
        const v = value !== undefined ? value : formData.dateOfBirth;
        if (!v) return 'Date of birth is required';
        if (!validateAge(v)) return 'You must be at least 18 years old to register';
        return '';
      }
      case 'mobileNumber': {
        const v = value !== undefined ? value : formData.mobileNumber;
        if (!v || !v.trim()) return 'Mobile number is required';
        if (!validateMobile(v)) return 'Please enter a valid 10-digit mobile number starting with 6-9';
        return '';
      }
      case 'email': {
        const v = value !== undefined ? value : formData.email;
        if (!v || !v.trim()) return 'Email is required';
        if (!validateEmail(v)) return 'Please enter a valid email address';
        return '';
      }
      default:
        return '';
    }
  };

  const computeIsValid = (): boolean => {
    return (
      getFieldError('name') === '' &&
      getFieldError('dateOfBirth') === '' &&
      getFieldError('mobileNumber') === '' &&
      getFieldError('email') === ''
    );
  };

  // Keep overall validity updated for Continue button without showing errors by default
  React.useEffect(() => {
    onValidationChange?.(computeIsValid());
  }, [formData]);
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Personal Information</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>Please provide your personal details</Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Full Name <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            touched.name && errors.name && styles.inputError
          ]}
          value={formData.name || ''}
          onFocus={() => {
            setTouched(prev => ({ ...prev, name: true }));
            const err = getFieldError('name');
            setErrors(prev => ({ ...prev, name: err }));
          }}
          onChangeText={(text) => {
            updateFormData('name', text);
            if (touched.name) {
              const err = getFieldError('name', text);
              setErrors(prev => ({ ...prev, name: err }));
            }
          }}
          placeholder="Enter your full name"
          placeholderTextColor={theme.colors.onSurfaceVariant}
        />
        {touched.name && errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Date of Birth <Text style={styles.requiredText}>*</Text></Text>
        <TouchableOpacity
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline
            },
            errors.dateOfBirth && styles.inputError
          ]}
          onPress={() => {
            setTouched(prev => ({ ...prev, dateOfBirth: true }));
            setShowDatePicker(true);
          }}
        >
          <Text style={[
            styles.dateText,
            { color: theme.colors.onSurface },
            !formData.dateOfBirth && { color: theme.colors.onSurfaceVariant }
          ]}>
            {formData.dateOfBirth || 'DD/MM/YYYY'}
          </Text>
        </TouchableOpacity>
        {touched.dateOfBirth && errors.dateOfBirth && <Text style={styles.errorText}>{errors.dateOfBirth}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Mobile Number <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            touched.mobileNumber && errors.mobileNumber && styles.inputError
          ]}
          value={formData.mobileNumber || ''}
          onFocus={() => {
            setTouched(prev => ({ ...prev, mobileNumber: true }));
            const err = getFieldError('mobileNumber');
            setErrors(prev => ({ ...prev, mobileNumber: err }));
          }}
          onChangeText={(text) => {
            updateFormData('mobileNumber', text);
            if (touched.mobileNumber) {
              const err = getFieldError('mobileNumber', text);
              setErrors(prev => ({ ...prev, mobileNumber: err }));
            }
          }}
          placeholder="Enter mobile number"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          keyboardType="phone-pad"
        />
        {touched.mobileNumber && errors.mobileNumber && <Text style={styles.errorText}>{errors.mobileNumber}</Text>}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Email <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            touched.email && errors.email && styles.inputError
          ]}
          value={formData.email || ''}
          onFocus={() => {
            setTouched(prev => ({ ...prev, email: true }));
            const err = getFieldError('email');
            setErrors(prev => ({ ...prev, email: err }));
          }}
          onChangeText={(text) => {
            updateFormData('email', text);
            if (touched.email) {
              const err = getFieldError('email', text);
              setErrors(prev => ({ ...prev, email: err }));
            }
          }}
          placeholder="Enter email address"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          keyboardType="email-address"
        />
        {touched.email && errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
      </View>


      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Father's Name (Optional)</Text>
        <TextInput
          style={[
            styles.input,
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            }
          ]}
          value={formData.fatherName || ''}
          onChangeText={(text) => updateFormData('fatherName', text)}
          placeholder="Enter father's name"
          placeholderTextColor={theme.colors.onSurfaceVariant}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Gender (Optional)</Text>
        <View style={styles.genderContainer}>
          {['Male', 'Female', 'Other'].map((gender) => (
            <TouchableOpacity
              key={gender}
              style={[
                styles.genderButton,
                { 
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.outline
                },
                formData.gender === gender && [
                  styles.genderButtonActive,
                  { 
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary
                  }
                ]
              ]}
              onPress={() => updateFormData('gender', gender)}
            >
              <Text style={[
                styles.genderText,
                { color: theme.colors.onSurface },
                formData.gender === gender && [
                  styles.genderTextActive,
                  { color: theme.colors.onPrimary }
                ]
              ]}>
                {gender}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={getMinDate()}
          maximumDate={getMaxDate()}
          accentColor={theme.colors.primary}
          themeVariant={isDark ? "dark" : "light"}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,  
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.body.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  stepSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['lg']),
  },
  requiredText: {
    color: COLORS.red500,
  },
  inputGroup: {
    marginBottom: verticalScale(SPACING.xs),
  },
  inputLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '400',
    marginBottom: verticalScale(SPACING.sm),
  },
  input: {
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    borderWidth: 1,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',    
  },
  genderButton: {
    flex: 1,    
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.sm),
    alignItems: 'center',
    marginHorizontal: scale(2),
    borderWidth: 1,
  },
  genderButtonActive: {
    // backgroundColor and borderColor will be set dynamically
  },
  genderText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '500',
  },
  genderTextActive: {
    // color will be set dynamically
  },
  dateText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  placeholderText: {
    // color will be set dynamically
  },
  inputError: {
    borderColor: '#EF4444',
    borderWidth: 1,
  },
  errorText: {
    color: '#EF4444',
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
    marginLeft: scale(SPACING.xs),
  },
});

export default PersonalInfoStep;
