import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, MapPin } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setLocation } from '../src/store/slices/locationSlice';

const HOME_KEY = 'Home';
const WORK_KEY = 'Work';
const OTHER_KEY = 'Other';

export default function SaveAddressScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const params = useLocalSearchParams();
  
  const [selectedType, setSelectedType] = useState(HOME_KEY);
  const [flatNumber, setFlatNumber] = useState('');

  const fullAddress = params.fullAddress || "Address not provided";
  const title = params.title || "Selected Location";
  const subtitle = params.subtitle || "Details not provided";

  const handleSaveAndContinue = () => {
    let displayTitle = selectedType;
    let displaySubtitle = flatNumber ? `${flatNumber}, ${fullAddress}` : fullAddress;

    dispatch(setLocation({
      address: displaySubtitle,
      lat: parseFloat(params.lat as string) || 0,
      lng: parseFloat(params.lng as string) || 0,
      title: displayTitle,
      subtitle: displaySubtitle
    }));
    
    // Small delay to ensure Redux state is committed before navigating
    setTimeout(() => {
      if (params.redirect === '/tiffin/checkout') {
         // Pop iteratively to return to standard mounted Checkout parameters
         router.back();
         setTimeout(() => router.back(), 100);
      } else if (params.redirect) {
         router.navigate(params.redirect as any);
      } else {
         router.navigate('/(tabs)');
      }
    }, 100);
  };

  const AddressTypeBadge = ({ type }) => {
    const isSelected = selectedType === type;
    return (
      <TouchableOpacity
        onPress={() => setSelectedType(type)}
        activeOpacity={0.7}
        className={`px-5 py-2.5 rounded-full border mr-3 ${
          isSelected ? 'border-primary bg-orange-50' : 'border-gray-200 bg-white'
        }`}
      >
        <Text className={`font-bold text-[14px] ${
          isSelected ? 'text-primary' : 'text-gray-600'
        }`}>{type}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100 bg-white/95">
         <View className="flex-row items-center gap-4">
             <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1">
                 <X size={24} color="#03081F" />
             </TouchableOpacity>
             <Text className="text-[18px] font-black text-dark tracking-tight">Save Address</Text>
         </View>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
        
        {/* Selected Address Display Card */}
        <View className="bg-[#FFF9F2] p-4 flex-row items-start rounded-xl border border-orange-100 shadow-sm mb-6">
          <MapPin size={22} color="#FF8A00" className="mr-3" />
          <View className="flex-1">
            <Text className="text-[16px] font-black text-dark tracking-tight mb-2">Selected Address</Text>
            <Text className="text-[13px] font-medium text-gray-500 leading-5 pr-2">
              {fullAddress}
            </Text>
          </View>
        </View>

        {/* Address Label Selector */}
        <Text className="text-[11px] font-black tracking-widest text-gray-500 mb-3 uppercase">Save Address As</Text>
        <View className="flex-row items-center mb-8">
          <AddressTypeBadge type={HOME_KEY} />
          <AddressTypeBadge type={WORK_KEY} />
          <AddressTypeBadge type={OTHER_KEY} />
        </View>

        {/* Flat/Floor Details */}
        <Text className="text-[11px] font-black tracking-widest text-gray-500 mb-3 uppercase">Building No. / Flat Number / floor</Text>
        <TextInput 
           className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-[15px] font-medium text-dark shadow-sm mb-6"
           placeholder="Eg: Flat 4B, Building Name, 3rd Floor"
           placeholderTextColor="#9CA3AF"
           value={flatNumber}
           onChangeText={setFlatNumber}
        />
        
        {/* Save Button */}
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={handleSaveAndContinue}
          className="w-full bg-primary py-4 rounded-xl items-center justify-center shadow-md shadow-orange-200"
        >
          <Text className="text-white font-bold text-[16px] tracking-tight">
             Save Address
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
