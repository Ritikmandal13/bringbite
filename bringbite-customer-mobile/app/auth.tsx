import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, ImageBackground } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Smartphone, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { login } from '../src/store/slices/userSlice';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';

export default function AuthScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const isFocused = useIsFocused();
    
    // Guest mode global state logic
    // TODO: Replace with real auth token check on auth state
    const [step, setStep] = useState<'phone' | 'otp'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState(['', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const otpInputs = useRef<Array<TextInput | null>>([]);

    useEffect(() => {
        let interval: any;
        if (step === 'otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleSendOTP = () => {
        if (phone.length !== 10) return;
        setIsLoading(true);
        // TODO: Connect backend here to send OTP via SMS/Firebase
        setTimeout(() => {
            setIsLoading(false);
            setStep('otp');
            setTimer(30);
            setOtp(['', '', '', '']);
        }, 600);
    };

    const handleVerifyOTP = () => {
        if (otp.join('').length !== 4) return;
        setIsLoading(true);
        // TODO: Connect backend here to verify OTP
        setTimeout(() => {
            setIsLoading(false);
            dispatch(login({ phone: '+91' + phone, name: 'Guest User', email: '' })); // TODO: Replace with real auth token check and user info
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/(tabs)');
            }
        }, 600);
    };

    const handleResendOTP = () => {
        setTimer(30);
        // TODO: Connect backend here to resend OTP
    };

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < 3) {
            otpInputs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputs.current[index - 1]?.focus();
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
                {isFocused && (
                    <StatusBar style="light" backgroundColor="transparent" translucent={true} />
                )}

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 20 }}>
                    <View className="h-[250px] relative w-full bg-[#03081F] overflow-hidden">
                        <ImageBackground 
                            source={{ uri: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop' }}
                            className="w-full h-full opacity-70"
                            resizeMode="cover"
                        />
                        <View className="absolute inset-0 bg-gradient-to-t from-[#03081F] via-[#03081F]/40 to-transparent" />
                        
                        <TouchableOpacity 
                            onPress={() => {
                                if (step === 'otp') {
                                    setStep('phone');
                                } else {
                                    if (router.canGoBack()) router.back();
                                    else router.replace('/(tabs)');
                                }
                            }} 
                            style={{ position: 'absolute', top: Math.max(insets.top, 10), left: 20 }}
                            className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md items-center justify-center border border-white/10 z-20"
                        >
                            <ArrowLeft size={16} color="white" />
                        </TouchableOpacity>

                        <View className="absolute bottom-6 left-6 right-6">
                            <Text className="text-white text-3xl font-black tracking-tight leading-[38px]">
                                {step === 'phone' ? 'Welcome to\n' : 'Verify your\n'}
                                <Text className="text-[#FF8A00]">{step === 'phone' ? 'BringBite.' : 'Number.'}</Text>
                            </Text>
                        </View>
                    </View>

                    <View className="px-6 pt-8 flex-1">
                        {step === 'phone' ? (
                            <View className="flex-1">
                                <Text className="text-2xl font-black text-gray-900 tracking-tight mb-2">
                                    Login or Sign up
                                </Text>
                                <Text className="text-gray-500 font-semibold text-sm mb-8">
                                    Enter your mobile number to proceed.
                                </Text>

                                <View className="mb-6">
                                    <View className="flex-row items-center">
                                        <View className="bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3.5 mr-3 flex-row items-center h-[56px] justify-center">
                                            <Text className="text-gray-900 font-bold text-[16px]">🇮🇳 +91</Text>
                                        </View>
                                        <View className="flex-1 flex-row items-center bg-gray-50 border-2 border-gray-100 rounded-xl px-4 h-[56px] focus-within:border-[#FF8A00]">
                                            <Smartphone size={18} color="#6B7280" />
                                            <TextInput 
                                                className="flex-1 ml-3 text-gray-900 font-bold text-[16px] tracking-widest h-full"
                                                placeholder="0000 000 000"
                                                placeholderTextColor="#9CA3AF"
                                                keyboardType="numeric"
                                                maxLength={10}
                                                value={phone}
                                                onChangeText={(val) => setPhone(val.replace(/[^0-9]/g, ''))}
                                            />
                                        </View>
                                    </View>
                                </View>

                                <TouchableOpacity 
                                    onPress={handleSendOTP}
                                    disabled={isLoading || phone.length !== 10}
                                    style={{
                                        backgroundColor: phone.length === 10 ? '#FF8A00' : '#E5E7EB',
                                        shadowColor: phone.length === 10 ? '#FF8A00' : 'transparent',
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 8,
                                        elevation: phone.length === 10 ? 5 : 0
                                    }}
                                    className="w-full py-4 rounded-xl items-center justify-center flex-row gap-2 mt-4"
                                >
                                    {isLoading ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <Text className={`font-bold text-[15px] uppercase tracking-wider ${phone.length === 10 ? 'text-white' : 'text-gray-400'}`}>
                                            Send OTP
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                <Text className="text-center text-gray-400 text-[11px] font-medium mt-6 px-4">
                                    By continuing, you agree to our Terms & Privacy Policy
                                </Text>
                            </View>
                        ) : (
                            <View className="flex-1">
                                <View className="flex-row justify-between items-center mb-8">
                                    <View>
                                        <Text className="text-2xl font-black text-gray-900 tracking-tight mb-2">
                                            Enter OTP
                                        </Text>
                                        <Text className="text-gray-500 font-medium text-sm">
                                            OTP sent to +91 ******{phone.slice(-4)}
                                        </Text>
                                    </View>
                                    <TouchableOpacity onPress={() => setStep('phone')} className="bg-orange-50 px-3 py-1.5 rounded-full">
                                        <Text className="text-[#FF8A00] font-bold text-xs uppercase">Change</Text>
                                    </TouchableOpacity>
                                </View>

                                <View className="flex-row justify-between mb-8 px-2">
                                    {otp.map((digit, index) => (
                                        <TextInput
                                            key={index}
                                            ref={(ref) => { otpInputs.current[index] = ref; }}
                                            className={`w-[60px] h-[60px] bg-gray-50 rounded-2xl border-2 text-center text-2xl font-black tracking-wider text-gray-900 ${digit ? 'border-[#FF8A00]' : 'border-gray-100'}`}
                                            keyboardType="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChangeText={(val) => handleOtpChange(val, index)}
                                            onKeyPress={(e) => handleOtpKeyPress(e, index)}
                                        />
                                    ))}
                                </View>

                                <TouchableOpacity 
                                    onPress={handleVerifyOTP}
                                    disabled={isLoading || otp.join('').length !== 4}
                                    style={{
                                        backgroundColor: otp.join('').length === 4 ? '#FF8A00' : '#E5E7EB',
                                        shadowColor: otp.join('').length === 4 ? '#FF8A00' : 'transparent',
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 8,
                                        elevation: otp.join('').length === 4 ? 5 : 0
                                    }}
                                    className="w-full py-4 rounded-xl items-center justify-center flex-row gap-2"
                                >
                                    {isLoading ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <Text className={`font-bold text-[15px] uppercase tracking-wider ${otp.join('').length === 4 ? 'text-white' : 'text-gray-400'}`}>
                                            Verify OTP
                                        </Text>
                                    )}
                                </TouchableOpacity>

                                <View className="flex-row justify-center items-center mt-6">
                                    <Text className="text-gray-500 font-medium text-sm mr-2">
                                        Didn't receive the OTP?
                                    </Text>
                                    {timer > 0 ? (
                                        <Text className="text-gray-400 font-bold text-sm">Resend in {timer}s</Text>
                                    ) : (
                                        <TouchableOpacity onPress={handleResendOTP}>
                                            <Text className="text-[#FF8A00] font-bold text-sm">Resend OTP</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        )}
                    </View>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
