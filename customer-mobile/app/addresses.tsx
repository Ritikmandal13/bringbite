import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, MapPin, Home, Briefcase, Trash2, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { setLocation, removeSavedAddress } from '../src/store/slices/locationSlice';
import { RootState } from '../src/store/store';

export default function AddressesScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { savedAddresses, lat, lng } = useSelector((state: RootState) => state.location);

    const handleSelectAddress = (addr) => {
        dispatch(setLocation({
            address: addr.address,
            lat: addr.lat,
            lng: addr.lng,
            title: addr.title,
            subtitle: addr.subtitle
        }));
        Alert.alert("Success", "Delivery location updated to " + addr.title);
        router.back();
    };

    const handleDeleteAddress = (id) => {
        Alert.alert(
            "Delete Address",
            "Are you sure you want to remove this address?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => dispatch(removeSavedAddress(id)) }
            ]
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
            <StatusBar style="dark" />
            
            {/* Header layout frame setups */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 bg-white">
                <TouchableOpacity onPress={() => router.back()} className="p-2 rounded-full bg-gray-50 border border-gray-100">
                    <ChevronLeft size={20} color="#03081F" />
                </TouchableOpacity>
                <Text className="text-xl font-black text-dark ml-4 tracking-tight">Saved Addresses</Text>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 80 }} showsVerticalScrollIndicator={false}>
                {savedAddresses && savedAddresses.length > 0 ? (
                    <View className="px-4 pt-5">
                        {savedAddresses.map((addr) => {
                            const isActive = lat === addr.lat && lng === addr.lng;
                            const IconComponent = addr.title === 'Work' ? Briefcase : addr.title === 'Other' ? MapPin : Home;

                            return (
                                <TouchableOpacity 
                                    key={addr.id}
                                    onPress={() => handleSelectAddress(addr)}
                                    className={`bg-white rounded-3xl p-5 mb-4 shadow-sm border ${isActive ? 'border-primary' : 'border-gray-50'} flex-row items-center justify-between`}
                                >
                                    <View className="flex-row items-center flex-1">
                                        <View className={`w-12 h-12 rounded-2xl items-center justify-center mr-4 ${isActive ? 'bg-orange-50' : 'bg-gray-50'}`}>
                                            <IconComponent size={20} color={isActive ? '#FF8A00' : '#6B7280'} strokeWidth={2.5} />
                                        </View>
                                        <View className="flex-1 mr-2">
                                            <View className="flex-row items-center gap-2 mb-1">
                                                <Text className={`text-base font-black ${isActive ? 'text-primary' : 'text-dark'}`}>{addr.title}</Text>
                                                {isActive && (
                                                    <View className="bg-primary/10 px-2 py-0.5 rounded-full">
                                                        <Text className="text-[9px] font-black text-primary uppercase tracking-wider">Active</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text className="text-gray-400 font-semibold text-xs leading-5" numberOfLines={2}>{addr.subtitle || addr.address}</Text>
                                        </View>
                                    </View>

                                    <TouchableOpacity onPress={() => handleDeleteAddress(addr.id)} className="p-2.5 rounded-xl bg-red-50/50">
                                        <Trash2 size={16} color="#EF4444" />
                                    </TouchableOpacity>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ) : (
                    <View className="flex-1 items-center justify-center mt-20 px-8">
                        <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
                            <MapPin size={32} color="#9CA3AF" />
                        </View>
                        <Text className="text-dark font-black text-lg mb-1">No Saved Addresses</Text>
                        <Text className="text-gray-400 font-bold text-center text-sm leading-5">Add your home or work address to speed up order checkouts!</Text>
                    </View>
                )}
            </ScrollView>

            {/* Bottom Add Address Action parameters layout frame setups triggers */}
            <View className="absolute bottom-5 left-5 right-5">
                <TouchableOpacity 
                    onPress={() => router.push('/manual-search')}
                    className="flex-row items-center justify-center bg-[#03081F] py-4 rounded-2xl shadow-lg shadow-gray-200"
                >
                    <Plus size={18} color="white" strokeWidth={2.5} />
                    <Text className="text-white font-black text-[15px] uppercase tracking-wider ml-2">Add New Address</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
