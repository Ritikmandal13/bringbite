import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Animated, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { X, MapPin, Home, Briefcase, Minus, Check, ArrowLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation as setStoreLocation, createAddressThunk } from '~/src/store/slices/locationSlice';
import triggerHaptic from '~/src/utils/haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addressSaveSchema, AddressSaveFormData } from '~/src/validation/schemas';

const HOME_KEY = 'Home';
const WORK_KEY = 'Work';
const OTHER_KEY = 'Other';

const THEME = { orange: '#FF6B00', navy: '#1C1C2E', gray: '#888888', border: '#EEEEEE' };

export default function SaveAddressScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  
  const [selectedType, setSelectedType] = useState(HOME_KEY);

  // react-hook-form
  const { control, watch, formState: { errors, touchedFields } } = useForm<AddressSaveFormData>({
    resolver: zodResolver(addressSaveSchema),
    mode: 'onChange',
    defaultValues: { flatNumber: '', landmark: '' },
  });

  const flatNumberValue = watch('flatNumber');
  const landmarkValue = watch('landmark');

  // Focus states
  const [isFlatFocused, setIsFlatFocused] = useState(false);
  const [isLandmarkFocused, setIsLandmarkFocused] = useState(false);

  const fullAddress = params.fullAddress || "Address not provided";
  const title = params.title || "Selected Location";

  const btnScaleAnim = useRef(new Animated.Value(1)).current;

  const handleSaveAndContinue = () => {
    triggerHaptic('heavy');
    let displayTitle = selectedType;
    let combinedSubtitle = flatNumberValue ? `${flatNumberValue}, ${fullAddress}` : fullAddress;
    if (landmarkValue) combinedSubtitle = `${landmarkValue}, ${combinedSubtitle}`;

    dispatch(setStoreLocation({
      address: combinedSubtitle,
      lat: parseFloat(params.lat as string) || 0,
      lng: parseFloat(params.lng as string) || 0,
      title: displayTitle,
      subtitle: combinedSubtitle
    }));

    dispatch(createAddressThunk({
      type: selectedType,
      address: combinedSubtitle,
      lat: parseFloat(params.lat as string) || 0,
      lng: parseFloat(params.lng as string) || 0,
      isDefault: false
    }) as any);
    
    // Smooth transition
    setTimeout(() => {
      if (params.redirect === '/tiffin/checkout') {
         router.back();
         setTimeout(() => router.back(), 100);
      } else if (params.redirect) {
         router.navigate(params.redirect as any);
      } else {
         router.navigate('/(tabs)' as any);
      }
    }, 200);
  };

  const AddressTypeItem = ({ type, icon: IconComponent }: { type: string; icon: any }) => {
    const isSelected = selectedType === type;
    return (
      <TouchableOpacity
        onPress={() => { triggerHaptic('selection'); setSelectedType(type); }}
        activeOpacity={0.8}
        style={{
          flex: 1,
          height: 60,
          backgroundColor: isSelected ? '#FFF3EE' : '#FFFFFF',
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: isSelected ? THEME.orange : '#F2F2F2',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          shadowColor: isSelected ? THEME.orange : '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isSelected ? 0.1 : 0.02,
          shadowRadius: 8,
          elevation: isSelected ? 4 : 0,
        }}
      >
        <IconComponent size={18} color={isSelected ? THEME.orange : '#6B7280'} strokeWidth={isSelected ? 2.5 : 2} />
        <Text style={{ fontSize: 13, fontWeight: isSelected ? '800' : '600', color: isSelected ? THEME.orange : '#6B7280' }}>{type}</Text>
      </TouchableOpacity>
    );
  };

  // Determine border colors for inputs
  const getFlatBorderColor = () => {
    if (errors.flatNumber && touchedFields.flatNumber) return '#EF4444';
    if (isFlatFocused) return THEME.orange;
    if (touchedFields.flatNumber && !errors.flatNumber && flatNumberValue) return '#10B981';
    return '#F2F2F2';
  };

  const getLandmarkBorderColor = () => {
    if (errors.landmark && touchedFields.landmark) return '#EF4444';
    if (isLandmarkFocused) return THEME.orange;
    if (touchedFields.landmark && !errors.landmark && landmarkValue) return '#10B981';
    return '#F2F2F2';
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        
        {/* Modern Absolute Header */}
        <View style={{ 
            flexDirection: 'row', alignItems: 'center', 
            height: 60, paddingHorizontal: 16, 
            backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F2F2F2' 
        }}>
           <TouchableOpacity 
             onPress={() => { triggerHaptic('light'); router.back(); }} 
             style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}
           >
              <ArrowLeft size={18} color={THEME.navy} strokeWidth={2.5} />
           </TouchableOpacity>
           <Text style={{ flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: THEME.navy, marginRight: 40 }}>Save Delivery Address</Text>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView 
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            
            {/* Header: Delivering to Card */}
            <View style={{ marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center' }}>
                        <MapPin size={22} color={THEME.orange} strokeWidth={2.5} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.navy, letterSpacing: -0.5 }}>{title}</Text>
                        <Text style={{ fontSize: 13, color: '#666666', marginTop: 4, lineHeight: 18 }}>{fullAddress}</Text>
                        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 8 }}>
                            <Text style={{ color: THEME.orange, fontSize: 13, fontWeight: '800' }}>Change Location</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Separator Line */}
            <View style={{ height: 6, backgroundColor: '#FAFAFA', marginHorizontal: -20, marginBottom: 24 }} />

            {/* Address Type Selector */}
            <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.orange, letterSpacing: 1.5, marginBottom: 12, textTransform: 'uppercase' }}>Save As</Text>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
              <AddressTypeItem type={HOME_KEY} icon={Home} />
              <AddressTypeItem type={WORK_KEY} icon={Briefcase} />
              <AddressTypeItem type={OTHER_KEY} icon={MapPin} />
            </View>

            {/* Form Fields */}
            <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.orange, letterSpacing: 1.5, marginBottom: 12, textTransform: 'uppercase' }}>Building / Flat / Details</Text>
            
            {/* Flat details input */}
            <View style={{ marginBottom: 16 }}>
              <View style={{ 
                  backgroundColor: '#F9FAFB', borderRadius: 16, 
                  borderWidth: 1, borderColor: getFlatBorderColor(),
                  paddingHorizontal: 16, paddingVertical: 4,
                  shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 4
              }}>
                  <Controller
                    control={control}
                    name="flatNumber"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput 
                         style={{ height: 50, fontSize: 15, fontWeight: '600', color: THEME.navy }}
                         placeholder="Building Name / Flat No. (Optional)"
                         placeholderTextColor="#9CA3AF"
                         value={value}
                         onChangeText={onChange}
                         onFocus={() => setIsFlatFocused(true)}
                         onBlur={() => { onBlur(); setIsFlatFocused(false); }}
                      />
                    )}
                  />
              </View>
              {errors.flatNumber && touchedFields.flatNumber && (
                <Text style={{ fontSize: 12, color: '#EF4444', fontWeight: '600', marginTop: 4, marginLeft: 4 }}>
                  {errors.flatNumber.message}
                </Text>
              )}
            </View>

            <View style={{ marginBottom: 16 }}>
              <View style={{ 
                  backgroundColor: '#F9FAFB', borderRadius: 16, 
                  borderWidth: 1, borderColor: getLandmarkBorderColor(),
                  paddingHorizontal: 16, paddingVertical: 4,
              }}>
                  <Controller
                    control={control}
                    name="landmark"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput 
                         style={{ height: 50, fontSize: 15, fontWeight: '600', color: THEME.navy }}
                         placeholder="Nearby Landmark (Optional)"
                         placeholderTextColor="#9CA3AF"
                         value={value}
                         onChangeText={onChange}
                         onFocus={() => setIsLandmarkFocused(true)}
                         onBlur={() => { onBlur(); setIsLandmarkFocused(false); }}
                      />
                    )}
                  />
              </View>
              {errors.landmark && touchedFields.landmark && (
                <Text style={{ fontSize: 12, color: '#EF4444', fontWeight: '600', marginTop: 4, marginLeft: 4 }}>
                  {errors.landmark.message}
                </Text>
              )}
            </View>

          </ScrollView>
        </KeyboardAvoidingView>

        {/* Footer: Confirm Button */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: Math.max(insets.bottom + 12, 24), borderTopWidth: 1, borderTopColor: '#F2F2F2' }}>
            <TouchableOpacity
                activeOpacity={1}
                onPressIn={() => Animated.spring(btnScaleAnim, { toValue: 0.97, useNativeDriver: true }).start()}
                onPressOut={() => Animated.spring(btnScaleAnim, { toValue: 1, useNativeDriver: true }).start()}
                onPress={handleSaveAndContinue}
            >
                <Animated.View style={{
                    height: 54, backgroundColor: THEME.orange,
                    borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                    shadowColor: THEME.orange, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 5,
                    transform: [{ scale: btnScaleAnim }]
                }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.2 }}>Confirm and Save Address</Text>
                </Animated.View>
            </TouchableOpacity>
        </View>

      </SafeAreaView>
    </View>
  );
}
