import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, StyleSheet, Animated } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Search, MapPin, Home, Briefcase } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '~/src/store/slices/locationSlice';
import MapView, { Marker } from 'react-native-maps';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import triggerHaptic from '~/src/utils/haptics';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addAddressSchema, AddAddressFormData } from '~/src/validation/schemas';

const THEME = { orange: '#E8500A', navy: '#1C1C2E', gray: '#888888', border: '#EEEEEE', bg: '#FAF9F7' };

export default function AddAddressScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const mapRef = useRef(null);

    // react-hook-form
    const { control, handleSubmit, setValue, watch, formState: { errors, isValid, touchedFields }, trigger } = useForm<AddAddressFormData>({
        resolver: zodResolver(addAddressSchema),
        mode: 'onChange',
        defaultValues: {
            details: '',
            area: '',
            city: '',
            stateRegion: '',
            pincode: '',
            customLabel: '',
        },
    });

    const [label, setLabel] = useState('Home');
    const [coordinates, setCoordinates] = useState({ latitude: 18.5204, longitude: 73.8567 }); // Pune default
    const [isSaving, setIsSaving] = useState(false);

    // Focus states for each field
    const [focusedField, setFocusedField] = useState<string | null>(null);

    // Error fade animations
    const areaErrorFade = useRef(new Animated.Value(0)).current;
    const cityErrorFade = useRef(new Animated.Value(0)).current;
    const stateErrorFade = useRef(new Animated.Value(0)).current;
    const pincodeErrorFade = useRef(new Animated.Value(0)).current;
    const customLabelErrorFade = useRef(new Animated.Value(0)).current;

    const hasAreaError = !!errors.area && touchedFields.area;
    const hasCityError = !!errors.city && touchedFields.city;
    const hasStateError = !!errors.stateRegion && touchedFields.stateRegion;
    const hasPincodeError = !!errors.pincode && touchedFields.pincode;
    const hasCustomLabelError = !!errors.customLabel && touchedFields.customLabel;

    // Error fade effects
    useEffect(() => {
        Animated.timing(areaErrorFade, { toValue: hasAreaError ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    }, [hasAreaError]);
    useEffect(() => {
        Animated.timing(cityErrorFade, { toValue: hasCityError ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    }, [hasCityError]);
    useEffect(() => {
        Animated.timing(stateErrorFade, { toValue: hasStateError ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    }, [hasStateError]);
    useEffect(() => {
        Animated.timing(pincodeErrorFade, { toValue: hasPincodeError ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    }, [hasPincodeError]);
    useEffect(() => {
        Animated.timing(customLabelErrorFade, { toValue: hasCustomLabelError ? 1 : 0, duration: 200, useNativeDriver: true }).start();
    }, [hasCustomLabelError]);

    const watchedValues = watch();

    const getFieldBorderColor = (fieldName: string) => {
        const error = (errors as any)[fieldName];
        const touched = (touchedFields as any)[fieldName];
        const value = (watchedValues as any)[fieldName];
        
        if (error && touched) return '#EF4444';
        if (focusedField === fieldName) return THEME.orange;
        if (touched && !error && value && value.length > 0) return '#10B981';
        return THEME.border;
    };

    const onSubmit = (data: AddAddressFormData) => {
        triggerHaptic('heavy');
        setIsSaving(true);

        const fullLabel = label === 'Other' ? (data.customLabel || 'Other Location') : label;
        const formattedAddress = `${data.details ? data.details + ', ' : ''}${data.area ? data.area + ', ' : ''}${data.city ? data.city + ', ' : ''}${data.stateRegion ? data.stateRegion + ' ' : ''}${data.pincode}`;

        const newAddress = {
            id: Date.now().toString(),
            title: fullLabel,
            address: formattedAddress.trim().replace(/^,/, '').trim(),
            lat: coordinates.latitude,
            lng: coordinates.longitude,
        };

        dispatch(setLocation(newAddress));

        setTimeout(() => {
            router.back();
        }, 600);
    };

    // Determine if form can submit (required: area, city, state, pincode)
    const canSubmit = isValid && !isSaving;

    return (
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
           <StatusBar style="dark" />
           <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
               
               {/* Header */}
               <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, zIndex: 10, backgroundColor: '#FFFFFF' }}>
                 <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                   <ArrowLeft size={20} color={THEME.navy} />
                 </TouchableOpacity>
                 <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800', color: THEME.navy, marginRight: 40 }}>Add New Address</Text>
               </View>

               {/* Google Places Autocomplete */}
               <View style={{ paddingHorizontal: 16, paddingBottom: 12, backgroundColor: '#FFFFFF', zIndex: 100, height: 60 }}>
                   <GooglePlacesAutocomplete
                        placeholder="Search your delivery address..."
                        fetchDetails={true}
                        onPress={(data, detailsData = null) => {
                            const lat = detailsData?.geometry?.location?.lat;
                            const lng = detailsData?.geometry?.location?.lng;
                            
                            if (lat && lng) {
                                setCoordinates({ latitude: lat, longitude: lng });
                                (mapRef.current as any)?.animateToRegion({
                                    latitude: lat,
                                    longitude: lng,
                                    latitudeDelta: 0.005,
                                    longitudeDelta: 0.005,
                                });

                                // Parse Address Components
                                let foundArea = '', foundCity = '', foundState = '', foundPin = '';
                                detailsData.address_components.forEach((c: any) => {
                                    if (c.types.includes('sublocality') || c.types.includes('neighborhood')) foundArea = c.long_name;
                                    if (c.types.includes('locality')) foundCity = c.long_name;
                                    if (c.types.includes('administrative_area_level_1')) foundState = c.short_name;
                                    if (c.types.includes('postal_code')) foundPin = c.long_name;
                                });

                                // Set values and trigger validation
                                setValue('area', foundArea || data.structured_formatting?.main_text || '', { shouldValidate: true, shouldTouch: true });
                                setValue('city', foundCity, { shouldValidate: true, shouldTouch: true });
                                setValue('stateRegion', foundState, { shouldValidate: true, shouldTouch: true });
                                setValue('pincode', foundPin, { shouldValidate: true, shouldTouch: true });
                            }
                        }}
                        query={{
                            key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
                            language: 'en'
                        }}
                        styles={{
                            container: { flex: 0 },
                            textInputContainer: { height: 48, borderRadius: 12, backgroundColor: '#F5F5F5', paddingHorizontal: 12, borderWidth: 1, borderColor: THEME.border },
                            textInput: { height: 48, fontSize: 14, color: THEME.navy, backgroundColor: 'transparent', marginLeft: 8 },
                            listView: { position: 'absolute', top: 52, zIndex: 1000, elevation: 10, backgroundColor: '#FFFFFF', borderRadius: 12, borderColor: '#F0F0F0', borderWidth: 1 },
                            row: { padding: 14, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
                        }}
                        renderLeftButton={() => <Search size={18} color={THEME.gray} style={{ marginTop: 14 }} />}
                   />
               </View>

               <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
               <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 120 }}>
                   
                   {/* Full Map */}
                   <View style={{ height: 260, position: 'relative', zIndex: -1 }}>
                       <MapView 
                          ref={mapRef}
                          style={{ flex: 1 }}
                          initialRegion={{
                              latitude: coordinates.latitude,
                              longitude: coordinates.longitude,
                              latitudeDelta: 0.01,
                              longitudeDelta: 0.01,
                          }}
                       >
                          <Marker 
                             coordinate={coordinates} 
                             pinColor={THEME.orange} 
                             draggable 
                             onDragEnd={(e) => { triggerHaptic('medium'); setCoordinates(e.nativeEvent.coordinate); }}
                          />
                       </MapView>
                       
                       <View style={{ position: 'absolute', bottom: 16, alignSelf: 'center', left: 0, right: 0, alignItems: 'center', pointerEvents: 'none' }}>
                           <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 }}>
                               <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.gray }}>Drag pin to your exact location</Text>
                           </View>
                       </View>
                   </View>

                   {/* Form Block */}
                   <View style={{ padding: 20 }}>
                       
                       <View style={{ marginBottom: 16 }}>
                          <Controller
                            control={control}
                            name="details"
                            render={({ field: { onChange, onBlur, value } }) => (
                              <TextInput 
                                style={[styles.input, { borderColor: getFieldBorderColor('details') }]} 
                                placeholder="Flat no., Floor, Landmark (helps delivery partner)" 
                                value={value} 
                                onChangeText={onChange} 
                                onFocus={() => setFocusedField('details')}
                                onBlur={() => { onBlur(); setFocusedField(null); }}
                                placeholderTextColor={THEME.gray} 
                                maxLength={100} 
                              />
                            )}
                          />
                       </View>
                       
                       <View style={{ flexDirection: 'row', gap: 12, marginBottom: 4 }}>
                          <View style={{ flex: 1 }}>
                            <Controller
                              control={control}
                              name="area"
                              render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput 
                                  style={[styles.input, { borderColor: getFieldBorderColor('area') }]} 
                                  value={value} 
                                  onChangeText={onChange}
                                  onFocus={() => setFocusedField('area')}
                                  onBlur={() => { onBlur(); setFocusedField(null); }}
                                  placeholder="Area / Street" 
                                  placeholderTextColor={THEME.gray} 
                                />
                              )}
                            />
                            {hasAreaError && (
                              <Animated.Text style={[styles.errorText, { opacity: areaErrorFade }]}>
                                {errors.area?.message}
                              </Animated.Text>
                            )}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Controller
                              control={control}
                              name="city"
                              render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput 
                                  style={[styles.input, { borderColor: getFieldBorderColor('city') }]} 
                                  value={value} 
                                  onChangeText={onChange}
                                  onFocus={() => setFocusedField('city')}
                                  onBlur={() => { onBlur(); setFocusedField(null); }}
                                  placeholder="City" 
                                  placeholderTextColor={THEME.gray} 
                                />
                              )}
                            />
                            {hasCityError && (
                              <Animated.Text style={[styles.errorText, { opacity: cityErrorFade }]}>
                                {errors.city?.message}
                              </Animated.Text>
                            )}
                          </View>
                       </View>

                       <View style={{ marginBottom: 12 }} />

                       <View style={{ flexDirection: 'row', gap: 12, marginBottom: 4 }}>
                          <View style={{ flex: 1 }}>
                            <Controller
                              control={control}
                              name="stateRegion"
                              render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput 
                                  style={[styles.input, { borderColor: getFieldBorderColor('stateRegion') }]} 
                                  value={value} 
                                  onChangeText={onChange}
                                  onFocus={() => setFocusedField('stateRegion')}
                                  onBlur={() => { onBlur(); setFocusedField(null); }}
                                  placeholder="State" 
                                  placeholderTextColor={THEME.gray} 
                                />
                              )}
                            />
                            {hasStateError && (
                              <Animated.Text style={[styles.errorText, { opacity: stateErrorFade }]}>
                                {errors.stateRegion?.message}
                              </Animated.Text>
                            )}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Controller
                              control={control}
                              name="pincode"
                              render={({ field: { onChange, onBlur, value } }) => (
                                <TextInput 
                                  style={[styles.input, { borderColor: getFieldBorderColor('pincode') }]} 
                                  value={value} 
                                  onChangeText={(val) => {
                                    const cleaned = val.replace(/[^0-9]/g, '');
                                    onChange(cleaned);
                                  }}
                                  onFocus={() => setFocusedField('pincode')}
                                  onBlur={() => { onBlur(); setFocusedField(null); }}
                                  placeholder="Pincode" 
                                  keyboardType="numeric" 
                                  placeholderTextColor={THEME.gray}
                                  maxLength={6}
                                />
                              )}
                            />
                            {hasPincodeError && (
                              <Animated.Text style={[styles.errorText, { opacity: pincodeErrorFade }]}>
                                {errors.pincode?.message}
                              </Animated.Text>
                            )}
                          </View>
                       </View>

                       <View style={{ marginBottom: 12 }} />

                       {/* Label Selector */}
                       <Text style={{ fontSize: 14, fontWeight: '700', color: THEME.navy, marginBottom: 12 }}>Save address as</Text>
                       <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                           {['Home', 'Work', 'Other'].map(lbl => {
                               const isSel = label === lbl;
                               return (
                                  <TouchableOpacity 
                                     key={lbl}
                                     onPress={() => { triggerHaptic('selection'); setLabel(lbl); }}
                                     style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, backgroundColor: isSel ? THEME.orange : '#F5F5F5' }}
                                  >
                                     <Text style={{ fontSize: 14, fontWeight: '600', color: isSel ? '#FFFFFF' : '#555555' }}>
                                        {lbl === 'Home' ? '🏠 ' : lbl === 'Work' ? '💼 ' : '📍 '}{lbl}
                                     </Text>
                                  </TouchableOpacity>
                               );
                           })}
                       </View>
                       {label === 'Other' && (
                           <View style={{ marginBottom: 16 }}>
                             <Controller
                               control={control}
                               name="customLabel"
                               render={({ field: { onChange, onBlur, value } }) => (
                                 <TextInput 
                                   style={[styles.input, { borderColor: getFieldBorderColor('customLabel') }]} 
                                   placeholder="e.g. Gym, Dad's House" 
                                   value={value} 
                                   onChangeText={onChange}
                                   onFocus={() => setFocusedField('customLabel')}
                                   onBlur={() => { onBlur(); setFocusedField(null); }}
                                   placeholderTextColor={THEME.gray} 
                                   maxLength={30}
                                 />
                               )}
                             />
                             {hasCustomLabelError && (
                               <Animated.Text style={[styles.errorText, { opacity: customLabelErrorFade }]}>
                                 {errors.customLabel?.message}
                               </Animated.Text>
                             )}
                           </View>
                       )}

                   </View>
               </ScrollView>
               </KeyboardAvoidingView>

               {/* Action Footer */}
               <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', padding: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingBottom: Math.max(insets.bottom, 16) }}>
                   <TouchableOpacity 
                      disabled={!canSubmit}
                      onPress={handleSubmit(onSubmit)}
                      style={{ 
                        height: 56, 
                        backgroundColor: canSubmit ? THEME.orange : '#E8E8E8', 
                        borderRadius: 16, 
                        alignItems: 'center', 
                        justifyContent: 'center' 
                      }}
                   >
                      <Text style={{ 
                        fontSize: 16, 
                        fontWeight: '800', 
                        color: canSubmit ? '#FFFFFF' : '#9CA3AF' 
                      }}>
                        {isSaving ? 'Saving...' : 'Save Address'}
                      </Text>
                   </TouchableOpacity>
               </View>

           </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    input: {
        height: 52, borderRadius: 12, backgroundColor: '#FFFFFF', 
        borderWidth: 1, borderColor: '#EEEEEE', paddingHorizontal: 16,
        fontSize: 15, color: '#1C1C2E', fontWeight: '500'
    },
    errorText: {
        fontSize: 11,
        color: '#EF4444',
        fontWeight: '600',
        marginTop: 4,
        marginLeft: 4,
    }
});
