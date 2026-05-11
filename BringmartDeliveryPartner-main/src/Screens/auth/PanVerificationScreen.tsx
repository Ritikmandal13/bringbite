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
  } | undefined;
  PanVerification: undefined;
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

type PanVerificationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PanVerification'>;

const PanVerificationScreen: React.FC = () => {
  const navigation = useNavigation<PanVerificationNavigationProp>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const [panNumber, setPanNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'pan' | 'otp'>('pan');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const otpInputRefs = useRef<any[]>([]);

  const validatePanNumber = (number: string) => {
    // PAN format: 5 letters, 4 digits, 1 letter
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(number.toUpperCase());
  };

  const formatPanNumber = (text: string) => {
    // Convert to uppercase immediately, then remove all non-alphanumeric characters
    const upperText = text.toUpperCase();
    const cleanText = upperText.replace(/[^A-Z0-9]/g, '');
    // Limit to 10 characters
    const limited = cleanText.slice(0, 10);
    return limited;
  };

  const handlePanSubmit = async () => {
    if (!validatePanNumber(panNumber)) {
      showToast('Please enter a valid PAN number (e.g., ABCDE1234F)', 'error');
      return;
    }

    // Get name and dob from local storage
    let fullName = '';
    let dob = '';
    
    try {
      const personalInfo = await FormStorageService.loadPersonalInfo();
      if (personalInfo) {
        fullName = personalInfo.name || '';
        dob = personalInfo.dateOfBirth || '';
      }
      
      // If not in personalInfo, try loading from formData
      if (!fullName || !dob) {
        const allData = await FormStorageService.loadAllData();
        if (allData?.formData) {
          fullName = allData.formData.name || '';
          dob = allData.formData.dateOfBirth || '';
        }
      }
    } catch (error) {
      console.error('Error loading personal info:', error);
    }

    // Validate name and dob
    if (!fullName || !dob) {
      showToast('Please fill valid name and date of birth in Personal Info form', 'error');
      return;
    }

    setLoading(true);
    
    try {
      // Format DOB to YYYY-MM-DD
      const dobFormatted = dob.includes('-') && dob.length === 10 ? dob : dob.split('/').reverse().join('-');
      
      // Step 1: Create PAN verification task
      showToast('Verifying PAN...', 'info');
      const createTaskResponse = await api.deliveryAPI.createPanTask(panNumber.toUpperCase(), fullName, dobFormatted);
      
      if (createTaskResponse.status !== 'success' || !createTaskResponse.data?.request_id) {
        throw new Error(createTaskResponse.message || 'Failed to create PAN verification task');
      }

      const requestId = createTaskResponse.data.request_id;


      // Step 2: Wait a bit then get task result (polling)
      await new Promise<void>(resolve => setTimeout(() => resolve(), 2000)); // Wait 2 seconds
      
      const getTaskResponse = await api.deliveryAPI.getPanTask(requestId);
      
      if (getTaskResponse.status !== 'success' || !getTaskResponse.data || getTaskResponse.data.length === 0) {
        throw new Error(getTaskResponse.message || 'Failed to get PAN verification result');
      }

      const taskData = getTaskResponse.data[0];
      
      // Store response in local storage
      try {
        await AsyncStorage.setItem('pan_verification_response', JSON.stringify(getTaskResponse));
    
      } catch (storageError) {
        console.error('Error storing PAN verification response:', storageError);
      }

      // Check if task is completed
      if (taskData.status === 'completed' && taskData.result?.source_output) {
        const sourceOutput = taskData.result.source_output;
        const panStatus = sourceOutput.pan_status || '';
        
        // Check if PAN is valid
        if (panStatus.includes('Existing and Valid') || panStatus.includes('Operative')) {
          // PAN is valid - save to DocumentStorageService
          await DocumentStorageService.saveDocumentStatus('pan', true);
          await DocumentStorageService.saveDocumentData('pan', {
            uri: '', // No image URI for API verification
            uploadedAt: new Date().toISOString(),
            documentType: 'pan',
          } as any);
          
          // Store additional PAN verification data separately
          await AsyncStorage.setItem('pan_verification_details', JSON.stringify({
            verificationData: taskData,
            panNumber: panNumber.toUpperCase(),
          }));

          showToast('PAN verified successfully!', 'success');
          
          // Navigate to Signup screen (DocumentUploadStep)
          setTimeout(() => {
            navigation.navigate('Signup', {
              panVerified: true,
              panNumber: panNumber.toUpperCase(),
            });
          }, 1500);
        } else {
          // PAN is not valid
          showToast('Please enter a valid PAN number. The PAN you entered is not valid.', 'error');
          setLoading(false);
        }
      } else if (taskData.status === 'processing' || taskData.status === 'pending') {
        // Task is still processing - show message and retry
        showToast('PAN verification is processing. Please try again in a moment.', 'info');
        setLoading(false);
      } else {
        // Task failed or invalid
        showToast('PAN verification failed. Please enter valid PAN number, name, and date of birth.', 'error');
        setLoading(false);
      }
    } catch (error: any) {
      console.error('Error verifying PAN:', error);
      showToast(error?.message || 'Failed to verify PAN. Please check your PAN number, name, and date of birth.', 'error');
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
          panVerified: true,
          panNumber: panNumber 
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
      setStep('pan');
      setOtp(['', '', '', '', '', '']);
      setOtpSent(false);
      setCountdown(0);
    } else {
      navigation.goBack();
    }
  };

  const handleUploadPan = () => {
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
              title: 'PAN Card Preview',
              subtitle: 'Please review your PAN card image and confirm to proceed',
              confirmButtonText: 'Confirm PAN',
              changeImageText: 'Change PAN Image',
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

  const panOptions = [
    {
      id: 'capture',
      title: 'Capture PAN',
      subtitle: 'Take a photo of your PAN card',
      icon: <Camera width={24} height={24} stroke={COLORS.primary} />,
      onPress: () => {
        // Navigate to document capture screen
        navigation.navigate('DocumentCapture', { 
          documentType: 'pan',
          documentTitle: 'PAN Card'
        });
      },
    },
    {
      id: 'upload',
      title: 'Upload PAN',
      subtitle: 'Select PAN image from gallery',
      icon: <Upload width={24} height={24} stroke={COLORS.primary} />,
      onPress: handleUploadPan,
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
            {step === 'pan' ? 'PAN Verification' : 'Verify OTP'}
          </Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {step === 'pan' ? (
            <>
              {/* PAN Image */}
              <View style={styles.panImageContainer}>
                <Image
                  source={require('../../../assets/images/auth/pan.png')}
                  style={styles.panImage}
                  resizeMode="contain"
                />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter Your PAN Number</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We'll verify your PAN number using your name and date of birth from Personal Info
              </Text>

              {/* PAN Input */}
              <CustomInput
                label="PAN Number"
                placeholder="ABCDE1234F"
                value={panNumber}
                onChangeText={(text) => {
                  // Convert to uppercase in real-time
                  const formatted = formatPanNumber(text);
                  setPanNumber(formatted);
                }}
                keyboardType="default"
                maxLength={10}
                autoCapitalize="characters"
                containerStyle={styles.inputContainer}
              />

              {/* Submit Button */}
              <CustomButton
                title="Verify PAN"
                onPress={handlePanSubmit}
                loading={loading}
                fullWidth
                style={styles.submitButton}
              />

              {/* Manual Upload Option */}
              <View style={styles.manualUploadContainer}>
                <Text style={[styles.manualUploadText, { color: theme.colors.onSurfaceVariant }]}>
                  Do you want to upload your PAN manually?{' '}
                </Text>
                <TouchableOpacity onPress={() => setShowOptionsModal(true)}>
                  <Text style={[styles.manualUploadLink, { color: theme.colors.primary }]}>Click here</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {/* OTP Icon */}
              <View style={styles.panImageContainer}>
                <Smartphone width={60} height={60} stroke={COLORS.primary} />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter OTP</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We've sent a 6-digit OTP to your registered mobile number ending with{' '}
                <Text style={[styles.maskedNumber, { color: theme.colors.primary }]}>****{panNumber.slice(-4)}</Text>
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
        title="Choose PAN Verification Method"
        subtitle="Select how you would like to verify your PAN card"
        options={panOptions}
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
  panImageContainer: {
    width: '100%',
    height: hp('18%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1%'),
    borderRadius: BORDER_RADIUS.sm,
  },
  panImage: {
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
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: hp('2%'),
    paddingHorizontal: wp('4%'),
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

export default PanVerificationScreen;
