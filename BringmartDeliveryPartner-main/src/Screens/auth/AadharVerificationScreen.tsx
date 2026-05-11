import React, { useState, useRef, useEffect } from 'react';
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
  Alert,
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
import ImagePickerService from '../../Services/ImagePickerService';
import { launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
                        import { useTheme } from '../../Contexts/ThemeContext';

type RootStackParamList = {
  Signup: { 
    aadharVerified?: boolean;
    aadharNumber?: string;
    panVerified?: boolean;
    panNumber?: string;
  } | undefined;
  AadharVerification: undefined;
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

type AadharVerificationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AadharVerification'>;

const AadharVerificationScreen: React.FC = () => {
  const navigation = useNavigation<AadharVerificationNavigationProp>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const [aadharNumber, setAadharNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'aadhar' | 'otp'>('aadhar');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const otpInputRefs = useRef<any[]>([]);


  const validateAadharNumber = (number: string) => {
    // Remove spaces and check if it's 12 digits
    const cleanNumber = number.replace(/\s/g, '');
    return /^\d{12}$/.test(cleanNumber);
  };

  const formatAadharNumber = (text: string) => {
    // Remove all non-digits
    const digits = text.replace(/\D/g, '');
    // Limit to 12 digits
    const limited = digits.slice(0, 12);
    // Add spaces every 4 digits
    return limited.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handleAadharSubmit = async () => {
    if (!validateAadharNumber(aadharNumber)) {
      showToast('Please enter a valid 12-digit Aadhar number', 'error');
      return;
    }
    showToast('OTP Feature is coming soon. Click on the below link to capture or upload your aadhar.', 'info');
    // setLoading(true);

    // // Simulate API call to send OTP
    // setTimeout(() => {
    //   setLoading(false);
    //   setOtpSent(true);
    //   setStep('otp');
    //   setCountdown(30);

    //   // Start countdown
    //   const timer = setInterval(() => {
    //     setCountdown((prev) => {
    //       if (prev <= 1) {
    //         clearInterval(timer);
    //         return 0;
    //       }
    //       return prev - 1;
    //     });
    //   }, 1000);

    //   showToast('OTP has been sent to your registered mobile number', 'success');
    // }, 2000);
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
          aadharVerified: true,
          aadharNumber: aadharNumber 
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
      setStep('aadhar');
      setOtp(['', '', '', '', '', '']);
      setOtpSent(false);
      setCountdown(0);
    } else {
      navigation.goBack();
    }
  };

  const handleCaptureAadhar = () => {
    // Navigate to document capture screen
    navigation.navigate('DocumentCapture', { 
      documentType: 'aadhar',
      documentTitle: 'Aadhar Card'
    });
  };

  const handleUploadAadhar = () => {
    // Directly open photo library without alert
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8 as any,
      selectionLimit: 1,
      presentationStyle: 'pageSheet' as 'pageSheet' | 'fullScreen' | 'formSheet' | 'overFullScreen',
    };
    
    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }
      
      if (response.errorMessage) {
        showToast('Error selecting image: ' + response.errorMessage, 'error');
        return;
      }
      
      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        const result = {
          uri: asset.uri || '',
          fileName: asset.fileName,
          type: asset.type,
          fileSize: asset.fileSize,
        };
        
        // Validate the image
        const validation = ImagePickerService.validateImage(result);
        if (!validation.isValid) {
          showToast(validation.error || 'Invalid image', 'error');
          return;
        }

        // Navigate to ImagePreviewScreen
        navigation.navigate('ImagePreview', {
          imageUri: result.uri,
          title: 'Aadhar Card Preview',
          subtitle: 'Please review your Aadhar card image and confirm to proceed',
          confirmButtonText: 'Confirm Aadhar',
          changeImageText: 'Change Aadhar Image',
          onConfirm: (confirmedImageUri: string) => {
            // This will be handled by ImagePreviewScreen navigation
          }
        });
      } else {
        showToast('No image selected', 'error');
      }
    });
  };

  const aadharOptions = [
    {
      id: 'capture',
      title: 'Capture Aadhar',
      subtitle: 'Take a photo of your Aadhar card',
      icon: <Camera width={24} height={24} stroke={COLORS.primary} />,
      onPress: handleCaptureAadhar,
    },
    {
      id: 'upload',
      title: 'Upload Aadhar',
      subtitle: 'Select Aadhar image from gallery',
      icon: <Upload width={24} height={24} stroke={COLORS.primary} />,
      onPress: handleUploadAadhar,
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
            {step === 'aadhar' ? 'Aadhar Verification' : 'Verify OTP'}
          </Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {step === 'aadhar' ? (
            <>
              {/* Aadhar Image */}
              <View style={styles.aadharImageContainer}>
                <Image
                  source={require('../../../assets/images/auth/aadhar.png')}
                  style={styles.aadharImage}
                  resizeMode="contain"
                />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter Your Aadhar Number</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We'll send an OTP to your registered mobile number for verification
              </Text>

              {/* Aadhar Input */}
              <CustomInput
                label="Aadhar Number"
                placeholder="Aadhar Card Number"
                value={aadharNumber}
                onChangeText={(text) => setAadharNumber(formatAadharNumber(text))}
                keyboardType="numeric"
                maxLength={14} // 12 digits + 2 spaces
                containerStyle={styles.inputContainer}
              />

              {/* Submit Button */}
              <CustomButton
                title="Send OTP"
                onPress={handleAadharSubmit}
                loading={loading}
                fullWidth
                style={styles.submitButton}
              />

              {/* Manual Upload Option */}
              <View style={styles.manualUploadContainer}>
                <Text style={[styles.manualUploadText, { color: theme.colors.onSurfaceVariant }]}>
                  Do you want to upload your Aadhar manually?{' '}
                </Text>
                <TouchableOpacity onPress={() => setShowOptionsModal(true)}>
                  <Text style={[styles.manualUploadLink, { color: theme.colors.primary }]}>Click here</Text>
                </TouchableOpacity>
              </View>


            </>
          ) : (
            <>
              {/* OTP Icon */}
              <View style={styles.aadharImageContainer}>
                <Smartphone width={60} height={60} stroke={COLORS.primary} />
              </View>

              {/* Title and Description */}
              <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter OTP</Text>
              <Text style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
                We've sent a 6-digit OTP to your registered mobile number ending with{' '}
                <Text style={[styles.maskedNumber, { color: theme.colors.primary }]}>****{aadharNumber.slice(-4)}</Text>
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
        title="Choose Aadhar Verification Method"
        subtitle="Select how you would like to verify your Aadhar card"
        options={aadharOptions}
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
  aadharImageContainer: {
    width: '100%',
    height: hp('18%'),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: hp('1%'),
    borderRadius: BORDER_RADIUS.sm,
  },
  aadharImage: {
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

export default AadharVerificationScreen;
