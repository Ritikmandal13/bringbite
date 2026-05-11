import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    Image,
    Animated,
    Keyboard,
    ScrollView,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Moon, Sun } from 'react-native-feather';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useAppDispatch } from '../../store/hooks';
import { loginUser } from '../../store/slices/authSlice';
import { authAPI } from '../../Api/api';
import FCMService from '../../Services/FCMService';
import { getDeviceId } from '../../Utils/DeviceInfo';

import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import CustomInput from '../../Components/Inputs/CustomInput';
import CustomButton from '../../Components/Buttons/CustomButton';
import { useToast } from '../../Contexts/ToastContext';
import { useTheme } from '../../Contexts/ThemeContext';
import ProtectedRoute from '../../Components/Auth/ProtectedRoute';
import OTPService from '../../Services/OTPService';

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
    PrivacyPolicy: undefined;
    TermsAndConditions: undefined;
};

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

type LoginTab = 'mobile' | 'email';

const LoginScreen: React.FC = () => {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const dispatch = useAppDispatch();
    const { top } = useSafeAreaInsets();
    const { bottom } = useSafeAreaInsets();
    const { theme, isDark, toggleTheme } = useTheme();

    const [activeTab, setActiveTab] = useState<LoginTab>('mobile'); // Default to mobile
    const [mobileNumber, setMobileNumber] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);

    const { showToast } = useToast();
    const formAnimation = useRef(new Animated.Value(0)).current;

    const formatMobileNumber = (text: string) => {
        const cleaned = text.replace(/\D/g, '');
        const limited = cleaned.slice(0, 10);
        return limited;
    };

    // Transform email login response to match UserData format
    const transformEmailLoginResponse = (response: any) => {
        if (response.status === 1 && response.data && response.data.user) {
            const { user, access_token } = response.data;
            const deliveryBoy = user.delivery_boy;

            return {
                status: 1,
                message: response.message || 'Login successful',
                total: response.total || '1',
                data: {
                    id: user.id,
                    name: deliveryBoy?.name || user.username || '',
                    email: user.email,
                    role_id: user.role_id,
                    delivery_boy_id: deliveryBoy?.id || 0,
                    delivery_boy_name: deliveryBoy?.name || '',
                    delivery_boy_mobile: deliveryBoy?.mobile || '',
                    delivery_boy_dob: deliveryBoy?.dob || '',
                    delivery_boy_father_name: deliveryBoy?.father_name || null,
                    delivery_boy_gender: deliveryBoy?.gender || null,
                    delivery_boy_job_type: deliveryBoy?.job_type || null,
                    delivery_boy_vehicle_type: deliveryBoy?.vehicle_type || null,
                    delivery_boy_shift: deliveryBoy?.shift || null,
                    delivery_boy_driving_license_url: deliveryBoy?.driving_license_url || '',
                    delivery_boy_national_identity_card_url: deliveryBoy?.national_identity_card_url || '',
                    delivery_boy_selfie_url: deliveryBoy?.selfie_url || '',
                    delivery_boy_pan_card_url: deliveryBoy?.pan_card_url || '',
                    delivery_boy_vehicle_rc_url: deliveryBoy?.vehicle_rc_url || '',
                    token: access_token,
                    token_type: 'Bearer',
                },
            };
        }
        throw new Error(response.message || 'Login failed');
    };

    const handleMobileLogin = async () => {
        // Validate mobile number
        if (!mobileNumber || mobileNumber.replace(/\D/g, '').length < 10) {
            showToast('Please enter a valid mobile number', 'error');
            return;
        }

        setIsLoading(true);

        try {
            // Send OTP using Firebase service
            const result = await OTPService.sendOTP(mobileNumber);
            
            if (result.success) {
                showToast('OTP sent successfully!', 'success');
                // Navigate to OTP verification
                navigation.navigate('OtpVerification', { mobileNumber });
            } else {
                showToast(result.message, 'error');
            }

        } catch (error) {
            console.error('Error sending OTP:', error);
            showToast('Failed to send OTP. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailLogin = async () => {
        // Validate email and password
        if (!email || !email.includes('@')) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        if (!password || password.length < 6) {
            showToast('Please enter a valid password', 'error');
            return;
        }

        setIsLoading(true);

        try {
            // Get FCM token and device ID
            let fcmToken: string | null = null;
            let deviceId: string | null = null;

            try {
                fcmToken = await FCMService.getFCMToken() || null;
            } catch (error) {
                console.error('Error getting FCM token:', error);
            }

            try {
                deviceId = await getDeviceId();
            } catch (error) {
                console.error('Error getting device ID:', error);
            }

            // Call email login API
            const response = await authAPI.loginWithEmail(email, password);
            
            // Transform response to match expected format
            const transformedResponse = transformEmailLoginResponse(response);

            // Dispatch login action (convert null to undefined for TypeScript)
            await dispatch(loginUser({ 
                ...transformedResponse, 
                fcmToken: fcmToken ?? undefined, 
                deviceId: deviceId ?? undefined 
            }));
            
            showToast('Login successful!', 'success');
            
            // Navigate to Dashboard after successful login
            setTimeout(() => {
                navigation.navigate('Dashboard');
            }, 1000);

        } catch (error: any) {
            console.error('Error during email login:', error);
            showToast(error.message || 'Login failed. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleContinue = () => {
        if (activeTab === 'mobile') {
            handleMobileLogin();
        } else {
            handleEmailLogin();
        }
    };

    const isValidMobileNumber = mobileNumber.replace(/\D/g, '').length >= 10;
    const isValidEmail = email.includes('@') && email.length > 5;
    const isValidPassword = password.length >= 6;
    const isValidForm = activeTab === 'mobile' ? isValidMobileNumber : (isValidEmail && isValidPassword);

    const handleInputFocus = () => {
        setIsInputFocused(true);
        formAnimation.stopAnimation();
        Animated.timing(formAnimation, {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
        }).start();
    };

    const handleInputBlur = () => {
        setIsInputFocused(false);
        formAnimation.stopAnimation();
        Animated.timing(formAnimation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }).start();
    };

    const resetToOriginalState = () => {
        setIsInputFocused(false);
        formAnimation.stopAnimation();
        Animated.timing(formAnimation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
        }).start();
    };

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            if (!isInputFocused) {
                setIsInputFocused(true);
                formAnimation.stopAnimation();
                Animated.timing(formAnimation, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: false,
                }).start();
            }
        });

        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', resetToOriginalState);

        return () => {
            keyboardDidShowListener?.remove();
            keyboardDidHideListener?.remove();
        };
    }, [isInputFocused]);

    // Reset form when switching tabs
    useEffect(() => {
        if (activeTab === 'mobile') {
            setEmail('');
            setPassword('');
        } else {
            setMobileNumber('');
        }
    }, [activeTab]);

    return (
        <ProtectedRoute requireAuth={false}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
            <StatusBar
                barStyle={isDark ? "light-content" : "dark-content"}
                backgroundColor="transparent"
                translucent
            />

            {/* Top 40% - Image Section with Overlay */}
            <Animated.View
                style={[
                    styles.imageSection,
                    {
                        paddingTop: top,
                        height: formAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [hp('50%'), 0]
                        }),
                        opacity: formAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 0]
                        })
                    }
                ]}
            >
                <Image
                    source={require('../../../assets/images/auth/b1.png')}
                    style={styles.backgroundImage}
                    resizeMode="cover"
                />
                <View style={styles.overlay} />

                {/* Header Buttons */}
                <View style={[styles.headerButtons, { top: top + verticalScale(SPACING.md) }]}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.backButtonIcon}>‹</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.themeToggleButton, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.9)' }]}
                        onPress={() => toggleTheme(isDark ? 'light' : 'dark')}
                        activeOpacity={0.8}
                    >
                        {isDark ? (
                            <Sun width={20} height={20} stroke={COLORS.gray900} />
                        ) : (
                            <Moon width={20} height={20} stroke={COLORS.gray900} />
                        )}
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* Bottom 60% - Login Form Section */}
            <Animated.View
                style={[
                    styles.formSection,
                    { backgroundColor: theme.colors.surface },
                    {
                        height: formAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [hp('60%'), hp('100%')]
                        }),
                        marginTop: formAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-verticalScale(SPACING['xl']), 0]
                        }),
                        transform: [{
                            translateY: formAnimation.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, hp('0%')]
                            })
                        }]
                    }
                ]}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={[styles.formContent, { paddingBottom: bottom + verticalScale(SPACING.lg) }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Welcome Text */}
                    <View style={styles.welcomeContainer}>
                        <Text style={[styles.welcomeTitle, { color: theme.colors.onSurface }]}>Hi👋, Welcome Back to Bringmart!</Text>
                        <Text style={[styles.welcomeSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                            {activeTab === 'mobile' ? 'Enter your mobile number to continue' : 'Enter your email and password to continue'}
                        </Text>
                    </View>

                    {/* Tab Switcher */}
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            style={[
                                styles.tab,
                                activeTab === 'mobile' && styles.tabActive,
                                { 
                                    backgroundColor: activeTab === 'mobile' ? theme.colors.primary : theme.colors.surfaceVariant,
                                    borderColor: activeTab === 'mobile' ? theme.colors.primary : theme.colors.outline,
                                }
                            ]}
                            onPress={() => setActiveTab('mobile')}
                            activeOpacity={0.7}
                        >
                            <Text style={[
                                styles.tabText,
                                { 
                                    color: activeTab === 'mobile' ? COLORS.white : theme.colors.onSurfaceVariant,
                                    fontWeight: activeTab === 'mobile' ? FONTS.weight.semibold : FONTS.weight.normal,
                                }
                            ]}>
                                Login with Mobile
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.tab,
                                activeTab === 'email' && styles.tabActive,
                                { 
                                    backgroundColor: activeTab === 'email' ? theme.colors.primary : theme.colors.surfaceVariant,
                                    borderColor: activeTab === 'email' ? theme.colors.primary : theme.colors.outline,
                                }
                            ]}
                            onPress={() => setActiveTab('email')}
                            activeOpacity={0.7}
                        >
                            <Text style={[
                                styles.tabText,
                                { 
                                    color: activeTab === 'email' ? COLORS.white : theme.colors.onSurfaceVariant,
                                    fontWeight: activeTab === 'email' ? FONTS.weight.semibold : FONTS.weight.normal,
                                }
                            ]}>
                                Login with Email
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Mobile Number Input */}
                    {activeTab === 'mobile' && (
                        <View style={styles.inputContainer}>
                            <CustomInput
                                label="Mobile Number"
                                placeholder="Enter 10 digit mobile number"
                                value={mobileNumber}
                                onChangeText={(text: string) => setMobileNumber(formatMobileNumber(text))}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                keyboardType="phone-pad"
                                maxLength={10}
                                leftIcon={
                                    <View style={styles.countryCodeContainer}>
                                        <Image
                                            source={require('../../../assets/images/flags/india.png')}
                                            style={styles.flagImage}
                                            resizeMode="contain"
                                        />
                                        <Text style={[styles.countryCode, { color: theme.colors.onSurfaceVariant }]}>+91</Text>
                                    </View>
                                }
                                containerStyle={styles.customInputContainer}
                            />
                        </View>
                    )}

                    {/* Email and Password Inputs */}
                    {activeTab === 'email' && (
                        <>
                            <View style={styles.inputContainer}>
                                <CustomInput
                                    label="Email"
                                    placeholder="Enter your email address"
                                    value={email}
                                    onChangeText={setEmail}
                                    onFocus={handleInputFocus}
                                    onBlur={handleInputBlur}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    containerStyle={styles.customInputContainer}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <CustomInput
                                    label="Password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChangeText={setPassword}
                                    onFocus={handleInputFocus}
                                    onBlur={handleInputBlur}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    containerStyle={styles.customInputContainer}
                                    rightIcon={
                                        <Ionicons
                                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                            size={moderateScale(20)}
                                            color={theme.colors.onSurfaceVariant}
                                        />
                                    }
                                    onRightIconPress={() => setShowPassword(!showPassword)}
                                />
                            </View>
                        </>
                    )}

                    {/* Continue Button */}
                    <View style={styles.buttonContainer}>
                        <CustomButton
                            title={isLoading ? (activeTab === 'mobile' ? "Sending OTP..." : "Logging in...") : "Continue"}
                            onPress={handleContinue}
                            disabled={!isValidForm || isLoading}
                            loading={isLoading}
                            fullWidth
                            size="small"
                            style={styles.continueButton}
                        />
                    </View>

                    {/* Create New Account Link */}
                    <View style={styles.signupContainer}>
                        <Text style={[styles.signupText, { color: theme.colors.onSurfaceVariant }]}>
                            New to Bringmart?{' '}
                            <Text style={styles.signupLink} onPress={() => navigation.navigate('Signup')}>
                                Create New Account
                            </Text>
                        </Text>
                    </View>

                    {/* Divider */}
                    <View style={[styles.divider, { backgroundColor: theme.colors.outline }]} />

                    {/* Terms and Privacy */}
                    <View style={styles.termsContainer}>
                        <Text style={[styles.termsText, { color: theme.colors.onSurfaceVariant }]}>
                            By continuing, you agree to our{' '}
                            <Text 
                                style={styles.termsLink} 
                                onPress={() => navigation.navigate('TermsAndConditions')}
                            >
                                Terms of Service
                            </Text>
                            {' '}and{' '}
                            <Text 
                                style={styles.termsLink} 
                                onPress={() => navigation.navigate('PrivacyPolicy')}
                            >
                                Privacy Policy
                            </Text>
                        </Text>
                    </View>
                </ScrollView>
            </Animated.View>

            </KeyboardAvoidingView>
        </ProtectedRoute>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },

    // Top 50% - Image Section
    imageSection: {
        height: hp('50%'),
        position: 'relative',
    },
    backgroundImage: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    headerButtons: {
        position: 'absolute',
        left: verticalScale(SPACING.md),
        right: verticalScale(SPACING.md),
        zIndex: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    backButton: {
        width: moderateScale(35),
        height: moderateScale(35),
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.md,
    },
    themeToggleButton: {
        width: moderateScale(35),
        height: moderateScale(35),
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.md,
    },
    backButtonIcon: {
        fontSize: moderateScale(24),
        color: COLORS.gray900,
        fontWeight: FONTS.weight.bold,
    },
    // Bottom 60% - Form Section
    formSection: {
        borderTopLeftRadius: BORDER_RADIUS.lg,
        borderTopRightRadius: BORDER_RADIUS.lg,
        overflow: 'hidden',
    },
    scrollView: {
        flex: 1,
    },
    formContent: {
        flexGrow: 1,
        paddingHorizontal: wp('4%'),
        paddingTop: verticalScale(SPACING['xl']),
    },

    // Welcome Section
    welcomeContainer: {
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        marginBottom: verticalScale(SPACING['md']),
    },
    welcomeTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
        fontWeight: TYPOGRAPHY.h2.fontWeight,
        marginBottom: verticalScale(SPACING.sm),
    },
    welcomeSubtitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(24),
    },

    // Tab Switcher
    tabContainer: {
        flexDirection: 'row',
        marginBottom: verticalScale(SPACING['md']),
        gap: scale(SPACING.sm),
    },
    tab: {
        flex: 1,
        paddingVertical: verticalScale(SPACING.sm),
        paddingHorizontal: scale(SPACING.md),
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabActive: {
        // Active styles are applied via backgroundColor
    },
    tabText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    },

    // Input Section
    inputContainer: {
        marginBottom: verticalScale(SPACING['md']),
    },
    customInputContainer: {
        marginBottom: 0,
    },
    countryCodeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: scale(SPACING.sm),
        paddingVertical: verticalScale(SPACING.xs),
        borderRightWidth: 1,
        borderRightColor: COLORS.gray200,
        minWidth: moderateScale(60),
    },
    flagImage: {
        width: moderateScale(20),
        height: moderateScale(15),
        marginRight: scale(SPACING.xs),
    },
    countryCode: {
        fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
        fontWeight: FONTS.weight.semibold,
    },

    // Button Section
    buttonContainer: {
        marginBottom: verticalScale(SPACING['sm']),
    },
    continueButton: {
        paddingVertical: verticalScale(10),
    },

    // Signup Link Section
    signupContainer: {
        alignItems: 'center',
        marginBottom: verticalScale(SPACING.sm),
    },
    signupText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        textAlign: 'center',
    },
    signupLink: {
        color: COLORS.primary,
        fontWeight: FONTS.weight.semibold,
    },

    // Divider
    divider: {
        height: 1,
        marginVertical: verticalScale(SPACING.lg),
        marginHorizontal: wp('0%'),
    },

    // Terms Section
    termsContainer: {
        alignItems: 'center',
        paddingHorizontal: wp('4%'),
        marginBottom: verticalScale(SPACING.xl),
    },
    termsText: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        textAlign: 'center',
        lineHeight: moderateScale(18),
    },
    termsLink: {
        color: COLORS.primary,
        fontWeight: FONTS.weight.medium,
    },
});

export default LoginScreen;
