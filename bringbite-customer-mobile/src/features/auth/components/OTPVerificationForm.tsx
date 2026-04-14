import React, { memo, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpSchema, OTPFormData } from '~/src/validation/schemas';

interface OTPVerificationFormProps {
    phone: string;
    otp: string[];
    onOtpChange: (value: string, index: number) => void;
    onOtpKeyPress: (e: any, index: number) => void;
    onVerifyOTP: () => void;
    onResendOTP: () => void;
    onChangePhone: () => void;
    isLoading: boolean;
    timer: number;
    otpInputs: any;
}

export const OTPVerificationForm = memo<OTPVerificationFormProps>(({
    phone,
    otp,
    onOtpChange,
    onOtpKeyPress,
    onVerifyOTP,
    onResendOTP,
    onChangePhone,
    isLoading,
    timer,
    otpInputs
}) => {
    const combinedOtp = otp.join('');

    // react-hook-form for validation state tracking
    const { setValue, formState: { errors, isValid }, trigger } = useForm<OTPFormData>({
        resolver: zodResolver(otpSchema),
        mode: 'onChange',
        defaultValues: { otp: '' },
    });

    // Track whether user has started typing OTP
    const hasTouched = useRef(false);
    const errorFadeAnim = useRef(new Animated.Value(0)).current;

    // Sync OTP array with react-hook-form
    useEffect(() => {
        const combined = otp.join('');
        if (combined.length > 0) hasTouched.current = true;
        setValue('otp', combined, { shouldValidate: true });
        trigger('otp');
    }, [otp]);

    const hasError = hasTouched.current && !!errors.otp && combinedOtp.length > 0 && combinedOtp.length < 6;

    // Error fade animation
    useEffect(() => {
        Animated.timing(errorFadeAnim, {
            toValue: hasError ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [hasError]);

    // Per-digit border color logic
    const getDigitBorderColor = (digit: string, index: number) => {
        if (digit) {
            return isValid ? '#10B981' : '#FF6B00';
        }
        if (hasError && hasTouched.current) {
            return '#EF4444';
        }
        return '#E0E0E0';
    };

    const getDigitBgColor = (digit: string) => {
        if (digit) return '#FFF3E0';
        return '#FFFFFF';
    };

    return (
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
                        onPress={onChangePhone} 
                        style={{ marginLeft: 8 }}
                        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
                    >
                        <Text style={{ color: '#FF6B00', fontWeight: '600', fontSize: 14 }}>Change</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                {otp.map((digit, index) => (
                    <TextInput
                        key={index}
                        ref={(ref) => { otpInputs.current[index] = ref; }}
                        style={{
                            width: 48,
                            height: 56,
                            backgroundColor: getDigitBgColor(digit),
                            borderRadius: 12,
                            borderWidth: 1.5,
                            borderColor: getDigitBorderColor(digit, index),
                            textAlign: 'center',
                            fontSize: 24,
                            fontWeight: '700',
                            color: '#1A1A1A'
                        }}
                        keyboardType="numeric"
                        maxLength={1}
                        value={digit}
                        onChangeText={(val) => {
                            const cleaned = val.replace(/[^0-9]/g, '');
                            onOtpChange(cleaned, index);
                        }}
                        onKeyPress={(e) => onOtpKeyPress(e, index)}
                        cursorColor="#FF6B00"
                    />
                ))}
            </View>

            {/* Error Message */}
            <Animated.Text style={{
                opacity: errorFadeAnim,
                fontSize: 12,
                color: '#EF4444',
                fontWeight: '600',
                marginBottom: 12,
                marginLeft: 4,
                minHeight: 16,
            }}>
                {errors.otp?.message || ''}
            </Animated.Text>

            <TouchableOpacity 
                activeOpacity={0.9}
                onPress={onVerifyOTP}
                disabled={isLoading || !isValid}
            >
                <View style={{ 
                    width: '100%', 
                    height: 56, 
                    borderRadius: 14, 
                    overflow: 'hidden',
                    backgroundColor: isValid ? '#FF6B00' : '#E8E8E8'
                }}>
                    <View style={{ flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
                        {isLoading ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                            <Text style={{ 
                                fontWeight: '700', 
                                fontSize: 16, 
                                color: isValid ? '#FFFFFF' : '#AAAAAA' 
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
                    <TouchableOpacity onPress={onResendOTP} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        <Text style={{ color: '#FF6B00', fontWeight: '700', fontSize: 13 }}>Resend OTP</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
});
