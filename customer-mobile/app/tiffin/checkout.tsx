import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Switch, ActivityIndicator, Modal, Animated, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, MapPin, Check, Ticket, ChevronRight, ClipboardList, Bike, BarChart3, Plus, X, Crosshair, Search, Home, Briefcase } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../src/store/store';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as Location from 'expo-location';
import { tiffinProviders, tiffinPlans } from '../../src/data/mockData';
import { setLocation } from '../../src/store/slices/locationSlice';

const THEME = { orange: '#E8500A', navy: '#1C1C2E', orangeLight: '#FFF3EE', gray: '#888888', border: '#EEEEEE' };

export default function TiffinCheckout() {
  const { providerId: rawProviderId, planId: rawPlanId } = useLocalSearchParams();
  const providerId = rawProviderId as string;
  const planId = rawPlanId as string;
  const router = useRouter();
  const dispatch = useDispatch();
  
  const activeLocation = useSelector((state: RootState) => state.location);
  const savedAddresses = activeLocation.savedAddresses || [];
  const defaultAddress = savedAddresses.length > 0 ? savedAddresses[0] : null;

  const provider = tiffinProviders.find(p => p.id === parseInt(providerId));
  const planData = tiffinPlans[providerId]?.plans.find(p => p.id === planId);
  
  // State
  const [mealTiming, setMealTiming] = useState('Both'); 
  const [startDate, setStartDate] = useState(1);
  const [noOnionGarlic, setNoOnionGarlic] = useState(false);
  const [extraRoti, setExtraRoti] = useState(false);
  const [jainOption, setJainOption] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isGpsLoading, setIsGpsLoading] = useState(false);
  
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [dynamicDeliveryPerTrip, setDynamicDeliveryPerTrip] = useState(10); 
  
  const errorBorderColor = useRef(new Animated.Value(0)).current;
  const deliveryOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
     if (activeLocation && activeLocation.address) {
         setSelectedAddress({
             id: 'active',
             title: activeLocation.title,
             address: activeLocation.address,
             lat: activeLocation.lat,
             lng: activeLocation.lng
         });
     } else if (!selectedAddress && defaultAddress) {
         setSelectedAddress(defaultAddress);
     }
  }, [activeLocation.address]);

  const handleAddressSelect = (addr) => {
     import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Light));
     if (addr.title?.toLowerCase() === 'blocked') {
        Alert.alert('Delivery Area', `Sorry, this address is outside our delivery area for ${provider.name}.`);
        return;
     }
     setIsAddressSheetOpen(false);
     setSelectedAddress(addr);

     setIsRecalculating(true);
     Animated.timing(deliveryOpacity, { toValue: 0.3, duration: 150, useNativeDriver: true }).start();
     setTimeout(() => {
        setDynamicDeliveryPerTrip(Math.floor(Math.random() * 15) + 5); 
        Animated.timing(deliveryOpacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
        setIsRecalculating(false);
     }, 1200);
  };

  const handleCurrentLocation = async () => {
      import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Medium));
      setIsAddressSheetOpen(false);
      router.push('/map-location?useGPS=true&redirect=/tiffin/checkout');
  };

  const handlePayPress = () => {
      import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Heavy));
      if (!selectedAddress) {
          import('expo-haptics').then(H => H.notificationAsync(H.NotificationFeedbackType.Warning));
          Animated.sequence([
             Animated.timing(errorBorderColor, { toValue: 1, duration: 150, useNativeDriver: false }),
             Animated.timing(errorBorderColor, { toValue: 0, duration: 800, useNativeDriver: false })
          ]).start();
          return;
      }
      setIsLoading(true);
      setTimeout(() => {
          router.replace('/(tabs)' as any);
      }, 1500);
  };
  
  if (!provider || !planData) return null;

  const mealsPerDay = mealTiming === 'Both' ? 2 : 1;
  const totalMealsCount = planData.duration * mealsPerDay;
  const baseCost = totalMealsCount * planData.pricePerMeal;
  const extraRotiCost = extraRoti ? (5 * totalMealsCount) : 0;
  const totalBase = baseCost + extraRotiCost;
  
  const deliveryFee = dynamicDeliveryPerTrip * totalMealsCount;
  const taxes = Math.round(totalBase * 0.05);
  const totalAmount = totalBase + deliveryFee + taxes;

  const errorInterpolate = errorBorderColor.interpolate({ inputRange: [0, 1], outputRange: [THEME.border, THEME.orange] });
  const errorBorderWidth = errorBorderColor.interpolate({ inputRange: [0, 1], outputRange: [1, 2] });

  const getAddressIcon = (title) => {
      const lower = (title || "").toLowerCase();
      if (lower.includes('home') || lower.includes('🏠')) return <Home size={18} color={THEME.orange} />;
      if (lower.includes('work') || lower.includes('💼')) return <Briefcase size={18} color="#1E88E5" />;
      return <MapPin size={18} color="#888888" />;
  };

  const getAddressBg = (title) => {
      const lower = (title || "").toLowerCase();
      if (lower.includes('home') || lower.includes('🏠')) return THEME.orangeLight;
      if (lower.includes('work') || lower.includes('💼')) return '#EFF6FF';
      return '#F5F5F5';
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
            <ArrowLeft size={20} color={THEME.navy} />
          </TouchableOpacity>
          <View style={{ marginLeft: 16 }}>
             <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy }}>Customize Your Plan</Text>
             <Text style={{ fontSize: 13, color: THEME.gray }}>{provider.name}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 130 }}>
           
           <View style={{ backgroundColor: THEME.orangeLight, padding: 16, borderRadius: 14, marginBottom: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden' }}>
              <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: THEME.orange }} />
              <View style={{ flex: 1, paddingLeft: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy }}>{planData.name}</Text>
                  <Text style={{ fontSize: 13, color: '#666666', marginTop: 4 }}>{planData.duration} Days Subscription</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.orange }}>₹{planData.pricePerMeal}<Text style={{ fontSize: 12, color: THEME.gray }}>/meal</Text></Text>
                  <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 6 }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                     <Text style={{ fontSize: 13, fontWeight: '600', color: THEME.orange }}>Change</Text>
                  </TouchableOpacity>
              </View>
           </View>

           <View style={{ marginBottom: 24 }}>
               <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy, marginBottom: 12 }}>Meal Required For</Text>
               {['Lunch Only', 'Dinner Only', 'Both Meals'].map((timingRaw) => {
                  const timingValue = timingRaw.split(' ')[0]; 
                  const isSelected = mealTiming === timingValue;
                  return (
                     <TouchableOpacity
                        key={timingValue}
                        activeOpacity={0.8}
                        onPress={() => {
                           import('expo-haptics').then(H => H.selectionAsync());
                           setMealTiming(timingValue);
                        }}
                        style={{
                           flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                           height: 52, borderRadius: 12, paddingHorizontal: 16, marginBottom: 10,
                           backgroundColor: isSelected ? THEME.orangeLight : '#FFFFFF',
                           borderWidth: isSelected ? 1.5 : 1, 
                           borderColor: isSelected ? THEME.orange : THEME.border
                        }}
                     >
                        <Text style={{ fontSize: 15, fontWeight: isSelected ? '700' : '500', color: THEME.navy }}>{timingRaw}</Text>
                        {isSelected ? (
                            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: THEME.orange, alignItems: 'center', justifyContent: 'center' }}>
                               <Check size={14} color="#FFFFFF" strokeWidth={3} />
                            </View>
                        ) : (
                            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#CCCCCC' }} />
                        )}
                     </TouchableOpacity>
                  );
               })}
           </View>

           <View style={{ marginBottom: 24 }}>
               <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.navy, marginBottom: 16 }}>Start Date</Text>
               <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                  {[1, 2, 3, 4, 5].map((dayIndex) => {
                     const dateObj = new Date();
                     dateObj.setDate(dateObj.getDate() + dayIndex);
                     const isSelected = startDate === dayIndex;
                     const dayNumber = dateObj.getDate();
                     const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                     
                     return (
                        <TouchableOpacity
                           key={dayIndex}
                           activeOpacity={0.9}
                           onPress={() => {
                              import('expo-haptics').then(H => H.selectionAsync());
                              setStartDate(dayIndex);
                           }}
                           style={{
                              width: 52, height: 60, borderRadius: 14,
                              alignItems: 'center', justifyContent: 'center',
                              backgroundColor: isSelected ? THEME.orange : '#FFFFFF',
                              borderWidth: isSelected ? 0 : 1, borderColor: THEME.border
                           }}
                        >
                           <Text style={{ fontSize: 15, fontWeight: '800', color: isSelected ? '#FFFFFF' : THEME.navy }}>{dayNumber}</Text>
                           <Text style={{ fontSize: 11, fontWeight: '500', color: isSelected ? '#FFFFFF' : THEME.gray, marginTop: 2 }}>{dayName}</Text>
                        </TouchableOpacity>
                     );
                  })}
               </ScrollView>
           </View>

           <View style={{ marginBottom: 24 }}>
               <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.navy }}>Meal Preferences</Text>
               <Text style={{ fontSize: 12, color: THEME.gray, marginTop: 2, marginBottom: 12 }}>Optional customizations</Text>
               
               <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#F0F0F0', gap: 16 }}>
                   <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: THEME.navy }}>No Onion / No Garlic</Text>
                      <Switch 
                         value={noOnionGarlic} 
                         onValueChange={(v) => { import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Light)); setNoOnionGarlic(v); }}
                         trackColor={{ false: '#DDDDDD', true: THEME.orange }}
                         thumbColor="#FFFFFF"
                      />
                   </View>
                   <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: THEME.navy }}>Extra Roti (+₹5/meal)</Text>
                      <Switch 
                         value={extraRoti} 
                         onValueChange={(v) => { import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Light)); setExtraRoti(v); }}
                         trackColor={{ false: '#DDDDDD', true: THEME.orange }}
                         thumbColor="#FFFFFF"
                      />
                   </View>
                   <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 14, fontWeight: '500', color: THEME.navy }}>Jain Option</Text>
                      <Switch 
                         value={jainOption} 
                         onValueChange={(v) => { import('expo-haptics').then(H => H.impactAsync(H.ImpactFeedbackStyle.Light)); setJainOption(v); }}
                         trackColor={{ false: '#DDDDDD', true: THEME.orange }}
                         thumbColor="#FFFFFF"
                      />
                   </View>
               </View>
           </View>

           <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy, marginBottom: 12 }}>Delivery Details</Text>
           <Animated.View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 24, borderWidth: errorBorderWidth, borderColor: errorInterpolate, overflow: 'hidden' }}>
               {selectedAddress ? (
                   <View style={{ padding: 16, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                       <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: getAddressBg(selectedAddress.title), alignItems: 'center', justifyContent: 'center' }}>
                           {getAddressIcon(selectedAddress.title)}
                       </View>
                       <View style={{ flex: 1 }}>
                           <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.navy }}>{selectedAddress.title}</Text>
                           <Text style={{ fontSize: 13, color: THEME.gray, marginTop: 2 }} numberOfLines={2}>{selectedAddress.address}</Text>
                       </View>
                       <TouchableOpacity onPress={() => setIsAddressSheetOpen(true)}>
                           <Text style={{ fontSize: 13, fontWeight: '700', color: THEME.orange }}>Change</Text>
                       </TouchableOpacity>
                   </View>
               ) : (
                   <TouchableOpacity onPress={() => setIsAddressSheetOpen(true)} style={{ padding: 16, paddingVertical: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                       <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: THEME.orangeLight, alignItems: 'center', justifyContent: 'center' }}>
                           <Plus size={20} color={THEME.orange} />
                       </View>
                       <View style={{ flex: 1 }}>
                           <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.orange }}>Add delivery address</Text>
                       </View>
                   </TouchableOpacity>
               )}
           </Animated.View>

           <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy, marginBottom: 12 }}>Bill Details</Text>
           <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F0F0F0', marginBottom: 20 }}>
               <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                       <ClipboardList size={14} color={THEME.orange} style={{ marginRight: 6 }} />
                       <Text style={{ fontSize: 14, color: '#666666' }}>Subscription Cost ({totalMealsCount} meals)</Text>
                   </View>
                   <Text style={{ fontSize: 14, fontWeight: '500', color: '#1C1C2E' }}>₹{baseCost}</Text>
               </View>
               
               {extraRoti && (
                 <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                     <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                         <ClipboardList size={14} color={THEME.orange} style={{ marginRight: 6 }} />
                         <Text style={{ fontSize: 14, color: '#666666' }}>Extra Roti ({totalMealsCount} meals)</Text>
                     </View>
                     <Text style={{ fontSize: 14, fontWeight: '500', color: '#1C1C2E' }}>₹{extraRotiCost}</Text>
                 </View>
               )}

               <Animated.View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, opacity: deliveryOpacity }}>
                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                       <Bike size={14} color={THEME.orange} style={{ marginRight: 6 }} />
                       <Text style={{ fontSize: 14, color: '#666666' }}>Delivery Charges</Text>
                       {isRecalculating && <ActivityIndicator size="small" color={THEME.orange} style={{ marginLeft: 8 }} />}
                   </View>
                   <Text style={{ fontSize: 14, fontWeight: '500', color: '#1C1C2E' }}>₹{deliveryFee}</Text>
               </Animated.View>

               <Animated.View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, opacity: deliveryOpacity }}>
                   <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                       <BarChart3 size={14} color={THEME.orange} style={{ marginRight: 6 }} />
                       <Text style={{ fontSize: 14, color: '#666666' }}>Taxes</Text>
                   </View>
                   <Text style={{ fontSize: 14, fontWeight: '500', color: '#1C1C2E' }}>₹{taxes}</Text>
               </Animated.View>
               
               <View style={{ height: 1, backgroundColor: '#F0F0F0', marginBottom: 16 }} />
               
               <Animated.View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', opacity: deliveryOpacity }}>
                   <Text style={{ fontSize: 17, fontWeight: '900', color: THEME.navy }}>To Pay</Text>
                   <Text style={{ fontSize: 17, fontWeight: '900', color: THEME.navy }}>₹{totalAmount}</Text>
               </Animated.View>
           </View>

           <TouchableOpacity activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1.5, borderColor: THEME.orange, borderStyle: 'dashed', padding: 16, marginBottom: 20 }}>
               <Ticket size={18} color={THEME.orange} />
               <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: THEME.navy, marginLeft: 12 }}>Apply Coupon or Promo Code</Text>
               <ChevronRight size={18} color={THEME.orange} />
           </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F0F0F0' }}>
         <SafeAreaView edges={['bottom']} style={{ margin: 0, padding: 0 }}>
             <TouchableOpacity 
                activeOpacity={0.8}
                disabled={isLoading}
                onPress={handlePayPress}
                style={{ backgroundColor: THEME.orange, height: 56, borderRadius: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', shadowColor: THEME.orange, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
             >
                {isLoading ? (
                   <ActivityIndicator color="#FFFFFF" />
                ) : (
                   <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>Pay ₹{totalAmount} →</Text>
                )}
             </TouchableOpacity>
         </SafeAreaView>
      </View>

      <Modal visible={isAddressSheetOpen} transparent animationType="slide">
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
             <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, height: '85%', padding: 20 }}>
                {/* Header */}
                <View style={{ alignItems: 'center', marginBottom: 16 }}>
                   <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDDDDD', marginBottom: 16 }} />
                   <View style={{ flexDirection: 'row', width: '100%', alignItems: 'center', justifyContent: 'space-between' }}>
                       <Text style={{ fontSize: 17, fontWeight: '800', color: THEME.navy }}>Select Delivery Address</Text>
                       <TouchableOpacity onPress={() => setIsAddressSheetOpen(false)} style={{ padding: 4 }}>
                          <X size={20} color={THEME.gray} />
                       </TouchableOpacity>
                   </View>
                </View>

                {/* Google Places Autocomplete */}
                <View style={{ zIndex: 999, position: 'relative', marginBottom: 16 }}>
                    <GooglePlacesAutocomplete
                        placeholder="Search for area or landmark..."
                        fetchDetails={true}
                        onPress={(data, details = null) => {
                            const lat = details?.geometry?.location?.lat;
                            const lng = details?.geometry?.location?.lng;
                            const title = data.structured_formatting?.main_text || data.description.split(',')[0];
                            
                            const newAddr = {
                                id: Date.now().toString(),
                                title: '📍 ' + title,
                                address: data.description,
                                lat, lng
                            };
                            dispatch(setLocation(newAddr));
                            handleAddressSelect(newAddr);
                        }}
                        query={{
                            key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
                            language: 'en'
                        }}
                        styles={{
                            container: { flex: 0 },
                            textInputContainer: { height: 44, borderRadius: 12, backgroundColor: '#F5F5F5', paddingHorizontal: 12, borderWidth: 1, borderColor: '#EEEEEE' },
                            textInput: { height: 44, fontSize: 14, color: THEME.navy, backgroundColor: 'transparent', marginLeft: 8 },
                            listView: { position: 'absolute', top: 50, zIndex: 1000, elevation: 10, backgroundColor: '#FFFFFF', borderRadius: 12, borderColor: '#F0F0F0', borderWidth: 1 },
                            row: { padding: 14, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
                            description: { fontSize: 14, color: THEME.navy }
                        }}
                        renderLeftButton={() => <Search size={18} color={THEME.gray} style={{ marginTop: 12 }} />}
                    />
                </View>

                {/* GPS Row */}
                <TouchableOpacity onPress={handleCurrentLocation} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', marginBottom: 16 }}>
                   <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: THEME.orangeLight, alignItems: 'center', justifyContent: 'center' }}>
                      {isGpsLoading ? <ActivityIndicator size="small" color={THEME.orange} /> : <Crosshair size={18} color={THEME.orange} />}
                   </View>
                   <Text style={{ marginLeft: 12, fontSize: 15, fontWeight: '700', color: THEME.navy }}>Use Current Location</Text>
                </TouchableOpacity>

                {/* Saved Addresses */}
                <ScrollView showsVerticalScrollIndicator={false}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: THEME.gray, marginBottom: 12, textTransform: 'uppercase' }}>SAVED ADDRESSES</Text>
                    {savedAddresses.map(addr => {
                       const isSel = selectedAddress?.id === addr.id;
                       return (
                          <TouchableOpacity 
                             key={addr.id}
                             onPress={() => handleAddressSelect(addr)}
                             style={{
                                 flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, marginBottom: 10,
                                 backgroundColor: isSel ? THEME.orangeLight : '#FFFFFF',
                                 borderLeftWidth: 3, borderLeftColor: isSel ? THEME.orange : 'transparent'
                             }}
                          >
                             <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: getAddressBg(addr.title), alignItems: 'center', justifyContent: 'center' }}>
                                {getAddressIcon(addr.title)}
                             </View>
                             <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={{ fontSize: 15, fontWeight: '700', color: THEME.navy }}>{addr.title}</Text>
                                <Text style={{ fontSize: 12, color: THEME.gray, marginTop: 2, marginRight: 16 }} numberOfLines={1}>{addr.address}</Text>
                             </View>
                          </TouchableOpacity>
                       );
                    })}

                    {/* Add New Row */}
                    <TouchableOpacity onPress={() => {
                       setIsAddressSheetOpen(false);
                       router.push('/tiffin/add-address');
                    }} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 16, marginBottom: 40 }}>
                       <Plus size={20} color={THEME.orange} />
                       <Text style={{ marginLeft: 12, fontSize: 14, fontWeight: '600', color: THEME.orange }}>Add New Address</Text>
                    </TouchableOpacity>
                </ScrollView>

             </View>
          </View>
      </Modal>

    </View>
  );
}
