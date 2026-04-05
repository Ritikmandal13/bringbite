import React, { useState, useRef, useEffect } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, ScrollView, 
    ActivityIndicator, ImageBackground, KeyboardAvoidingView,
    Platform, TouchableWithoutFeedback, Keyboard, Animated,
    Dimensions, Modal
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

    const handleOpenForm = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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

    const handleSendOTP = async () => {
        if (phone.length !== 10) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            setStep('otp');
            setTimer(30);
            setOtp(['', '', '', '', '', '']);
        }, 1500);
    };

    const handleVerifyOTP = async (providedOtpString?: string) => {
        const otpString = providedOtpString || otp.join('');
        if (otpString.length !== 6) return;
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);
            setShowLoginSheet(false);
            
            // TODO: Connect to OTP verify API
            const isNewUser = true; // mock — assume new user for now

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
        }, 1500);
    };

    const handleResendOTP = async () => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
            import('react-native').then(rn => rn.Keyboard.dismiss());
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
            
            {/* FULL SCREEN HERO IMAGE */}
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
                    {/* Bottom gradient fade for button visibility */}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.85)', 'rgba(0,0,0,1)']}
                        locations={[0.0, 0.4, 1]}
                        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260 }}
                    />
                    
                    {/* BACK BUTTON */}
                    <TouchableOpacity 
                        onPress={() => router.back()}
                        style={{ 
                            position: 'absolute', 
                            top: Math.max(insets.top, 20), 
                            left: 20, 
                            zIndex: 100,
                            width: 38,
                            height: 38,
                            borderRadius: 12, // Modern squircle
                            backgroundColor: 'rgba(255, 255, 255, 0.15)',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderWidth: 1,
                            borderColor: 'rgba(255, 255, 255, 0.2)'
                        }}
                    >
                        <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2.5} />
                    </TouchableOpacity>

                    {/* ALWAYS VISIBLE BOTTOM BUTTON */}
                    <View style={{ 
                        paddingHorizontal: 28, 
                        paddingBottom: Math.max(insets.bottom, 32)
                    }}>
                        <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 }}>
                            Hungry?
                        </Text>
                        <Text style={{ color: '#E5E7EB', fontSize: 16, fontWeight: '500', marginBottom: 24, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: {width: 0, height: 1}, textShadowRadius: 2 }}>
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
                                shadowColor: '#FF6B00',
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 8,
                                elevation: 8
                            }}
                        >
                            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '700' }}>Login to BringBite</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Animated.View>

            {/* NATIVE MODAL BOTTOM SHEET */}
            <Modal
                visible={showLoginSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowLoginSheet(false)}
            >
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ flex: 1 }}
                >
                    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                        {/* Dark Overlay Wrapper */}
                        <TouchableWithoutFeedback onPress={() => setShowLoginSheet(false)}>
                            <View style={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)' }} />
                        </TouchableWithoutFeedback>

                        {/* White Bottom Sheet Content */}
                        <View style={{
                            backgroundColor: '#FFFFFF',
                            borderTopLeftRadius: 28,
                            borderTopRightRadius: 28,
                            paddingHorizontal: 24,
                            paddingTop: 16,
                            paddingBottom: insets.bottom + 16,
                            maxHeight: SCREEN_HEIGHT * 0.45
                        }}>
                            {/* Drag Handle */}
                            <View style={{ width: 40, height: 5, backgroundColor: '#DDDDDD', borderRadius: 2.5, alignSelf: 'center', marginBottom: 16 }} />

                            {step === 'phone' ? (
                                <PhoneInputForm 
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
                                <OTPVerificationForm 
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
            </Modal>
        </View>
    );
}
