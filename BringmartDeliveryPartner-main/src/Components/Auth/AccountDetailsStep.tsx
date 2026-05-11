import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';
import { useToast } from '../../Components';
import CustomButton from '../Buttons/CustomButton';
import api from '../../Api/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AccountDetailsStepProps {
  formData: {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
  };
  updateFormData: (field: keyof AccountDetailsStepProps['formData'], value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const AccountDetailsStep: React.FC<AccountDetailsStepProps> = ({
  formData,
  updateFormData,
  onValidationChange,
}) => {
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [focusedFields, setFocusedFields] = useState<{[key: string]: boolean}>({});
  const [touchedFields, setTouchedFields] = useState<{[key: string]: boolean}>({});
  const [verifying, setVerifying] = useState(false);
  const [verifiedAccountName, setVerifiedAccountName] = useState<string>('');
  const [isVerified, setIsVerified] = useState(false);
  const { theme, isDark } = useTheme();
  const { showToast } = useToast();

  // Validation functions
  const validateBankName = (name: string) => {
    // Bank name should be at least 2 characters
    return name.trim().length >= 2;
  };

  const validateAccountNumber = (accountNumber: string) => {
    // Account number should be 9-18 digits
    const accountRegex = /^\d{9,18}$/;
    return accountRegex.test(accountNumber);
  };

  const validateIFSC = (ifsc: string) => {
    // IFSC code should be 11 characters: 4 letters + 7 alphanumeric
    const ifscRegex = /^[A-Z]{4}[0-9A-Z]{7}$/;
    return ifscRegex.test(ifsc);
  };

  // Use ref to avoid dependency issues
  const onValidationChangeRef = useRef(onValidationChange);
  onValidationChangeRef.current = onValidationChange;

  const validateField = (fieldName: string, value: string): string => {
    switch (fieldName) {
      case 'bankName':
        if (!value || !value.trim()) {
          return 'Bank name is required';
        } else if (!validateBankName(value)) {
          return 'Bank name must be at least 2 characters';
        }
        return '';
      
      case 'accountNumber':
        if (!value || !value.trim()) {
          return 'Account number is required';
        } else if (!validateAccountNumber(value)) {
          return 'Account number must be 9-18 digits';
        }
        return '';
      
      case 'ifscCode':
        if (!value || !value.trim()) {
          return 'IFSC code is required';
        } else if (!validateIFSC(value)) {
          return 'Please enter a valid IFSC code (e.g., SBIN0001234)';
        }
        return '';
      
      case 'accountHolderName':
        if (!value || !value.trim()) {
          return 'Account holder name is required';
        }
        return '';
      
      default:
        return '';
    }
  };

  const validateFormWithData = (dataToValidate: typeof formData) => {
    const newErrors: {[key: string]: string} = {};
    let isValid = true;

    // Bank Name validation
    const bankNameError = validateField('bankName', dataToValidate.bankName || '');
    if (bankNameError) {
      newErrors.bankName = bankNameError;
      isValid = false;
    }

    // Account Number validation
    const accountNumberError = validateField('accountNumber', dataToValidate.accountNumber || '');
    if (accountNumberError) {
      newErrors.accountNumber = accountNumberError;
      isValid = false;
    }

    // IFSC Code validation
    const ifscCodeError = validateField('ifscCode', dataToValidate.ifscCode || '');
    if (ifscCodeError) {
      newErrors.ifscCode = ifscCodeError;
      isValid = false;
    }

    // Account Holder Name validation
    const accountHolderNameError = validateField('accountHolderName', dataToValidate.accountHolderName || '');
    if (accountHolderNameError) {
      newErrors.accountHolderName = accountHolderNameError;
      isValid = false;
    }

    setErrors(newErrors);
    
    // Call validation callback
  
    if (onValidationChangeRef.current) {
      onValidationChangeRef.current(isValid);
    }
    if (onValidationChange) {
      onValidationChange(isValid);
    }
    
   
    return isValid;
  };

  const validateForm = () => {
    return validateFormWithData(formData);
  };

  const handleFieldFocus = (fieldName: string) => {
    setFocusedFields(prev => ({ ...prev, [fieldName]: true }));
    // Validate the field when it gets focus (if it has a value or has been touched)
    const fieldValue = formData[fieldName as keyof typeof formData] || '';
    if (touchedFields[fieldName] || fieldValue) {
      const error = validateField(fieldName, fieldValue);
      setErrors(prev => {
        const newErrors = { ...prev };
        if (error) {
          newErrors[fieldName] = error;
        } else {
          delete newErrors[fieldName];
        }
        return newErrors;
      });
    }
  };

  const handleFieldBlur = (fieldName: string) => {
    setFocusedFields(prev => ({ ...prev, [fieldName]: false }));
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
    // Validate on blur
    const fieldValue = formData[fieldName as keyof typeof formData] || '';
    const error = validateField(fieldName, fieldValue);
    setErrors(prev => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[fieldName] = error;
      } else {
        delete newErrors[fieldName];
      }
      return newErrors;
    });
    validateForm();
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    updateFormData(fieldName as keyof AccountDetailsStepProps['formData'], value);
    // Mark as touched
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
    
    // Only validate if field has been focused or touched
    if (focusedFields[fieldName] || touchedFields[fieldName]) {
      const error = validateField(fieldName, value);
      setErrors(prev => {
        const newErrors = { ...prev };
        if (error) {
          newErrors[fieldName] = error;
        } else {
          delete newErrors[fieldName];
        }
        return newErrors;
      });
    }
  };

  const handleVerifyAccount = async () => {
    // Validate account number and IFSC before verification
    if (!formData.accountNumber || !formData.accountNumber.trim()) {
      showToast('Please enter account number', 'error');
      return;
    }
    if (!validateAccountNumber(formData.accountNumber)) {
      showToast('Please enter a valid account number (9-18 digits)', 'error');
      return;
    }
    if (!formData.ifscCode || !formData.ifscCode.trim()) {
      showToast('Please enter IFSC code', 'error');
      return;
    }
    if (!validateIFSC(formData.ifscCode)) {
      showToast('Please enter a valid IFSC code', 'error');
      return;
    }

    setVerifying(true);
    
    try {
      // Step 1: Create bank verification task
      showToast('Verifying bank account...', 'info');
      const createTaskResponse = await api.deliveryAPI.createBankTask(
        formData.accountNumber,
        formData.ifscCode.toUpperCase(),
        true // nf_verification
      );
      
      if (createTaskResponse.status !== 'success' || !createTaskResponse.data?.request_id) {
        throw new Error(createTaskResponse.message || 'Failed to create bank verification task');
      }

      const requestId = createTaskResponse.data.request_id;
     

      // Step 2: Poll for task result until completed (max 10 attempts, 3 seconds interval)
      let taskData = null;
      let getTaskResponse = null;
      let attempts = 0;
      const maxAttempts = 10;
      const pollInterval = 3000; // 3 seconds

      while (attempts < maxAttempts) {
        // Wait before polling (wait 3 seconds before each attempt)
        await new Promise<void>(resolve => setTimeout(() => resolve(), pollInterval));
        
        attempts++;
        
        
        getTaskResponse = await api.deliveryAPI.getBankTask(requestId);
        
        if (getTaskResponse.status !== 'success' || !getTaskResponse.data || getTaskResponse.data.length === 0) {
          throw new Error(getTaskResponse.message || 'Failed to get bank verification result');
        }

        taskData = getTaskResponse.data[0];
      

        // If task is completed, break the loop
        if (taskData.status === 'completed') {          
          break;
        }

        // If task failed, throw error
        if (taskData.status === 'failed' || taskData.status === 'error') {
          throw new Error('Bank verification task failed');
        }

        // If still in progress, continue polling
        if (taskData.status === 'in_progress' || taskData.status === 'processing' || taskData.status === 'pending') {
          if (attempts < maxAttempts) {
            showToast(`Verifying account... (${attempts}/${maxAttempts})`, 'info');
            // Continue to next iteration
          } else {
            throw new Error('Bank verification is taking too long. Please try again later.');
          }
        }
      }

      if (!taskData || !getTaskResponse) {
        throw new Error('Failed to get bank verification result');
      }
      
      // Store response in local storage
      try {
        await AsyncStorage.setItem('bank_verification_response', JSON.stringify(getTaskResponse));
   
      } catch (storageError) {
       return storageError;
      }

      // Check if task is completed
      if (taskData.status === 'completed' && taskData.result) {
        const result = taskData.result;
        const accountStatus = result.status || '';
        const nameAtBank = result.name_at_bank || '';
        
        // Check if account is valid
        if (accountStatus === 'id_found' && nameAtBank) {
          // Account is valid - set verified account name
          setVerifiedAccountName(nameAtBank);
          setIsVerified(true);
          
          // Mark account holder name as touched to ensure validation runs
          setTouchedFields(prev => ({ ...prev, accountHolderName: true }));
          
          // Update form data first - this will trigger useEffect which will validate
          updateFormData('accountHolderName', nameAtBank);
          
          // Also explicitly trigger validation after a short delay
          setTimeout(() => {
            // Force validation with current formData + new accountHolderName
            const updatedFormData = {
              bankName: formData.bankName || '',
              accountNumber: formData.accountNumber || '',
              ifscCode: formData.ifscCode || '',
              accountHolderName: nameAtBank,
            };            
        
            const validationResult = validateFormWithData(updatedFormData);           
            
            
            // Call both the ref and the prop directly to ensure it works
            if (onValidationChangeRef.current) {
              onValidationChangeRef.current(validationResult);
            }
            
            // Also call the prop directly if it exists
            if (onValidationChange) {
              onValidationChange(validationResult);
            }           
            
          }, 250);
          
          setVerifying(false);
          showToast('Bank account verified successfully!', 'success');
        } else {
          // Account is not valid
          showToast('Please enter a valid bank account number and IFSC code.', 'error');
          setVerifying(false);
        }
      } else {
        // Task failed or invalid
        showToast('Bank verification failed. Please check your account details.', 'error');
        setVerifying(false);
      }
    } catch (error: any) {
      showToast('Error verifying bank account', 'error');
      showToast(error?.message || 'Failed to verify bank account. Please check your account details.', 'error');
      setVerifying(false);
    }
  };

  // Validate form whenever formData or verification status changes
  useEffect(() => {
    validateForm();
  }, [formData.bankName, formData.accountNumber, formData.ifscCode, formData.accountHolderName, isVerified]);

  // Special effect to ensure validation runs after verification
  useEffect(() => {
    if (isVerified && formData.accountHolderName) {  
      
      // Small delay to ensure all state updates are complete
      const timer = setTimeout(() => {
        const isValid = validateForm();

        
        // Explicitly call the callback with validation result
        if (onValidationChangeRef.current) {         
          onValidationChangeRef.current(isValid);
        }
        if (onValidationChange) {
         
          onValidationChange(isValid);
        }
      }, 150);
      
      return () => clearTimeout(timer);
    }
  }, [isVerified, formData.accountHolderName]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Account Details</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>Please provide your bank account details for payments</Text>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Bank Name <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            (focusedFields.bankName || touchedFields.bankName) && errors.bankName && styles.inputError
          ]}
          value={formData.bankName || ''}
          onChangeText={(text) => handleFieldChange('bankName', text)}
          onFocus={() => handleFieldFocus('bankName')}
          onBlur={() => handleFieldBlur('bankName')}
          placeholder="Enter bank name"
          placeholderTextColor={theme.colors.onSurfaceVariant}
        />
        {(focusedFields.bankName || touchedFields.bankName) && errors.bankName && (
          <Text style={styles.errorText}>{errors.bankName}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Account Number <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            (focusedFields.accountNumber || touchedFields.accountNumber) && errors.accountNumber && styles.inputError
          ]}
          value={formData.accountNumber || ''}
          onChangeText={(text) => handleFieldChange('accountNumber', text)}
          onFocus={() => handleFieldFocus('accountNumber')}
          onBlur={() => handleFieldBlur('accountNumber')}
          placeholder="Enter account number"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          keyboardType="numeric"
          editable={!isVerified}
        />
        {(focusedFields.accountNumber || touchedFields.accountNumber) && errors.accountNumber && (
          <Text style={styles.errorText}>{errors.accountNumber}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>IFSC Code <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface
            },
            (focusedFields.ifscCode || touchedFields.ifscCode) && errors.ifscCode && styles.inputError
          ]}
          value={formData.ifscCode || ''}
          onChangeText={(text) => handleFieldChange('ifscCode', text.toUpperCase())}
          onFocus={() => handleFieldFocus('ifscCode')}
          onBlur={() => handleFieldBlur('ifscCode')}
          placeholder="Enter IFSC code"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          autoCapitalize="characters"
          editable={!isVerified}
        />
        {(focusedFields.ifscCode || touchedFields.ifscCode) && errors.ifscCode && (
          <Text style={styles.errorText}>{errors.ifscCode}</Text>
        )}
      </View>

      {!isVerified && (
        <View style={styles.buttonContainer}>
          <CustomButton
            title={verifying ? 'Verifying...' : 'Verify Account'}
            onPress={handleVerifyAccount}
            disabled={verifying || !formData.accountNumber?.trim() || !formData.ifscCode?.trim()}
            loading={verifying}
          />
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: theme.colors.onSurfaceVariant }]}>Account Holder Name <Text style={styles.requiredText}>*</Text></Text>
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: isDark ? theme.colors.surfaceVariant || COLORS.gray800 : COLORS.gray100,
              borderColor: theme.colors.outline,
              color: theme.colors.onSurface,
            },
            (focusedFields.accountHolderName || touchedFields.accountHolderName) && errors.accountHolderName && styles.inputError
          ]}
          value={formData.accountHolderName || ''}
          placeholder="Account holder name will appear after verification"
          placeholderTextColor={theme.colors.onSurfaceVariant}
          editable={false}
        />
        {isVerified && verifiedAccountName && (
          <Text style={[styles.verifiedText, { color: COLORS.green }]}>
            ✓ Account verified - Name fetched from bank records
          </Text>
        )}
        {!isVerified && (
          <Text style={[styles.helperText, { color: theme.colors.onSurfaceVariant }]}>
            Please verify your account to get the account holder name
          </Text>
        )}
        {(focusedFields.accountHolderName || touchedFields.accountHolderName) && errors.accountHolderName && (
          <Text style={styles.errorText}>{errors.accountHolderName}</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,   
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  stepSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['lg']),
  },
  inputGroup: {
    marginBottom: verticalScale(SPACING.sm),
  },
  inputLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '500',
    marginBottom: verticalScale(SPACING.sm),
  },
  input: {    
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    borderWidth: 1,
  },
  requiredText: {
    color: COLORS.red500,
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
  buttonContainer: {
    marginTop: verticalScale(SPACING.md),
    marginBottom: verticalScale(SPACING.md),
  },
  verifiedText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
    marginLeft: scale(SPACING.xs),
    fontWeight: '500',
  },
  helperText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
    marginLeft: scale(SPACING.xs),
    fontStyle: 'italic',
  },
});

export default AccountDetailsStep;
