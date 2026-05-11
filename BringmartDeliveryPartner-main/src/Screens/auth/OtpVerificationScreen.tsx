import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import CustomButton from '../../Components/Buttons/CustomButton';
import { useToast } from '../../Contexts/ToastContext';
import { ChevronLeft, Smartphone, Clock } from 'react-native-feather';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppDispatch } from '../../store/hooks';
import { loginUser } from '../../store/slices/authSlice';
import ProtectedRoute from '../../Components/Auth/ProtectedRoute';
import OTPService from '../../Services/OTPService';
import { deliveryAPI } from '../../Api/api';
import FCMService from '../../Services/FCMService';
import AutoReadOTPService from '../../Services/AutoReadOTPService';
import { getDeviceId } from '../../Utils/DeviceInfo';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  OtpVerification: {
    mobileNumber: string;
  };
  Signup: undefined;
  Main: undefined;
  RegistrationSuccess: undefined;
  Dashboard: undefined;
};

type OtpVerificationNavigationProp = NativeStackNavigationProp<RootStackParamList, 'OtpVerification'>;

const OtpVerificationScreen: React.FC = React.memo(() => {
  const navigation = useNavigation<OtpVerificationNavigationProp>();
  const route = useRoute();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const dispatch = useAppDispatch();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isAutoReading, setIsAutoReading] = useState(false);
  const otpInputRefs = useRef<TextInput[]>([]);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { mobileNumber } = route.params as { mobileNumber: string };

  // Memoize formatted number to prevent re-calculation on every render
  const formattedMobileNumber = useMemo(() => {
    const cleaned = mobileNumber.replace(/\D/g, '');
    if (cleaned.length >= 10) {
      return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }
    return mobileNumber;
  }, [mobileNumber]); // Only depends on mobileNumber which shouldn't change

  // Memoize OTP completion check with stable dependency
  const isOtpComplete = useMemo(() => {
    return otp.every(digit => digit !== '');
  }, [otp.join('')]); // Use string join for stable comparison

  // Use useCallback to prevent function recreation
  const handleOtpChange = useCallback((value: string, index: number) => {
    if (value.length > 1) return; // Prevent multiple characters

    setOtp(prevOtp => {
      const newOtp = [...prevOtp];
      newOtp[index] = value;
      return newOtp;
    });

    // Auto-focus next input
    if (value && index < 5) {
      setTimeout(() => {
        otpInputRefs.current[index + 1]?.focus();
      }, 0);
    }
  }, []);

  const handleKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      setTimeout(() => {
        otpInputRefs.current[index - 1]?.focus();
      }, 0);
    }
  }, [otp]);

  const handleVerifyOtp = useCallback(async () => {
    const otpString = otp.join('');

    if (otpString.length !== 6) {
      showToast('Please enter complete OTP', 'error');
      return;
    }

    setIsLoading(true);

    try {
      // Verify OTP using Firebase service
      const result = await OTPService.verifyOTP(otpString);
      
      if (result.success) {
        showToast('OTP verified successfully!', 'success');
        
        // Get FCM token and device ID
        let fcmToken = '';
        let platform = 'android';
        let deviceId: string | null = null;
        
        try {
          fcmToken = await FCMService.getFCMToken() || '';
          platform = FCMService.getPlatform();
        } catch (fcmError) {
          console.warn('⚠️ Could not get FCM token:', fcmError);
          // Continue with login even if FCM token fails
        }
        
        try {
          deviceId = await getDeviceId();
        
        } catch (deviceError) {
          console.warn('⚠️ Could not get device ID:', deviceError);
          // Continue with login even if device ID fails
        }
        
        // Call login API with verified mobile number, FCM token, platform, and device_id
        try {
          // Convert null to undefined to match API signature
          const deviceIdParam = deviceId ?? undefined;
          const loginResult = await (deliveryAPI.loginDeliveryBoy as any)(
            mobileNumber, 
            fcmToken, 
            platform, 
            deviceIdParam
          );
         
          // Check if login was successful
          if (loginResult && (loginResult.status === 1 || loginResult.success === true || loginResult.data)) {
            // Check if response indicates other devices were logged out
            if (loginResult.message && (
              loginResult.message.toLowerCase().includes('logged out') ||
              loginResult.message.toLowerCase().includes('other device') ||
              loginResult.message.toLowerCase().includes('single device')
            )) {
              showToast('Other devices have been logged out. You are now logged in on this device.', 'info');
            }
            
            // Store user data, FCM token, and device ID using Redux
            await dispatch(loginUser({ ...loginResult, fcmToken, deviceId }));
            showToast('Login successful!', 'success');
            
            // Navigate to Dashboard after successful login
            setTimeout(() => {
              navigation.navigate('Dashboard');
            }, 1000); // Small delay to show success message
          } else {
            const errorMessage = loginResult?.message || loginResult?.error || 'Login failed. Please try again.';
            showToast(errorMessage, 'error');
          }
        } catch (loginError) {
          console.error('Login API error:', loginError);
          
          // Handle specific error cases
          const errorMessage = loginError instanceof Error 
            ? loginError.message 
            : (loginError as any)?.message || String(loginError);
          
          if (errorMessage && (
            errorMessage.toLowerCase().includes('logged out') ||
            errorMessage.toLowerCase().includes('other device') ||
            errorMessage.toLowerCase().includes('single device')
          )) {
            showToast('You have been logged out from this device. Please login again.', 'error');
          } else {
            showToast('Login failed. Please try again.', 'error');
          }
        }
      } else {
        showToast(result.message, 'error');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      showToast('Failed to verify OTP. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [otp, showToast, navigation, mobileNumber]);

  const handleResendOtp = useCallback(async () => {
    if (isResending || resendCooldown > 0) return;

    // Check if OTP can be sent
    const { canSend, remainingTime } = OTPService.canSendOTP();
    if (!canSend && remainingTime) {
      setResendCooldown(remainingTime);
      showToast(`Please wait ${remainingTime} seconds before requesting another OTP.`, 'error');
      return;
    }

    setIsResending(true);

    try {
      // Resend OTP using Firebase service
      const result = await OTPService.sendOTP(mobileNumber);
      
      if (result.success) {
        showToast('OTP sent successfully!', 'success');
        // Clear current OTP
        setOtp(['', '', '', '', '', '']);
        // Focus on first input
        otpInputRefs.current[0]?.focus();
        // Start cooldown timer
        setResendCooldown(30); // 30 seconds cooldown
      } else {
        showToast(result.message, 'error');
        // If there's a cooldown in the error message, start the timer
        if (result.message.includes('wait') && result.message.includes('seconds')) {
          const match = result.message.match(/(\d+)\s*seconds/);
          if (match) {
            setResendCooldown(parseInt(match[1]));
          }
        }
      }
    } catch (error) {
      console.error('Error resending OTP:', error);
      showToast('Failed to resend OTP. Please try again.', 'error');
    } finally {
      setIsResending(false);
    }
  }, [isResending, resendCooldown, showToast, mobileNumber]);

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Effect to handle cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      cooldownTimer.current = setTimeout(() => {
        setResendCooldown(prev => prev > 0 ? prev - 1 : 0);
      }, 1000);
    } else {
      if (cooldownTimer.current) {
        clearTimeout(cooldownTimer.current);
        cooldownTimer.current = null;
      }
    }

    return () => {
      if (cooldownTimer.current) {
        clearTimeout(cooldownTimer.current);
      }
    };
  }, [resendCooldown]);

  // Check for existing cooldown when component mounts
  useEffect(() => {
    const { canSend, remainingTime } = OTPService.canSendOTP();
    if (!canSend && remainingTime) {
      setResendCooldown(remainingTime);
    }
  }, []);

  // Auto-read OTP functionality
  useEffect(() => {
    if (AutoReadOTPService.isSupported()) {
      startOTPListener();
    }

    return () => {
      AutoReadOTPService.stopListening();
    };
  }, []);

  const startOTPListener = useCallback(async () => {
    try {
      setIsAutoReading(true);
      
      // Set OTP handler callback
      AutoReadOTPService.setOTPHandler((detectedOTP: string) => {
    
        // Auto-fill the OTP
        const otpArray = detectedOTP.split('');
        setOtp(otpArray);
        setIsAutoReading(false);
        
        
        // Auto-submit OTP after a short delay
        setTimeout(() => {
          handleVerifyOtp();
        }, 1500);
      });
      
      // Start listening for OTP using the service
      const result = await AutoReadOTPService.startListening();
      
      if (result.success) {     
        showToast('Listening for OTP...', 'info');
      } else {
        setIsAutoReading(false);       
    
      }
    } catch (error) {
      setIsAutoReading(false);      
    }
  }, [showToast, handleVerifyOtp]);


  // Memoize OTP inputs to prevent unnecessary re-renders
  const otpInputs = useMemo(() => {
    return otp.map((digit, index) => (
      <TextInput
        key={index}
        ref={(ref) => {
          if (ref) otpInputRefs.current[index] = ref;
        }}
        style={[
          styles.otpInput,
          digit ? styles.otpInputFilled : styles.otpInputEmpty,
          { color: COLORS.black },
        ]}
        value={digit}
        onChangeText={(value) => handleOtpChange(value, index)}
        onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
        keyboardType="numeric"
        maxLength={1}
        textAlign="center"
        selectTextOnFocus
        autoFocus={index === 0}
      />
    ));
  }, [otp, handleOtpChange, handleKeyPress]);

  return (
    <ProtectedRoute requireAuth={false}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: isDark ? theme.colors.background : COLORS.white }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: top }]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: theme.colors.surfaceVariant }]}
          onPress={handleGoBack}
          activeOpacity={0.8}
        >
          <ChevronLeft width={20} height={20} stroke={theme.colors.onSurface} />
        </TouchableOpacity>
      </View>

      <View style={[styles.content, { paddingBottom: bottom,paddingTop: top }]}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <View style={[styles.iconWrapper, { backgroundColor: theme.colors.primary + '10' }]}>
            <Smartphone width={moderateScale(60)} height={moderateScale(60)} stroke={theme.colors.primary} />
          </View>
        </View>

        {/* Title and Description */}
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: theme.colors.onSurface }]}>Enter Verification Code</Text>
          <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>
            We've sent a 6-digit code to{'\n'}
            <Text style={[styles.phoneNumber, { color: theme.colors.onSurface }]}>{formattedMobileNumber}</Text>
          </Text>
        </View>

        {/* OTP Input Fields */}
        <View style={styles.otpContainer}>
          {otpInputs}
        </View>

        

        {/* Resend OTP */}
        <View style={styles.resendContainer}>
          <Text style={[styles.resendText, { color: theme.colors.onSurfaceVariant }]}>
            Didn't receive the code?{' '}
            <Text
              style={[
                styles.resendLink, 
                { color: theme.colors.primary },
                (isResending || resendCooldown > 0) && [styles.resendLinkDisabled, { color: theme.colors.onSurfaceVariant }]
              ]}
              onPress={handleResendOtp}
            >
              {isResending ? 'Sending...' : 
               resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
            </Text>
          </Text>
        </View>

        {/* Verify Button */}
        <View style={styles.buttonContainer}>
          <CustomButton
            title={isLoading ? "Verifying..." : "Verify OTP"}
            onPress={handleVerifyOtp}
            disabled={!isOtpComplete || isLoading}
            loading={isLoading}
            fullWidth
            size="medium"
          />
        </View>

        {/* Help Text */}
        <View style={styles.helpContainer}>
          <Clock width={moderateScale(16)} height={moderateScale(16)} stroke={theme.colors.onSurfaceVariant} />
          <Text style={[styles.helpText, { color: theme.colors.onSurfaceVariant }]}>
            OTP expires in 5 minutes
          </Text>
        </View>
      </View>
      </KeyboardAvoidingView>
    </ProtectedRoute>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('2%'),
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    justifyContent: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING['lg']),
  },
  iconWrapper: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING['xl']),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h5.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    textAlign: 'center',
    lineHeight: moderateScale(24),
  },
  phoneNumber: {
    fontWeight: FONTS.weight.semibold,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(SPACING['xl']),
    paddingHorizontal: wp('2%'),
  },
  otpInput: {
    width: moderateScale(50),
    height: moderateScale(60),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.normal,
    textAlign: 'center',
  },
  otpInputEmpty: {
    borderColor: COLORS.gray300,
    backgroundColor: COLORS.gray50,
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING['xl']),
  },
  resendText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
  },
  resendLink: {
    fontWeight: FONTS.weight.semibold,
  },
  resendLinkDisabled: {
    // color will be set dynamically
  },
  buttonContainer: {
    marginBottom: verticalScale(SPACING['lg']),
  },
  helpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginLeft: scale(SPACING.xs),
  },
  
});

OtpVerificationScreen.displayName = 'OtpVerificationScreen';

export default OtpVerificationScreen;