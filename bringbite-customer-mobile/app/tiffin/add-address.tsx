import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Search, MapPin, Home, Briefcase } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '../../src/store/slices/locationSlice';
import MapView, { Marker } from 'react-native-maps';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import triggerHaptic from '../../src/utils/haptics';

const THEME = { orange: '#E8500A', navy: '#1C1C2E', gray: '#888888', border: '#EEEEEE', bg: '#FAF9F7' };

export default function AddAddressScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const mapRef = useRef(null);

    const [label, setLabel] = useState('Home');
    const [customLabel, setCustomLabel] = useState('');
    const [details, setDetails] = useState('');
    const [area, setArea] = useState('');
    const [city, setCity] = useState('');
    const [stateRegion, setStateRegion] = useState('');
    const [pincode, setPincode] = useState('');

    const [coordinates, setCoordinates] = useState({ latitude: 18.5204, longitude: 73.8567 }); // Pune default
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Heavy));
        setIsSaving(true);

        const fullLabel = label === 'Other' ? (customLabel || 'Other Location') : label;
        const formattedAddress = `${details ? details + ', ' : ''}${area ? area + ', ' : ''}${city ? city + ', ' : ''}${stateRegion ? stateRegion + ' ' : ''}${pincode}`;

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
                                mapRef.current?.animateToRegion({
                                    latitude: lat,
                                    longitude: lng,
                                    latitudeDelta: 0.005,
                                    longitudeDelta: 0.005,
                                });

                                // Parse Address Components
                                let foundArea = '', foundCity = '', foundState = '', foundPin = '';
                                detailsData.address_components.forEach(c => {
                                    if (c.types.includes('sublocality') || c.types.includes('neighborhood')) foundArea = c.long_name;
                                    if (c.types.includes('locality')) foundCity = c.long_name;
                                    if (c.types.includes('administrative_area_level_1')) foundState = c.short_name;
                                    if (c.types.includes('postal_code')) foundPin = c.long_name;
                                });

                                setArea(foundArea || data.structured_formatting?.main_text || '');
                                setCity(foundCity);
                                setStateRegion(foundState);
                                setPincode(foundPin);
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
                          <TextInput style={styles.input} placeholder="Flat no., Floor, Landmark (helps delivery partner)" value={details} onChangeText={setDetails} placeholderTextColor={THEME.gray} maxLength={100} />
                       </View>
                       
                       <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                          <TextInput style={[styles.input, { flex: 1 }]} value={area} onChangeText={setArea} placeholder="Area / Street" placeholderTextColor={THEME.gray} />
                          <TextInput style={[styles.input, { flex: 1 }]} value={city} onChangeText={setCity} placeholder="City" placeholderTextColor={THEME.gray} />
                       </View>
                       <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
                          <TextInput style={[styles.input, { flex: 1 }]} value={stateRegion} onChangeText={setStateRegion} placeholder="State" placeholderTextColor={THEME.gray} />
                          <TextInput style={[styles.input, { flex: 1 }]} value={pincode} onChangeText={setPincode} placeholder="Pincode" keyboardType="numeric" placeholderTextColor={THEME.gray} />
                       </View>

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
                           <TextInput style={styles.input} placeholder="e.g. Gym, Dad's House" value={customLabel} onChangeText={setCustomLabel} placeholderTextColor={THEME.gray} />
                       )}

                   </View>
               </ScrollView>
               </KeyboardAvoidingView>

               {/* Action Footer */}
               <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', padding: 16, borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingBottom: Math.max(insets.bottom, 16) }}>
                   <TouchableOpacity 
                      disabled={isSaving}
                      onPress={handleSave}
                      style={{ height: 56, backgroundColor: THEME.orange, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
                   >
                      <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>{isSaving ? 'Saving...' : 'Save Address'}</Text>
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
    }
});
