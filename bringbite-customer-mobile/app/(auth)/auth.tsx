import React, { useState, useRef, useEffect, memo } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, ScrollView, 
    ActivityIndicator, ImageBackground, KeyboardAvoidingView,
    Platform, TouchableWithoutFeedback, Keyboard, Animated,
    Dimensions, StyleSheet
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
    const [isInputFocused, setIsInputFocused] = useState(false);
    const otpInputs = useRef<Array<TextInput | null>>([]);

    // Animations
    const heroFadeAnim = useRef(new Animated.Value(0)).current;
    
    // Focus Animations
    const focusAnim = useRef(new Animated.Value(0)).current;
    const btnEnableAnim = useRef(new Animated.Value(0)).current;
    const btnScaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Mount animations (Fade in background)
        Animated.timing(heroFadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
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

    const handleFocus = () => {
        setIsInputFocused(true);
        Animated.timing(focusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
    };

    const handleBlur = () => {
        setIsInputFocused(false);
        Animated.timing(focusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
    };

    const handlePhoneChange = (val: string) => {
        const cleaned = val.replace(/[^0-9]/g, '');
        setPhone(cleaned);
        
        // Button enable/disable transition
        if (cleaned.length === 10) {
            Animated.timing(btnEnableAnim, { toValue: 1, duration: 300, useNativeDriver: false }).start();
        } else if (phone.length === 10 && cleaned.length < 10) {
            Animated.timing(btnEnableAnim, { toValue: 0, duration: 300, useNativeDriver: false }).start();
        }
    };

    const handleSendOTP = () => {
        if (phone.length !== 10) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            setStep('otp');
            setTimer(30);
            setOtp(['', '', '', '', '', '']);
        }, 300); // Fast simulation
    };

    const handleVerifyOTP = (providedOtpString?: string) => {
        const otpString = providedOtpString || otp.join('');
        if (otpString.length !== 6) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            setShowLoginSheet(false);
            
            const isNewUser = true; // mock

            if (isNewUser) {
                router.push({ pathname: '/user-setup', params: { phone } });
            } else {
                useDispatchHook(login({ phone: '+91' + phone, name: 'User', email: '' }));
                if (router.canGoBack()) {
                    router.back();
                } else {
                    router.replace('/(tabs)' as any);
                }
            }
        }, 300); // Fast simulation
    };

    const handleResendOTP = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setTimer(30);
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
            handleVerifyOTP(newOtp.join(''));
        }
    };

    const handleOtpKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputs.current[index - 1]?.focus();
        }
    };

    const borderColor = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#E0E0E0', '#FF6B00']
    });

    const glowOpacity = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.2]
    });

    const btnTextColor = btnEnableAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#AAAAAA', '#FFFFFF']
    });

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
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={[StyleSheet.absoluteFillObject, { zIndex: 9999 }]}
                >
                    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                        <TouchableWithoutFeedback onPress={() => {
                            Keyboard.dismiss();
                            setShowLoginSheet(false);
                        }}>
                            <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.4)' }]} />
                        </TouchableWithoutFeedback>

                        <View style={{
                            backgroundColor: '#FFFFFF',
                            borderTopLeftRadius: 28,
                            borderTopRightRadius: 28,
                            paddingHorizontal: 24,
                            paddingTop: 16,
                            paddingBottom: insets.bottom + 16,
                            elevation: 25,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: -4 },
                            shadowOpacity: 0.1,
                            shadowRadius: 10,
                        }}>
                            <View style={{ width: 40, height: 5, backgroundColor: '#DDDDDD', borderRadius: 2.5, alignSelf: 'center', marginBottom: 16 }} />

                            {step === 'phone' ? (
                                <MemoizedPhoneInput 
                                    phone={phone}
                                    onPhoneChange={handlePhoneChange}
                                    onSendOTP={handleSendOTP}
                                    isLoading={isLoading}
                                    isInputFocused={isInputFocused}
                                    onFocus={handleFocus}
                                    onBlur={handleBlur}
                                    borderColor={borderColor}
                                    glowOpacity={glowOpacity}
                                    btnEnableAnim={btnEnableAnim}
                                    btnScaleAnim={btnScaleAnim}
                                    btnTextColor={btnTextColor}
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
                    </View>
                </KeyboardAvoidingView>
            )}
        </View>
    );
}
