import React, { useRef, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Animated, Platform, Modal, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, MapPin, Home, Briefcase, Trash2, Plus, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { setLocation, removeSavedAddress, fetchAddressesThunk, deleteAddressThunk } from '~/src/store/slices/locationSlice';
import triggerHaptic from '~/src/utils/haptics';
import { useAppUI } from '~/src/context/AppUIProvider';

const THEME = { orange: '#FF6B00', navy: '#1C1C2E', gray: '#888888', bg: '#FFFFFF' };

export default function AddressesScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const { savedAddresses, lat, lng, loading } = useSelector((state: any) => state.location);
    const [addressToDelete, setAddressToDelete] = useState<string | null>(null);
    const { showToast } = useAppUI();

    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
        dispatch(fetchAddressesThunk() as any);
    }, [dispatch]);

    const handleSelectAddress = (addr) => {
        triggerHaptic('selection');
        dispatch(setLocation({
            address: addr.address,
            lat: addr.lat,
            lng: addr.lng,
            title: addr.title,
            subtitle: addr.subtitle
        }));
        showToast({ type: 'success', message: `Delivering to ${addr.title} now!` });
        router.back();
    };

    const handleDeleteAddress = (id: string) => {
        triggerHaptic('warning');
        setAddressToDelete(id);
    };

    const confirmDelete = async () => {
        if (addressToDelete) {
            triggerHaptic('success');
            await dispatch(deleteAddressThunk(addressToDelete) as any);
            setAddressToDelete(null);
            showToast({ type: 'success', message: 'Address removed!' });
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: THEME.bg }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                
                {/* Premium Header */}
                <View style={{ 
                    flexDirection: 'row', alignItems: 'center', 
                    paddingHorizontal: 16, paddingVertical: 12, 
                    borderBottomWidth: 1, borderBottomColor: '#F2F2F2' 
                }}>
                  <TouchableOpacity 
                    onPress={() => { triggerHaptic('light'); router.back(); }} 
                    style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <ArrowLeft size={18} color={THEME.navy} strokeWidth={2.5} />
                  </TouchableOpacity>
                  <Text style={{ flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '800', color: THEME.navy, marginRight: 40 }}>Manage Addresses</Text>
                </View>

                <Animated.ScrollView 
                   style={{ flex: 1, opacity: fadeAnim }}
                   contentContainerStyle={{ padding: 20, paddingBottom: 100 }} 
                   showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
                            <ActivityIndicator size="large" color={THEME.orange} />
                            <Text style={{ marginTop: 16, color: THEME.gray, fontWeight: '600' }}>Loading your addresses...</Text>
                        </View>
                    ) : savedAddresses && savedAddresses.length > 0 ? (
                        <View>
                            <Text style={{ fontSize: 11, fontWeight: '800', color: THEME.orange, letterSpacing: 1.5, marginBottom: 20, textTransform: 'uppercase' }}>Saved Locations</Text>
                            {savedAddresses.map((addr) => {
                                const isActive = lat === addr.lat && lng === addr.lng;
                                const IconComponent = addr.title === 'Work' ? Briefcase : addr.title === 'Other' ? MapPin : Home;

                                return (
                                    <TouchableOpacity 
                                        key={addr.id}
                                        onPress={() => handleSelectAddress(addr)}
                                        activeOpacity={0.8}
                                        style={{
                                            backgroundColor: '#FFFFFF',
                                            borderRadius: 20,
                                            padding: 16,
                                            marginBottom: 16,
                                            borderWidth: 1.5,
                                            borderColor: isActive ? THEME.orange : '#F2F2F2',
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            shadowColor: '#000',
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: isActive ? 0.05 : 0.02,
                                            shadowRadius: 10,
                                            elevation: isActive ? 4 : 2,
                                        }}
                                    >
                                        <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: isActive ? '#FFF3EE' : '#F9FAFB', alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                                            <IconComponent size={22} color={isActive ? THEME.orange : '#6B7280'} strokeWidth={2.5} />
                                        </View>
                                        
                                        <View style={{ flex: 1 }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                <Text style={{ fontSize: 16, fontWeight: '800', color: THEME.navy }}>{addr.title}</Text>
                                                {isActive && (
                                                    <View style={{ backgroundColor: THEME.orange, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                                        <Text style={{ fontSize: 9, fontWeight: '900', color: '#FFFFFF', textTransform: 'uppercase' }}>Selected</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text style={{ fontSize: 13, color: THEME.gray, fontWeight: '600', lineHeight: 18 }} numberOfLines={2}>
                                                {addr.subtitle || addr.address}
                                            </Text>
                                        </View>

                                        <TouchableOpacity 
                                            onPress={() => handleDeleteAddress(addr.id)} 
                                            style={{ padding: 10, borderRadius: 12, backgroundColor: '#FFF5F5' }}
                                        >
                                            <Trash2 size={18} color="#FF6B6B" strokeWidth={2.5} />
                                        </TouchableOpacity>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    ) : (
                        <View style={{ marginTop: 60, alignItems: 'center', paddingHorizontal: 40 }}>
                            <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                <MapPin size={48} color="#E5E7EB" strokeWidth={1.5} />
                            </View>
                            <Text style={{ fontSize: 22, fontWeight: '800', color: THEME.navy, textAlign: 'center' }}>No addresses yet</Text>
                            <Text style={{ fontSize: 14, color: THEME.gray, textAlign: 'center', marginTop: 10, lineHeight: 22, fontWeight: '500' }}>
                                Add your Home, Work or Other addresses for a faster checkout experience.
                            </Text>
                        </View>
                    )}
                </Animated.ScrollView>

                {/* Sticky Add Button */}
                <View style={{ 
                    position: 'absolute', bottom: 0, left: 0, right: 0, 
                    padding: 20, backgroundColor: 'rgba(255,255,255,0.9)', 
                    borderTopWidth: 1, borderTopColor: '#F2F2F2',
                    paddingBottom: Math.max(insets.bottom, 20)
                }}>
                    <TouchableOpacity 
                        onPress={() => { triggerHaptic('light'); router.push('/search/manual'); }}
                        activeOpacity={0.8}
                        style={{
                            height: 54, backgroundColor: THEME.navy,
                            borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 6
                        }}
                    >
                        <Plus size={20} color="#FFFFFF" strokeWidth={3} />
                        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>Add New Address</Text>
                    </TouchableOpacity>
                </View>

                {/* Custom Delete Modal */}
                <Modal visible={!!addressToDelete} transparent animationType="fade">
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 28, padding: 24, width: '100%', alignItems: 'center', shadowColor: '#000', shadowOffset: {width: 0, height: 10}, shadowOpacity: 0.1, shadowRadius: 20, elevation: 10 }}>
                            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF5F5', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <Trash2 size={28} color="#FF3B30" strokeWidth={2.5} />
                            </View>
                            <Text style={{ fontSize: 20, fontWeight: '900', color: THEME.navy, marginBottom: 8, letterSpacing: -0.5 }}>Remove Address?</Text>
                            <Text style={{ fontSize: 14, color: THEME.gray, textAlign: 'center', marginBottom: 24, paddingHorizontal: 16, fontWeight: '500', lineHeight: 20 }}>
                                This address will be permanently removed from your saved list.
                            </Text>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <TouchableOpacity 
                                    onPress={() => setAddressToDelete(null)} 
                                    activeOpacity={0.8}
                                    style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#4B5563' }}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity 
                                    onPress={confirmDelete} 
                                    activeOpacity={0.8}
                                    style={{ flex: 1, height: 50, borderRadius: 14, backgroundColor: '#FF3B30', alignItems: 'center', justifyContent: 'center', shadowColor: '#FF3B30', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
                                >
                                    <Text style={{ fontSize: 15, fontWeight: '800', color: '#FFFFFF' }}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    );
}

