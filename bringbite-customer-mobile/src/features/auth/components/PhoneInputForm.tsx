import React, { memo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { Check } from 'lucide-react-native';

interface PhoneInputFormProps {
    phone: string;
    onPhoneChange: (val: string) => void;
    onSendOTP: () => void;
    isLoading: boolean;
    isInputFocused: boolean;
    onFocus: () => void;
    onBlur: () => void;
    borderColor: any;
    glowOpacity: any;
    btnEnableAnim: any;
    btnScaleAnim: any;
    btnTextColor: any;
}

export const PhoneInputForm = memo<PhoneInputFormProps>(({
    phone,
    onPhoneChange,
    onSendOTP,
    isLoading,
    isInputFocused,
    onFocus,
    onBlur,
    borderColor,
    glowOpacity,
    btnEnableAnim,
    btnScaleAnim,
    btnTextColor
}) => {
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

    return (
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
                    onChangeText={onPhoneChange}
                    onFocus={onFocus}
                    onBlur={onBlur}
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
                onPress={onSendOTP}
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
    );
});
