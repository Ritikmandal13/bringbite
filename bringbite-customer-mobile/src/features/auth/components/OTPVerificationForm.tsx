import React, { memo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';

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
                        onChangeText={(val) => onOtpChange(val, index)}
                        onKeyPress={(e) => onOtpKeyPress(e, index)}
                        cursorColor="#FF6B00"
                    />
                ))}
            </View>

            <TouchableOpacity 
                activeOpacity={0.9}
                onPress={onVerifyOTP}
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
                    <TouchableOpacity onPress={onResendOTP} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                        <Text style={{ color: '#FF6B00', fontWeight: '700', fontSize: 13 }}>Resend OTP</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
});
