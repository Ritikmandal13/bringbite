import React, { memo, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { Check } from 'lucide-react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { phoneSchema, PhoneFormData } from '~/src/validation/schemas';

interface PhoneInputFormProps {
    onPhoneChange: (val: string) => void;
    onSendOTP: () => void;
    isLoading: boolean;
}

export const PhoneInputForm = memo<PhoneInputFormProps>(({
    onPhoneChange,
    onSendOTP,
    isLoading,
}) => {
    const { control, formState: { errors, isValid, touchedFields }, watch } = useForm<PhoneFormData>({
        resolver: zodResolver(phoneSchema),
        mode: 'onChange',
        defaultValues: { phone: '' },
    });

    const phoneValue = watch('phone');

    // Animations
    const focusAnim = useRef(new Animated.Value(0)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;
    const btnEnableAnim = useRef(new Animated.Value(0)).current;
    const btnScaleAnim = useRef(new Animated.Value(1)).current;
    const errorFadeAnim = useRef(new Animated.Value(0)).current;

    const hasError = !!errors.phone && (phoneValue.length > 0 || touchedFields.phone);
    const isFieldValid = isValid;

    // Drive border color based on error/valid/focus state
    const borderColor = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [
            hasError ? '#EF4444' : isFieldValid ? '#10B981' : '#E0E0E0',
            hasError ? '#EF4444' : isFieldValid ? '#10B981' : '#FF6B00',
        ],
    });

    const glowColor = hasError ? '#EF4444' : isFieldValid ? '#10B981' : '#FF6B00';

    // Btn enable transition
    useEffect(() => {
        Animated.timing(btnEnableAnim, {
            toValue: isValid ? 1 : 0,
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [isValid]);

    // Error fade animation
    useEffect(() => {
        Animated.timing(errorFadeAnim, {
            toValue: hasError ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [hasError]);

    // Sync phone value to parent
    useEffect(() => {
        onPhoneChange(phoneValue);
    }, [phoneValue]);

    const btnTextColor = btnEnableAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#AAAAAA', '#FFFFFF'],
    });

    const handleFocus = () => {
        Animated.timing(focusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
        Animated.timing(glowOpacity, { toValue: 0.2, duration: 250, useNativeDriver: false }).start();
    };

    const handleBlur = () => {
        Animated.timing(focusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
        Animated.timing(glowOpacity, { toValue: hasError ? 0.15 : 0, duration: 250, useNativeDriver: false }).start();
    };

    const handlePressIn = () => {
        if (isValid && !isLoading) {
            Animated.spring(btnScaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
        }
    };

    const handlePressOut = () => {
        if (isValid && !isLoading) {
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
                shadowColor: glowColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: glowOpacity as any,
                shadowRadius: 6,
                marginBottom: 4,
                elevation: hasError ? 3 : isFieldValid ? 2 : 0,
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
                <Controller
                    control={control}
                    name="phone"
                    render={({ field: { onChange, onBlur: fieldBlur, value } }) => (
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
                            value={value}
                            onChangeText={(val) => {
                                const cleaned = val.replace(/[^0-9]/g, '');
                                onChange(cleaned);
                            }}
                            onFocus={handleFocus}
                            onBlur={() => { fieldBlur(); handleBlur(); }}
                        />
                    )}
                />
                {isFieldValid && (
                    <View style={{ paddingRight: 16 }}>
                        <Check size={20} color="#10B981" strokeWidth={3} />
                    </View>
                )}
            </Animated.View>

            {/* Error Message */}
            <Animated.Text style={{
                opacity: errorFadeAnim,
                fontSize: 12,
                color: '#EF4444',
                fontWeight: '600',
                marginBottom: 8,
                marginLeft: 4,
                minHeight: 16,
            }}>
                {errors.phone?.message || ''}
            </Animated.Text>

            {/* Get OTP Button */}
            <TouchableOpacity 
                activeOpacity={1}
                onPressIn={handlePressIn} 
                onPressOut={handlePressOut} 
                onPress={onSendOTP}
                disabled={!isValid || isLoading}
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
                                fontWeight: isValid ? '700' : '600', 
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
