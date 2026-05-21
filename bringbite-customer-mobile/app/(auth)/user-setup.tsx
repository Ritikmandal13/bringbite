import React, { useState, useRef, useEffect } from 'react';
import { 
    View, Text, TextInput, TouchableOpacity, Animated, 
    KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator, Image, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useDispatch } from 'react-redux';
import { login } from '~/src/store/slices/userSlice';
import { StatusBar } from 'expo-status-bar';
import triggerHaptic from '~/src/utils/haptics';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { userSetupSchema, UserSetupFormData } from '~/src/validation/schemas';
import { authService } from '~/src/services/authService';
import { Alert } from 'react-native';

export default function UserSetupScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { phone } = useLocalSearchParams();

    // react-hook-form with STRICT validation
    const { 
        control, 
        handleSubmit, 
        formState: { errors, isValid, touchedFields, dirtyFields }, 
        watch 
    } = useForm<UserSetupFormData>({
        resolver: zodResolver(userSetupSchema),
        mode: 'onChange', // CRITICAL: Validates on every keystroke
        reValidateMode: 'onChange',
        defaultValues: { 
            name: '', 
            email: '' 
        },
    });

    const nameValue = watch('name');
    const emailValue = watch('email');

    // States
    const [isLoading, setIsLoading] = useState(false);
    
    // Focus States
    const [isFocused, setIsFocused] = useState(false);
    const [isEmailFocused, setIsEmailFocused] = useState(false);

    // Warning states for blocked input
    const [nameWarning, setNameWarning] = useState('');

    // Track if user has started typing (for showing errors only after interaction)
    const hasNameInteraction = dirtyFields.name || (nameValue && nameValue.length > 0);
    const hasEmailInteraction = dirtyFields.email || (emailValue && emailValue.length > 0);

    // Animations
    const logoScaleAnim = useRef(new Animated.Value(0.5)).current;
    const logoOpacAnim = useRef(new Animated.Value(0)).current;
    const titleTransY = useRef(new Animated.Value(20)).current;
    const titleOpacAnim = useRef(new Animated.Value(0)).current;
    const inputTransY = useRef(new Animated.Value(20)).current;
    const inputOpacAnim = useRef(new Animated.Value(0)).current;
    const btnOpacAnim = useRef(new Animated.Value(0)).current;
    
    // Interaction Animations
    const focusAnim = useRef(new Animated.Value(0)).current;
    const emailFocusAnim = useRef(new Animated.Value(0)).current;
    const btnEnableAnim = useRef(new Animated.Value(0)).current;

    // Error fade animations
    const nameErrorFade = useRef(new Animated.Value(0)).current;
    const emailErrorFade = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Mount Sequence
        Animated.stagger(100, [
            Animated.parallel([
                Animated.timing(logoScaleAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(logoOpacAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(titleTransY, { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(titleOpacAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(inputTransY, { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(inputOpacAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
            Animated.timing(btnOpacAnim, { toValue: 1, duration: 500, useNativeDriver: true })
        ]).start();
    }, []);

    // Button enable animation driven by form validity
    useEffect(() => {
        Animated.timing(btnEnableAnim, { 
            toValue: isValid ? 1 : 0, 
            duration: 300, 
            useNativeDriver: false 
        }).start();
    }, [isValid]);

    // Name error fade - only show after user has typed at least 1 character
    const hasNameError = !!errors.name && hasNameInteraction;
    useEffect(() => {
        Animated.timing(nameErrorFade, {
            toValue: hasNameError ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [hasNameError]);

    // Email error fade - only show after user has typed something
    const hasEmailError = !!errors.email && hasEmailInteraction && emailValue.length > 0;
    useEffect(() => {
        Animated.timing(emailErrorFade, {
            toValue: hasEmailError ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [hasEmailError]);

    // Name field - valid state (green border when valid and has interaction)
    const isNameValid = !errors.name && hasNameInteraction && nameValue && nameValue.trim().length >= 2;
    // Email field - valid state (green border when valid email provided, or empty is also valid)
    const isEmailValid = !errors.email && hasEmailInteraction && (emailValue.length === 0 || (emailValue.length > 0 && !errors.email));

    // Name Animation Handlers
    const handleFocus = () => {
        setIsFocused(true);
        Animated.timing(focusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
    };
    const handleBlur = () => {
        setIsFocused(false);
        Animated.timing(focusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
    };

    // Email Animation Handlers
    const handleEmailFocus = () => {
        setIsEmailFocused(true);
        Animated.timing(emailFocusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
    };
    const handleEmailBlur = () => {
        setIsEmailFocused(false);
        Animated.timing(emailFocusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
    };

    const onSubmit = async (data: UserSetupFormData) => {
        triggerHaptic('medium');
        setIsLoading(true);
        
        try {
            const response: any = await authService.setupProfile(data.name.trim(), data.email.trim());
            
            if (response.success) {
                // Update local state with the actual data from server
                dispatch(login(response.data.customer));
                triggerHaptic('success');
                router.replace('/(tabs)' as any);
            } else {
                Alert.alert('Setup Failed', response.message || 'Could not save profile details.');
                triggerHaptic('error');
            }
        } catch (error: any) {
            console.error('[UserSetup] Error:', error);
            Alert.alert('Error', error.message || 'Something went wrong while setting up your profile.');
            triggerHaptic('error');
        } finally {
            setIsLoading(false);
        }
    };

    const onSubmitError = () => {
        triggerHaptic('error');
    };

    // Border colors adapt to error/valid state
    const nameBorderBase = hasNameError ? '#EF4444' : isNameValid ? '#10B981' : '#E0E0E0';
    const nameBorderFocus = hasNameError ? '#EF4444' : isNameValid ? '#10B981' : '#FF6B00';
    const borderColor = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [nameBorderBase, nameBorderFocus]
    });
    const nameGlowColor = hasNameError ? '#EF4444' : isNameValid ? '#10B981' : '#FF6B00';
    const glowOpacity = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [hasNameError ? 0.15 : 0, 0.2]
    });

    const emailBorderBase = hasEmailError ? '#EF4444' : isEmailValid ? '#10B981' : '#E0E0E0';
    const emailBorderFocus = hasEmailError ? '#EF4444' : isEmailValid ? '#10B981' : '#FF6B00';
    const emailBorderColor = emailFocusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [emailBorderBase, emailBorderFocus]
    });
    const emailGlowColor = hasEmailError ? '#EF4444' : isEmailValid ? '#10B981' : '#FF6B00';
    const emailGlowOpacity = emailFocusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [hasEmailError ? 0.15 : 0, 0.2]
    });

    const btnTextColor = btnEnableAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#AAAAAA', '#FFFFFF']
    });
    const btnBgColor = btnEnableAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#E8E8E8', '#FF6B00']
    });

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            
            <KeyboardAvoidingView 
                style={styles.keyboardView} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContent} 
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* TOP GROUP AREA */}
                    <View style={styles.topSection}>
                        <Animated.View style={[styles.logoContainer, { opacity: logoOpacAnim, transform: [{ scale: logoScaleAnim }] }]}>
                            <Image 
                                source={require('~/src/assets/images/logo.png')} 
                                style={{ width: 180, height: 60 }} 
                                resizeMode="contain"
                            />
                        </Animated.View>

                        <Animated.View style={{ alignItems: 'center', opacity: titleOpacAnim, transform: [{ translateY: titleTransY }] }}>
                            <Text style={styles.mainTitle}>Welcome to BringBite!</Text>
                            <Text style={styles.subTitle}>Let's set up your profile real quick</Text>
                        </Animated.View>
                        
                        <View style={styles.divider} />
                        
                        <Animated.View style={{ opacity: inputOpacAnim, transform: [{ translateY: inputTransY }] }}>
                            {/* NAME INPUT */}
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>What should we call you?</Text>
                                <Animated.View style={[
                                    styles.inputWrapper, { 
                                        borderColor: borderColor as any,
                                        shadowColor: nameGlowColor,
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: glowOpacity as any,
                                        shadowRadius: 6,
                                        elevation: isFocused ? 4 : (hasNameError ? 2 : 0)
                                    }
                                ]}>
                                    <Controller
                                        control={control}
                                        name="name"
                                        render={({ field: { onChange, onBlur: fieldBlur, value }, fieldState: { error } }) => (
                                            <TextInput
                                                style={styles.input}
                                                placeholder="Enter your full name"
                                                placeholderTextColor="#A0A0A0"
                                                value={value}
                                                onChangeText={(text) => {
                                                    // Check if user tried to enter invalid characters
                                                    const hasInvalidChars = /[^a-zA-Z\s]/.test(text);
                                                    
                                                    if (hasInvalidChars) {
                                                        // Show persistent warning when invalid characters are attempted
                                                        setNameWarning('Name can only contain letters and spaces');
                                                        triggerHaptic('warning');
                                                    } else {
                                                        // Clear warning when input becomes valid
                                                        setNameWarning('');
                                                    }
                                                    
                                                    // STRICT: Only allow letters and spaces, block everything else
                                                    const cleaned = text.replace(/[^a-zA-Z\s]/g, '');
                                                    // Prevent consecutive spaces
                                                    const noConsecutiveSpaces = cleaned.replace(/\s{2,}/g, ' ');
                                                    // Prevent leading space
                                                    const noLeadingSpace = noConsecutiveSpaces.startsWith(' ') 
                                                        ? noConsecutiveSpaces.trimStart() 
                                                        : noConsecutiveSpaces;
                                                    onChange(noLeadingSpace);
                                                }}
                                                onFocus={handleFocus}
                                                onBlur={() => { fieldBlur(); handleBlur(); }}
                                                autoFocus={true}
                                                autoCapitalize="words"
                                                maxLength={30}
                                                onSubmitEditing={() => {}}
                                            />
                                        )}
                                    />
                                </Animated.View>
                                {hasNameError ? (
                                    <Animated.Text style={[styles.errorText, { opacity: nameErrorFade }]}>
                                        {errors.name?.message}
                                    </Animated.Text>
                                ) : nameWarning ? (
                                    <Text style={[styles.errorText, { opacity: 1 }]}>
                                        {nameWarning}
                                    </Text>
                                ) : (
                                    <Text style={styles.hintText}>This will appear on your orders & profile</Text>
                                )}
                            </View>

                            {/* EMAIL INPUT */}
                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>
                                    Email address{' '}
                                    <Text style={{ color: '#9CA3AF', fontWeight: '400' }}>(optional)</Text>
                                </Text>
                                <Animated.View style={[
                                    styles.inputWrapper, { 
                                        borderColor: emailBorderColor as any,
                                        shadowColor: emailGlowColor,
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: emailGlowOpacity as any,
                                        shadowRadius: 6,
                                        elevation: isEmailFocused ? 4 : (hasEmailError ? 2 : 0)
                                    }
                                ]}>
                                    <Controller
                                        control={control}
                                        name="email"
                                        render={({ field: { onChange, onBlur: fieldBlur, value }, fieldState: { error } }) => (
                                            <TextInput
                                                style={styles.input}
                                                placeholder="email@example.com"
                                                placeholderTextColor="#A0A0A0"
                                                value={value}
                                                onChangeText={(text) => {
                                                    // Enforce max length client-side
                                                    if (text.length > 254) {
                                                        return; // Block input beyond 254 chars
                                                    }
                                                    onChange(text);
                                                }}
                                                onFocus={handleEmailFocus}
                                                onBlur={() => { fieldBlur(); handleEmailBlur(); }}
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                autoCorrect={false}
                                                maxLength={254}
                                                onSubmitEditing={handleSubmit(onSubmit, onSubmitError)}
                                            />
                                        )}
                                    />
                                </Animated.View>
                                {hasEmailError ? (
                                    <Animated.Text style={[styles.errorText, { opacity: emailErrorFade }]}>
                                        {errors.email?.message}
                                    </Animated.Text>
                                ) : (
                                    <Text style={styles.hintText}>We'll send order updates here</Text>
                                )}
                            </View>
                        </Animated.View>
                    </View>

                    {/* FLEXIBLE SPACE FORCES BOTTOM SECTION DOWN */}
                    <View style={{ flex: 1 }} />

                    {/* BOTTOM SECTION */}
                    <View style={{ paddingBottom: 32 }}>
                        <Animated.View style={[{ opacity: btnOpacAnim }]}>
                            <TouchableOpacity 
                                onPress={handleSubmit(onSubmit, onSubmitError)}
                                activeOpacity={0.9}
                                disabled={isLoading || !isValid}
                            >
                                <Animated.View style={[styles.buttonWrapper, { backgroundColor: btnBgColor as any }]}>
                                    <View style={styles.buttonContent}>
                                        {isLoading ? (
                                            <ActivityIndicator color="#FFFFFF" />
                                        ) : (
                                            <Animated.Text style={[styles.buttonText, { color: btnTextColor as any }]}>
                                                Continue
                                            </Animated.Text>
                                        )}
                                    </View>
                                </Animated.View>
                            </TouchableOpacity>


                        </Animated.View>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
    },
    topSection: {
        marginTop: 10,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
        marginTop: 20,
    },
    mainTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#111827',
        marginBottom: 6,
        textAlign: 'center',
    },
    subTitle: {
        fontSize: 13,
        color: '#6B7280',
        textAlign: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginVertical: 24,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 12,
    },
    inputWrapper: {
        height: 56,
        borderWidth: 1.5,
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
    },
    input: {
        flex: 1,
        paddingHorizontal: 16,
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    hintText: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 8,
    },
    errorText: {
        color: '#EF4444',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 8,
    },
    buttonWrapper: {
        width: '100%',
        height: 56,
        borderRadius: 14,
        overflow: 'hidden',
    },
    buttonContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        fontSize: 18,
        fontWeight: '800',
    }
});
