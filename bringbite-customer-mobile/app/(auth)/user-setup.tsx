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

export default function UserSetupScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { phone } = useLocalSearchParams();

    // States
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // Focus States
    const [isFocused, setIsFocused] = useState(false);
    const [isEmailFocused, setIsEmailFocused] = useState(false);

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

    // Name Animation Handlers
    const handleFocus = () => {
        setIsFocused(true);
        Animated.timing(focusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
        setError('');
    };
    const handleBlur = () => {
        setIsFocused(false);
        Animated.timing(focusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
    };
    const handleNameChange = (val: string) => {
        setName(val);
        const trimmed = val.trim();
        Animated.timing(btnEnableAnim, { 
            toValue: trimmed.length >= 2 ? 1 : 0, 
            duration: 300, 
            useNativeDriver: false 
        }).start();
        if (error) setError('');
    };

    // Email Animation Handlers
    const handleEmailFocus = () => {
        setIsEmailFocused(true);
        Animated.timing(emailFocusAnim, { toValue: 1, duration: 250, useNativeDriver: false }).start();
        setEmailError('');
    };
    const handleEmailBlur = () => {
        setIsEmailFocused(false);
        Animated.timing(emailFocusAnim, { toValue: 0, duration: 250, useNativeDriver: false }).start();
    };
    const handleEmailChange = (val: string) => {
        setEmail(val);
        if (emailError) setEmailError('');
    };

    const validateEmail = (e: string) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(e);
    };

    const handleSubmit = async () => {
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName || trimmedName.length < 2) {
            triggerHaptic('error');
            setError('Please enter your name to continue');
            return;
        }

        if (trimmedEmail && !validateEmail(trimmedEmail)) {
            triggerHaptic('error');
            setEmailError('Please enter a valid email address');
            return;
        }

        triggerHaptic('medium');

        setIsLoading(true);
        // Simulate API
        setTimeout(() => {
            setIsLoading(false);
            // TODO: POST /user/setup API call with name + phone
            dispatch(login({ 
                phone: '+91' + (phone || '9876543210'), 
                name: trimmedName, 
                email: trimmedEmail || '' 
            }));
            triggerHaptic('success');
            router.replace('/(tabs)' as any);
        }, 1000);
    };



    const borderColor = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#E0E0E0', '#FF6B00']
    });
    const glowOpacity = focusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.2]
    });
    const emailBorderColor = emailFocusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['#E0E0E0', '#FF6B00']
    });
    const emailGlowOpacity = emailFocusAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 0.2]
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
                                        shadowColor: '#FF6B00',
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: glowOpacity as any,
                                        shadowRadius: 6,
                                        elevation: isFocused ? 4 : 0
                                    }
                                ]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter your full name"
                                        placeholderTextColor="#A0A0A0"
                                        value={name}
                                        onChangeText={handleNameChange}
                                        onFocus={handleFocus}
                                        onBlur={handleBlur}
                                        autoFocus={true}
                                        autoCapitalize="words"
                                        maxLength={30}
                                        onSubmitEditing={() => {}}
                                    />
                                </Animated.View>
                                {error ? (
                                    <Text style={styles.errorText}>{error}</Text>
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
                                        shadowColor: '#FF6B00',
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: emailGlowOpacity as any,
                                        shadowRadius: 6,
                                        elevation: isEmailFocused ? 4 : 0
                                    }
                                ]}>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="email@example.com"
                                        placeholderTextColor="#A0A0A0"
                                        value={email}
                                        onChangeText={handleEmailChange}
                                        onFocus={handleEmailFocus}
                                        onBlur={handleEmailBlur}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoCorrect={false}
                                        onSubmitEditing={handleSubmit}
                                    />
                                </Animated.View>
                                {emailError ? (
                                    <Text style={styles.errorText}>{emailError}</Text>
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
                                onPress={handleSubmit}
                                activeOpacity={0.9}
                                disabled={isLoading || name.trim().length < 2}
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
