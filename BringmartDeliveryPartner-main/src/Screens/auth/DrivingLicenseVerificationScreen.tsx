import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import CustomInput from '../../Components/Inputs/CustomInput';
import CustomButton from '../../Components/Buttons/CustomButton';
import { useToast, OptionsModal } from '../../Components';
import { ChevronLeft, CreditCard, Smartphone, Camera, Upload } from 'react-native-feather';
import { launchImageLibrary, ImagePickerResponse, ImageLibraryOptions } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../Contexts/ThemeContext';
import api from '../../Api/api';
import FormStorageService from '../../Services/FormStorageService';
import DocumentStorageService from '../../Services/DocumentStorageService';

type RootStackParamList = {
  Signup: { 
    aadharVerified?: boolean;
    aadharNumber?: string;
    panVerified?: boolean;
    panNumber?: string;
    drivingLicenseVerified?: boolean;
    drivingLicenseNumber?: string;
    vehicleRCVerified?: boolean;
    vehicleRCNumber?: string;
  } | undefined;
  DrivingLicenseVerification: undefined;
  DocumentUpload: undefined;
  DocumentCapture: {
    documentType: 'aadhar' | 'pan' | 'drivingLicense' | 'vehicleRC';
    documentTitle: string;
  };
  ImagePreview: {
    imageUri: string;
    title: string;
    subtitle?: string;
    onConfirm: (imageUri: string) => void;
    confirmButtonText?: string;
    changeImageText?: string;
  };
};

type DrivingLicenseVerificationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'DrivingLicenseVerification'>;

const DrivingLicenseVerificationScreen: React.FC = () => {
  const navigation = useNavigation<DrivingLicenseVerificationNavigationProp>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const [drivingLicenseNumber, setDrivingLicenseNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'license' | 'otp'>('license');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const otpInputRefs = useRef<any[]>([]);

  const validateDrivingLicenseNumber = (number: string) => {
    // Basic validation for driving license number (can be enhanced based on requirements)
    const cleanNumber = number.replace(/\s/g, '');
    return cleanNumber.length >= 8 && cleanNumber.length <= 20;
  };

  const formatDrivingLicenseNumber = (text: string) => {
    // Remove all non-alphanumeric characters except spaces
    const cleaned = text.replace(/[^A-Za-z0-9\s]/g, '');
    // Limit to 20 characters
    const limited = cleaned.slice(0, 20);
    return limited;
  };

  const handleDrivingLicenseSubmit = async () => {
    if (!validateDrivingLicenseNumber(drivingLicenseNumber)) {
      showToast('Please enter a valid driving license number', 'error');
      return;
    }

    // Get dob from local storage
    let dob = '';
    
    try {
      const personalInfo = await FormStorageService.loadPersonalInfo();
      if (personalInfo) {
        dob = personalInfo.dateOfBirth || '';
      }
      
      // If not in personalInfo, try loading from formData
      if (!dob) {
        const allData = await FormStorageService.loadAllData();
        if (allData?.formData) {
          dob = allData.formData.dateOfBirth || '';
        }
      }
    } catch (error) {
      showToast('Error loading personal info', 'error');
      return error;
    }

    // Validate dob
    if (!dob) {
      showToast('Please fill valid date of birth in Personal Info form', 'error');
      return;
    }

    setLoading(true);
    
    try {
      // Format DOB to YYYY-MM-DD
      const dobFormatted = dob.includes('-') && dob.length === 10 ? dob : dob.split('/').reverse().join('-');
      
      // Step 1: Create DL verification task
      showToast('Verifying Driving License...', 'info');
      const createTaskResponse = await api.deliveryAPI.createDlTask(drivingLicenseNumber.toUpperCase(), dobFormatted);
      
      if (createTaskResponse.status !== 'success' || !createTaskResponse.data?.request_id) {
        throw new Error(createTaskResponse.message || 'Failed to create DL verification task');
      }

      const requestId = createTaskResponse.data.request_id;


      // Step 2: Poll for task result until completed (max 10 attempts, 3 seconds interval)
      let taskData = null;
      let getTaskResponse = null;
      let attempts = 0;
      const maxAttempts = 10;
      const pollInterval = 3000; // 3 seconds

      while (attempts < maxAttempts) {
        // Wait before polling (first attempt waits 3 seconds, subsequent attempts wait pollInterval)
        await new Promise<void>(resolve => setTimeout(() => resolve(), attempts === 0 ? pollInterval : pollInterval));
        
        attempts++;
    
        
        getTaskResponse = await api.deliveryAPI.getDlTask(requestId);
        
        if (getTaskResponse.status !== 'success' || !getTaskResponse.data || getTaskResponse.data.length === 0) {
          throw new Error(getTaskResponse.message || 'Failed to get DL verification result');
        }

        taskData = getTaskResponse.data[0];
        

        // If task is completed, break the loop
        if (taskData.status === 'completed') {
     
          break;
        }

        // If task failed, throw error
        if (taskData.status === 'failed' || taskData.status === 'error') {
          throw new Error('DL verification task failed');
        }

        // If still in progress, continue polling
        if (taskData.status === 'in_progress' || taskData.status === 'processing' || taskData.status === 'pending') {
          if (attempts < maxAttempts) {
            showToast(`Verifying DL... (${attempts}/${maxAttempts})`, 'info');
            continue;
          } else {
            throw new Error('DL verification is taking too long. Please try again later.');
          }
        }
      }

      if (!taskData || !getTaskResponse) {
        throw new Error('Failed to get DL verification result');
      }
      
      // Store response in local storage
      try {
        await AsyncStorage.setItem('dl_verification_response', JSON.stringify(getTaskResponse));
      
      } catch (storageError) {
        showToast('Error storing DL verification response', 'error');
        return storageError;
      }

      // Check if task is completed
      if (taskData.status === 'completed' && taskData.result?.source_output) {
        const sourceOutput = taskData.result.source_output;
        const dlStatus = sourceOutput.status || '';
        
        // Check if DL is valid
        if (dlStatus === 'id_found') {
          // DL is valid - save to DocumentStorageService
          await DocumentStorageService.saveDocumentStatus('drivingLicense', true);
          await DocumentStorageService.saveDocumentData('drivingLicense', {
            uri: '', // No image URI for API verification
            uploadedAt: new Date().toISOString(),
            documentType: 'drivingLicense',
          } as any);
          
          // Store additional DL verification data separately
          await AsyncStorage.setItem('dl_verification_details', JSON.stringify({
            verificationData: taskData,
            dlNumber: drivingLicenseNumber.toUpperCase(),
          }));

          showToast('Driving License verified successfully!', 'success');
          
          // Navigate to Signup screen (DocumentUploadStep)
          setTimeout(() => {
            navigation.navigate('Signup', {
              drivingLicenseVerified: true,
              drivingLicenseNumber: drivingLicenseNumber.toUpperCase(),
            });
          }, 1500);
        } else {
          // DL is not valid
          showToast('Please enter a valid Driving License number. The DL you entered is not valid.', 'error');
          setLoading(false);
        }
      } else if (taskData.status === 'processing' || taskData.status === 'pending') {
        // Task is still processing - show message and retry
        showToast('DL verification is processing. Please try again in a moment.', 'info');
        setLoading(false);
      } else {
        // Task failed or invalid
        showToast('DL verification failed. Please enter valid Driving License number and date of birth.', 'error');
        setLoading(false);
      }
    } catch (error: any) {    
      showToast(error?.message || 'Failed to verify DL. Please check your Driving License number and date of birth.', 'error');
      setLoading(false);
    }
  };

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      showToast('Please enter a valid 6-digit OTP', 'error');
      return;
    }

    setLoading(true);
    
    // Simulate API call to verify OTP
    setTimeout(() => {
      setLoading(false);    
      // Navigate back to signup screen with verification status
      setTimeout(() => {
        navigation.navigate('Signup', { 
          drivingLicenseVerified: true,
          drivingLicenseNumber: drivingLicenseNumber 
        });
      }, 1500);
    }, 2000);
  };

  const handleResendOtp = () => {
    if (countdown > 0) return;
    
    setLoading(true);
    setOtp(['', '', '', '', '', '']);

    // Simulate API call to resend OTP
    setTimeout(() => {
      setLoading(false);
      setCountdown(30);

      // Start countdown
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      showToast('New OTP has been sent to your registered mobile number', 'success');
    }, 1000);
  };

  const handleBack = () => {
    if (step === 'otp') {
      setStep('license');
      setOtp(['', '', '', '', '', '']);
      setOtpSent(false);
      setCountdown(0);
    } else {
      navigation.goBack();
    }
  };

  const handleUploadDrivingLicense = () => {
    try {     
      showToast('Opening gallery...', 'info');
      
      const options: ImageLibraryOptions = {
        mediaType: 'photo',
        quality: 0.8,
      };
  

      launchImageLibrary(options, (response: ImagePickerResponse) => {   
        
        if (response.didCancel) {
          showToast('Image selection cancelled', 'info');
        } else if (response.errorMessage) {
          showToast('Error selecting image: ' + response.errorMessage, 'error');
        } else if (response.assets && response.assets[0]) {
          const imageUri = response.assets[0].uri;
          if (imageUri) {
            // Navigate to ImagePreviewScreen
            navigation.navigate('ImagePreview', {
              imageUri: imageUri,
              title: 'Driving License Preview',
              subtitle: 'Please review your driving license image and confirm to proceed',
              confirmButtonText: 'Confirm License',
              changeImageText: 'Change License Image',
              onConfirm: (confirmedImageUri: string) => {
                // This will be handled by ImagePreviewScreen navigation
              }
            });
          }
        } else {
          showToast('No image selected', 'error');
        }
      });
    } catch (error) {
      showToast('Error opening gallery: ' + error, 'error');
    }
  };

  const drivingLicenseOptions = [
    {
      id: 'capture',
      title: 'Capture License',
      subtitle: 'Take a photo of your driving license',
      icon: <Camera width={24} height={24} stroke={theme.colors.primary} />,
      onPress: () => {
        // Navigate to document capture screen
        navigation.navigate('DocumentCapture', { 
          documentType: 'drivingLicense',
          documentTitle: 'Driving License'
        });
      },
    },
    {
      id: 'upload',
      title: 'Upload License',
      subtitle: 'Select driving license image from gallery',
      icon: <Upload width={24} height={24} stroke={theme.colors.primary} />,
      onPress: handleUploadDrivingLicense,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: isDark ? theme.colors.background : theme.colors.surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <ChevronLeft width={20} height={20} stroke={theme.colors.onSurface} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>
            {step === 'license' ? 'Driving License Verification' : 'Verify OTP'}
          </Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {step === 'license' ? (
            <>
              {/* Driving License Image */}
              <View style={styles.licenseImageContainer}>
                <Image
                  source={require('../../../assets/images/auth/dl.png')} // You can replace with driving license image
                  style={styles.licenseImage}
                  resizeMode="contain"
                />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter Your Driving License Number</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We'll verify your Driving License number using your date of birth from Personal Info
              </Text>

              {/* Driving License Input */}
              <CustomInput
                label="Driving License Number"
                placeholder="Driving License Number"
                value={drivingLicenseNumber}
                onChangeText={(text) => {
                  // Convert to uppercase in real-time
                  const formatted = formatDrivingLicenseNumber(text).toUpperCase();
                  setDrivingLicenseNumber(formatted);
                }}
                keyboardType="default"
                maxLength={20}
                autoCapitalize="characters"
                containerStyle={styles.inputContainer}
              />

              {/* Submit Button */}
              <CustomButton
                title="Verify DL"
                onPress={handleDrivingLicenseSubmit}
                loading={loading}
                fullWidth
                style={styles.submitButton}
              />

              {/* Manual Upload Option */}
              <View style={styles.manualUploadContainer}>
                <Text style={[styles.manualUploadText, { color: theme.colors.onSurfaceVariant }]}>
                  Do you want to upload your driving license manually?{' '}
                </Text>
                <TouchableOpacity onPress={() => setShowOptionsModal(true)}>
                  <Text style={[styles.manualUploadLink, { color: theme.colors.primary }]}>Click here</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {/* OTP Icon */}
              <View style={styles.licenseImageContainer}>
                <Smartphone width={60} height={60} stroke={theme.colors.primary} />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter OTP</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We've sent a 6-digit OTP to your registered mobile number ending with{' '}
                <Text style={[styles.maskedNumber, { color: theme.colors.primary }]}>****{drivingLicenseNumber.slice(-4)}</Text>
              </Text>

              {/* OTP Input Boxes */}
              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      if (ref) {
                        otpInputRefs.current[index] = ref;
                      }
                    }}
                    style={[
                      styles.otpBox,
                      { 
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.outline,
                        color: theme.colors.onSurface
                      },
                      digit ? [
                        styles.otpBoxFilled,
                        { 
                          borderColor: theme.colors.primary,
                          color: theme.colors.primary,
                          backgroundColor: theme.colors.surface
                        }
                      ] : [
                        styles.otpBoxEmpty,
                        { 
                          borderColor: theme.colors.outline,
                          color: theme.colors.onSurface
                        }
                      ]
                    ]}
                    value={digit}
                    onChangeText={(value) => handleOtpChange(value, index)}
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, index)}
                    keyboardType="numeric"
                    maxLength={1}
                    textAlign="center"
                    selectTextOnFocus
                  />
                ))}
              </View>

              {/* Resend OTP */}
              <View style={styles.resendContainer}>
                <Text style={[styles.resendText, { color: theme.colors.onSurfaceVariant }]}>Didn't receive OTP? </Text>
                <TouchableOpacity
                  onPress={handleResendOtp}
                  disabled={countdown > 0 || loading}
                >
                  <Text style={[
                    styles.resendButton,
                    { color: theme.colors.primary },
                    (countdown > 0 || loading) && [
                      styles.resendButtonDisabled,
                      { color: theme.colors.onSurfaceVariant }
                    ]
                  ]}>
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Submit Button */}
              <CustomButton
                title="Verify OTP"
                onPress={handleOtpSubmit}
                loading={loading}
                fullWidth
                style={styles.submitButton}
              />
            </>
          )}
        </View>
      </ScrollView>

      {/* Options Modal */}
      <OptionsModal
        visible={showOptionsModal}
        onClose={() => setShowOptionsModal(false)}
        title="Choose Driving License Verification Method"
        subtitle="Select how you would like to verify your driving license"
        options={drivingLicenseOptions}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('1%'),
  },
  backButton: {
    marginRight: wp('2%'),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.bodySmall.fontWeight,
  },
  content: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1%'),
  },
  licenseImageContainer: {
    width: '100%',
    height: hp('18%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1%'),
    borderRadius: BORDER_RADIUS.sm,
  },
  licenseImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: hp('1%'),
  },
  description: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    lineHeight: moderateScale(20),
    marginBottom: hp('2%'),
    paddingHorizontal: wp('4%'),
  },
  maskedNumber: {
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: hp('1%'),
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp('2%'),
    paddingHorizontal: wp('2%'),
  },
  otpBox: {
    width: wp('12%'),
    height: wp('12%'),
    borderWidth: 2,
    borderRadius: BORDER_RADIUS.md,
    fontSize: moderateScale(18),
    fontWeight: '600',
    textAlign: 'center',
  },
  otpBoxEmpty: {
    // borderColor and color will be set dynamically
  },
  otpBoxFilled: {
    // borderColor, color, and backgroundColor will be set dynamically
  },
  submitButton: {
    marginTop: hp('1%'),
  },  
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('2%'),
  },
  resendText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
  resendButton: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '600',
  },
  resendButtonDisabled: {
    // color will be set dynamically
  },
  manualUploadContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('2%'),
    marginHorizontal: wp('4%'),
  },
  manualUploadText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    textAlign: 'center',    
  },
  manualUploadLink: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default DrivingLicenseVerificationScreen;
