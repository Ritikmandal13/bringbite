import React, { useState, useRef, useEffect, memo } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, ScrollView, 
    ActivityIndicator, ImageBackground, KeyboardAvoidingView,
    Platform, TouchableWithoutFeedback, Keyboard, Animated,
    Dimensions, StyleSheet, Alert
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { login } from "~/src/store/slices/userSlice";
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '~/src/services/authService';
import { PhoneInputForm } from '~/src/features/auth/components/PhoneInputForm';
import { OTPVerificationForm } from '~/src/features/auth/components/OTPVerificationForm';

const customHeroBg = require('~/assets/images/login-Page.png');

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Memoize forms to prevent parent re-renders from slowing down keystrokes
const MemoizedPhoneInput = memo(PhoneInputForm);
const MemoizedOTPVerification = memo(OTPVerificationForm);

export default function AuthScreen() {
    const router = useRouter();
    const useDispatchHook = useDispatch();
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();
    
    // Auth State
    const [showLoginSheet, setShowLoginSheet] = useState(false);
    const [step, setStep] = useState<'welcome' | 'phone' | 'otp'>('welcome');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const otpInputs = useRef<Array<TextInput | null>>([]);

    // Animations
    const heroFadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Mount animations (Fade in background)
        Animated.timing(heroFadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }, []);

    useEffect(() => {
        // Keyboard listeners
        const keyboardWillShow = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            (e) => {
                setKeyboardHeight(e.endCoordinates.height);
            }
        );
        const keyboardWillHide = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => {
                setKeyboardHeight(0);
            }
        );

        return () => {
            keyboardWillShow.remove();
            keyboardWillHide.remove();
        };
    }, []);

    useEffect(() => {
        let interval: any;
        if (step === 'otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleOpenForm = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setStep('phone');
        setShowLoginSheet(true);
    };

    const handlePhoneChange = (val: string) => {
        setPhone(val);
    };

    const handleSendOTP = async () => {
        if (phone.length !== 10) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsLoading(true);

        try {
            const response: any = await authService.sendOtp('+91' + phone);
            if (response.success) {
                setStep('otp');
                setTimer(30);
                setOtp(['', '', '', '', '', '']);
            } else {
                Alert.alert("Error", response.message || "Failed to send OTP");
            }
        } catch (error: any) {
            Alert.alert("Error", error.message || "Failed to send OTP");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (providedOtpString?: string | any) => {
        const otpString = typeof providedOtpString === 'string' ? providedOtpString : otp.join('');
        if (otpString.length !== 6) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsLoading(true);

        try {
            const response: any = await authService.verifyOtp('+91' + phone, otpString);
            
            if (response.success) {
                setShowLoginSheet(false);
                
                const { token, isNewUser, customer } = response.data;
                if (token) {
                    await AsyncStorage.setItem('userToken', token);
                }

                if (isNewUser) {
                    router.push({ pathname: '/user-setup', params: { phone: '+91' + phone } });
                } else {
                    useDispatchHook(login(customer));
                    if (router.canGoBack()) {
                        router.back();
                    } else {
                        router.replace('/(tabs)' as any);
                    }
                }
            } else {
                Alert.alert("Error", response.message || "Invalid OTP");
            }
        } catch (error: any) {
            Alert.alert("Error", error.message || "Failed to verify OTP");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        handleSendOTP();
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < 5) {
            otpInputs.current[index + 1]?.focus();
        }

        if (newOtp.join('').length === 6) {
            Keyboard.dismiss();
        }
    };

    const handleOtpKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputs.current[index - 1]?.focus();
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000000' }}>
            <StatusBar style="light" translucent backgroundColor="transparent" />
            
            <Animated.View style={{ flex: 1, opacity: heroFadeAnim }}>
                <ImageBackground 
                    source={customHeroBg}
                    style={{ 
                        width: '100%', 
                        height: SCREEN_HEIGHT + (insets.top || 0), 
                        top: -(insets.top || 0),
                        position: 'absolute',
                        backgroundColor: '#000000'
                    }}
                    resizeMode="cover"
                />
                
                <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.85)', 'rgba(0,0,0,1)']}
                        locations={[0.0, 0.4, 1]}
                        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260 }}
                    />
                    
                    <TouchableOpacity 
                        onPress={() => router.back()}
                        style={{ 
                            position: 'absolute', 
                            top: Math.max(insets.top, 20), 
                            left: 20, 
                            zIndex: 100,
                            width: 38,
                            height: 38,
                            borderRadius: 12,
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderWidth: 1,
                            borderColor: 'rgba(255, 255, 255, 0.2)'
                        }}
                    >
                        <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2.5} />
                    </TouchableOpacity>

                    <View style={{ 
                        paddingHorizontal: 28, 
                        paddingBottom: Math.max(insets.bottom, 20) + 48
                    }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginBottom: 8 }}>
                            Hungry?
                        </Text>
                        <Text style={{ color: '#E5E7EB', fontSize: 16, fontWeight: '500', marginBottom: 24 }}>
                            Get your favorite food delivered in 30 minutes.
                        </Text>
                        
                        <TouchableOpacity 
                            activeOpacity={0.9} 
                            onPress={handleOpenForm}
                            style={{
                                backgroundColor: '#FF6B00',
                                height: 56,
                                borderRadius: 14,
                                alignItems: 'center',
                                justifyContent: 'center',
                                elevation: 8
                            }}
                        >
                            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '700' }}>Login to BringBite</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>

            {showLoginSheet && (
                <View style={[StyleSheet.absoluteFillObject, { zIndex: 9999 }]}>
                    <TouchableWithoutFeedback onPress={() => {
                        Keyboard.dismiss();
                        setShowLoginSheet(false);
                    }}>
                        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />
                    </TouchableWithoutFeedback>

                    <View style={{ 
                        position: 'absolute', 
                        bottom: 0, 
                        left: 0, 
                        right: 0,
                        marginBottom: keyboardHeight 
                    }}>
                        <TouchableWithoutFeedback>
                            <View style={{
                                backgroundColor: '#FFFFFF',
                                borderTopLeftRadius: 28,
                                borderTopRightRadius: 28,
                                paddingHorizontal: 24,
                                paddingTop: 16,
                                paddingBottom: Math.max(insets.bottom, 16),
                                elevation: 25,
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: -4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 10,
                            }}>
                                <View style={{ width: 40, height: 5, backgroundColor: '#DDDDDD', borderRadius: 2.5, alignSelf: 'center', marginBottom: 16 }} />

                                {step === 'phone' ? (
                                    <MemoizedPhoneInput 
                                        onPhoneChange={handlePhoneChange}
                                        onSendOTP={handleSendOTP}
                                        isLoading={isLoading}
                                    />
                                ) : (
                                    <MemoizedOTPVerification 
                                        phone={phone}
                                        otp={otp}
                                        onOtpChange={handleOtpChange}
                                        onOtpKeyPress={handleOtpKeyPress}
                                        onVerifyOTP={handleVerifyOTP}
                                        onResendOTP={handleResendOTP}
                                        onChangePhone={() => setStep('phone')}
                                        isLoading={isLoading}
                                        timer={timer}
                                        otpInputs={otpInputs}
                                    />
                                )}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </View>
            )}
        </View>
    );
}
