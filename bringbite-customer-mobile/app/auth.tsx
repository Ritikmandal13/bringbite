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
import { login } from '../src/store/slices/userSlice';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Image } from 'react-native';

const customHeroBg = require('../assets/images/login-Page.png');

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
    const [otp, setOtp] = useState(['', '', '', '']);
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

    const handlePressIn = () => {
        if (phone.length === 10 && !isLoading) {
            Animated.spring(btnScaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
        }
    };

    const handlePressOut = () => {
        if (phone.length === 10 && !isLoading) {
            Animated.spring(btnScaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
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
                    router.replace('/(tabs)');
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
                                <View>
                                    <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 }}>
                                        Login or Sign up
                                    </Text>
                                    <Text style={{ fontSize: 13, color: '#888888', marginBottom: 20 }}>
                                        Enter your mobile number to continue
                                    </Text>

                                    {/* Phone Input Field */}
                                    <Animated.View style={{
                                        height: 56,
                                        borderRadius: 14,
                                        borderWidth: 1.5,
                                        borderColor: borderColor as any,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        backgroundColor: '#FFFFFF',
                                        shadowColor: '#FF6B00',
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: glowOpacity as any,
                                        shadowRadius: 6,
                                        marginBottom: 12,
                                        elevation: isInputFocused ? 4 : 0
                                    }}>
                                        <View style={{ 
                                            paddingHorizontal: 16, 
                                            height: '60%', 
                                            justifyContent: 'center', 
                                            borderRightWidth: 1, 
                                            borderRightColor: '#E5E7EB' 
                                        }}>
                                            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1A1A1A' }}>🇮🇳 +91</Text>
                                        </View>
                                        <TextInput 
                                            style={{
                                                flex: 1,
                                                height: '100%',
                                                paddingHorizontal: 16,
                                                fontSize: 16,
                                                fontWeight: '600',
                                                color: '#1A1A1A',
                                                letterSpacing: 1.5
                                            }}
                                            placeholder="00000 00000"
                                            placeholderTextColor="#D1D5DB"
                                            keyboardType="phone-pad"
                                            maxLength={10}
                                            value={phone}
                                            onChangeText={handlePhoneChange}
                                            onFocus={handleFocus}
                                            onBlur={handleBlur}
                                        />
                                        {phone.length === 10 && (
                                            <View style={{ paddingRight: 16 }}>
                                                <Check size={20} color="#10B981" strokeWidth={3} />
                                            </View>
                                        )}
                                    </Animated.View>

                                    {/* Get OTP Button */}
                                    <TouchableOpacity 
                                        activeOpacity={1}
                                        onPressIn={handlePressIn} 
                                        onPressOut={handlePressOut} 
                                        onPress={handleSendOTP}
                                        disabled={phone.length !== 10 || isLoading}
                                        style={{ marginBottom: 16 }}
                                    >
                                        <Animated.View style={{ 
                                            width: '100%', 
                                            height: 56, 
                                            borderRadius: 14, 
                                            overflow: 'hidden',
                                            backgroundColor: '#E8E8E8',
                                            transform: [{ scale: btnScaleAnim }]
                                        }}>
                                            <Animated.View style={{ 
                                                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                                                backgroundColor: '#FF6B00',
                                                opacity: btnEnableAnim 
                                            }} />
                                            
                                            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                                {isLoading ? (
                                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                                ) : (
                                                    <Animated.Text style={{ 
                                                        fontWeight: phone.length === 10 ? '700' : '600', 
                                                        fontSize: 16, 
                                                        color: btnTextColor as any
                                                    }}>
                                                        Get OTP  →
                                                    </Animated.Text>
                                                )}
                                            </View>
                                        </Animated.View>
                                    </TouchableOpacity>

                                    {/* Terms Text */}
                                    <View>
                                        <Text style={{ textAlign: 'center', fontSize: 12, color: '#9CA3AF', lineHeight: 20 }}>
                                            By continuing, you agree to our{' '}
                                            <Text onPress={() => {}} style={{ color: '#FF6B00', textDecorationLine: 'underline' }}>Terms of Service</Text>
                                            {' '}and{' '}
                                            <Text onPress={() => {}} style={{ color: '#FF6B00', textDecorationLine: 'underline' }}>Privacy Policy</Text>
                                        </Text>
                                    </View>
                                </View>
                            ) : (
                                <View>
                                    <View style={{ marginBottom: 16 }}>
                                        <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 4 }}>
                                            Enter OTP
                                        </Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Text style={{ fontSize: 13, color: '#888888' }}>
                                                OTP sent to +91 ******{phone.slice(-4)}
                                            </Text>
                                            <TouchableOpacity 
                                                onPress={async () => {
                                                    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                                    setStep('phone');
                                                }} 
                                                style={{ marginLeft: 8 }}
                                                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                                            >
                                                <Text style={{ color: '#FF6B00', fontWeight: '600', fontSize: 14 }}>Change</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                                        {otp.map((digit, index) => (
                                            <TextInput
                                                key={index}
                                                ref={(ref) => { otpInputs.current[index] = ref; }}
                                                style={{
                                                    width: 48,
                                                    height: 56,
                                                    backgroundColor: digit ? '#FFF3E0' : '#FFFFFF',
                                                    borderRadius: 12,
                                                    borderWidth: 1.5,
                                                    borderColor: '#FF6B00',
                                                    textAlign: 'center',
                                                    fontSize: 24,
                                                    fontWeight: '700',
                                                    color: '#1A1A1A'
                                                }}
                                                keyboardType="numeric"
                                                maxLength={1}
                                                value={digit}
                                                onChangeText={(val) => handleOtpChange(val, index)}
                                                onKeyPress={(e) => handleOtpKeyPress(e, index)}
                                                cursorColor="#FF6B00"
                                            />
                                        ))}
                                    </View>

                                    <TouchableOpacity 
                                        activeOpacity={0.9}
                                        onPress={() => handleVerifyOTP()}
                                        disabled={isLoading || otp.join('').length !== 6}
                                    >
                                        <View style={{ 
                                            width: '100%', 
                                            height: 56, 
                                            borderRadius: 14, 
                                            overflow: 'hidden',
                                            backgroundColor: otp.join('').length === 6 ? '#FF6B00' : '#E8E8E8'
                                        }}>
                                            <View style={{ flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
                                                {isLoading ? (
                                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                                ) : (
                                                    <Text style={{ 
                                                        fontWeight: '700', 
                                                        fontSize: 16, 
                                                        color: otp.join('').length === 6 ? '#FFFFFF' : '#AAAAAA' 
                                                    }}>
                                                        Verify OTP
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                    </TouchableOpacity>

                                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 }}>
                                        <Text style={{ color: '#6B7280', fontSize: 13, fontWeight: '500', marginRight: 4 }}>
                                            Didn't receive the OTP?
                                        </Text>
                                        {timer > 0 ? (
                                            <Text style={{ color: '#9CA3AF', fontWeight: '700', fontSize: 13 }}>Resend in {timer}s</Text>
                                        ) : (
                                            <TouchableOpacity onPress={handleResendOTP} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                                                <Text style={{ color: '#FF6B00', fontWeight: '700', fontSize: 13 }}>Resend OTP</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}
