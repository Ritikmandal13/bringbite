import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, ImageBackground } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react-native';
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
    
    const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
    const isScrolledPastHeroRef = useRef(false);

    const handleScroll = (event) => {
        const offset = event.nativeEvent.contentOffset.y;
        const past = offset > 15;
        if (past !== isScrolledPastHeroRef.current) {
            isScrolledPastHeroRef.current = past;
            setIsScrolledPastHero(past);
        }
    };
    
    const [mode, setMode] = useState('login'); // 'login' or 'signup'
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [errors, setErrors] = useState({ name: '', email: '', password: '' });

    const validateForm = () => {
        let isValid = true;
        const newErrors = { name: '', email: '', password: '' };

        if (mode === 'signup') {
            const nameRegex = /^[A-Za-z\s]+$/;
            if (formData.name.trim().length < 2) {
                newErrors.name = 'Name must be at least 2 characters';
                isValid = false;
            } else if (!nameRegex.test(formData.name)) {
                newErrors.name = 'Name can only contain letters and spaces';
                isValid = false;
            }
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
            isValid = false;
        }

        const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
            isValid = false;
        } else if (!passwordRegex.test(formData.password)) {
            newErrors.password = 'Include 1 uppercase letter and 1 number';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleSubmit = () => {
        if (!validateForm()) return;

        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            // Dispatch login action into Redux
            dispatch(login({
                name: mode === 'signup' ? formData.name : 'Ritik',
                email: formData.email
            }));
            
            router.replace('/(tabs)');
        }, 1500);
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
            <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
                {isFocused && (
                    <StatusBar 
                        style={isScrolledPastHero ? "dark" : "light"} 
                        backgroundColor="transparent" 
                        translucent={true} 
                    />
                )}
                
                {/* Solid Background Block for Status Bar when scrolling down */}
                {isFocused && (
                   <View style={{ 
                       position: 'absolute', top: 0, left: 0, right: 0, 
                       height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
                       opacity: isScrolledPastHero ? 1 : 0
                   }} />
                )}

                <ScrollView 
                    showsVerticalScrollIndicator={false} 
                    contentContainerStyle={{ flexGrow: 1 }}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                >
                    
                    {/* Header Image Cover banner exactly like web view */}
                    <View className="h-[250px] relative w-full bg-[#03081F] overflow-hidden">
                        <ImageBackground 
                            source={{ uri: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop' }}
                            className="w-full h-full opacity-70"
                            resizeMode="cover"
                        />
                        {/* Gradients */}
                        <View className="absolute inset-0 bg-gradient-to-t from-[#03081F] via-[#03081F]/40 to-transparent" />
                        
                        {/* Back button */}
                        <TouchableOpacity 
                            onPress={() => router.replace('/(tabs)')} 
                            style={{ position: 'absolute', top: Math.max(insets.top, 10), left: 20 }}
                            className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md items-center justify-center border border-white/10 z-20"
                        >
                            <ArrowLeft size={16} color="white" />
                        </TouchableOpacity>

                    {/* Header Text Overlay overlaying visual layout titles */}
                    <View className="absolute bottom-6 left-6 right-6">
                        <View className="bg-[#FF8A00] self-start px-2 py-1 rounded-full mb-2 flex-row items-center gap-1">
                            <Sparkles size={10} color="white" />
                            <Text className="text-white text-[9px] font-black tracking-widest uppercase">Premium Delivery</Text>
                        </View>
                        <Text className="text-white text-3xl font-black tracking-tight leading-8">
                            {mode === 'login' ? 'Welcome back,' : 'Start your journey,'}{"\n"}
                            <Text className="text-primary">foodie.</Text>
                        </Text>
                    </View>
                </View>

                {/* Form Wrapper Body Layout container frame viewport view logic */}
                <View className="px-6 pt-6 flex-1 justify-center">
                    <Text className="text-2xl font-black text-dark tracking-tight mb-1">
                        {mode === 'login' ? 'Sign In' : 'Create Account'}
                    </Text>
                    <Text className="text-gray-500 font-semibold text-sm mb-6">
                        {mode === 'login' ? 'Access your gourmet rituals with ease.' : 'Join thousands of foodies near you.'}
                    </Text>

                    <View className="space-y-4">
                        {/* Full Name Field only visible in signup screen layouts */}
                        {mode === 'signup' && (
                            <View className="mb-4">
                                <Text className="text-[10px] font-black tracking-widest uppercase text-gray-500 mb-1.5 ml-1">Full Name</Text>
                                <View className={`flex-row items-center bg-gray-50 border-2 rounded-xl px-4 py-3.5 ${errors.name ? 'border-red-400' : 'border-gray-100'}`}>
                                    <User size={18} color={errors.name ? '#EF4444' : '#6B7280'} />
                                    <TextInput 
                                        className="flex-1 ml-3 text-dark font-semibold text-[15px]"
                                        placeholder="Eg: Ramesh Gupta"
                                        placeholderTextColor="#9CA3AF"
                                        value={formData.name}
                                        onChangeText={(v) => handleInputChange('name', v)}
                                    />
                                </View>
                                {errors.name && <Text className="text-red-500 text-[11px] font-bold mt-1 ml-1">{errors.name}</Text>}
                            </View>
                        )}

                        {/* Email Field Layout Component Framework inputs state */}
                        <View className="mb-4">
                            <Text className="text-[10px] font-black tracking-widest uppercase text-gray-500 mb-1.5 ml-1">Email Address</Text>
                            <View className={`flex-row items-center bg-gray-50 border-2 rounded-xl px-4 py-3.5 ${errors.email ? 'border-red-400' : 'border-gray-100'}`}>
                                <Mail size={18} color={errors.email ? '#EF4444' : '#6B7280'} />
                                <TextInput 
                                    className="flex-1 ml-3 text-dark font-semibold text-[15px]"
                                    placeholder="name@example.com"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={formData.email}
                                    onChangeText={(v) => handleInputChange('email', v)}
                                />
                            </View>
                            {errors.email && <Text className="text-red-500 text-[11px] font-bold mt-1 ml-1">{errors.email}</Text>}
                        </View>

                        {/* Password Input Panel view visibility frames design states toggles */}
                        <View className="mb-6">
                            <View className="flex-row justify-between items-center mb-1.5 ml-1">
                                <Text className="text-[10px] font-black tracking-widest uppercase text-gray-500">Password</Text>
                                {mode === 'login' && <TouchableOpacity><Text className="text-[10px] font-black text-primary uppercase tracking-widest">Forgot?</Text></TouchableOpacity>}
                            </View>
                            <View className={`flex-row items-center bg-gray-50 border-2 rounded-xl px-4 py-3.5 ${errors.password ? 'border-red-400' : 'border-gray-100'}`}>
                                <Lock size={18} color={errors.password ? '#EF4444' : '#6B7280'} />
                                <TextInput 
                                    className="flex-1 ml-3 text-dark font-semibold text-[15px]"
                                    placeholder="••••••••"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry={!showPassword}
                                    value={formData.password}
                                    onChangeText={(v) => handleInputChange('password', v)}
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    {showPassword ? <EyeOff size={18} color="#9CA3AF" /> : <Eye size={18} color="#9CA3AF" />}
                                </TouchableOpacity>
                            </View>
                            {errors.password && <Text className="text-red-500 text-[11px] font-bold mt-1 ml-1">{errors.password}</Text>}
                        </View>

                        {/* Submit Actions login forms */}
                        <TouchableOpacity 
                            onPress={handleSubmit}
                            disabled={isLoading}
                            className="w-full bg-[#03081F] py-4 rounded-xl items-center justify-center flex-row gap-2 shadow-lg shadow-gray-200"
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="white" />
                            ) : (
                                <>
                                    <Text className="text-white font-bold text-[15px] uppercase tracking-wider">
                                        {mode === 'login' ? 'Sign In' : 'Create Account'}
                                    </Text>
                                    <ArrowRight size={16} color="white" />
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Social OAuth Alternative fallbacks grid layouts buttons views screens framework */}
                    <View className="mt-8">
                        <View className="flex-row items-center justify-center mb-6">
                            <View className="flex-1 h-[1px] bg-gray-100" />
                            <Text className="mx-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Or continue with</Text>
                            <View className="flex-1 h-[1px] bg-gray-100" />
                        </View>

                        <View className="flex-row gap-4 mb-8">
                            <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-white border border-gray-100 py-3.5 rounded-xl shadow-sm">
                                <Text className="font-bold text-sm text-dark">Google</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-white border border-gray-100 py-3.5 rounded-xl shadow-sm">
                                <Text className="font-bold text-sm text-dark">Apple</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Toggle Auth mode bottom prompt frame screen views router replacement pointers */}
                    <View className="items-center mb-8">
                        <Text className="text-gray-500 font-semibold text-sm">
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                            <Text 
                                onPress={() => {
                                    setMode(mode === 'login' ? 'signup' : 'login');
                                    setErrors({ name: '', email: '', password: '' });
                                    setFormData({ name: '', email: '', password: '' });
                                }}
                                className="text-primary font-bold"
                            >
                                {mode === 'login' ? 'Sign up' : 'Sign in'}
                            </Text>
                        </Text>
                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
        </View>
    );
}
