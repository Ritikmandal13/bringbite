import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { mockOrders } from '../../data/mockOrders';
import triggerHaptic from '../../src/utils/haptics';

export default function OrderDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    
    // TODO: Fetch from /orders/:id API
    const order = mockOrders.find(o => o.id === id) || mockOrders[0];

    return (
        <View className="flex-1 bg-white pt-14 px-4">
            {/* Header */}
            <View className="flex-row items-center mb-8">
                <TouchableOpacity 
                    onPress={() => {
                        triggerHaptic('light');
                        router.back();
                    }} 
                    className="mr-3 p-2 bg-white rounded-full shadow-sm border border-gray-100"
                >
                    <ChevronLeft size={24} color="#03081F" />
                </TouchableOpacity>
                <Text className="text-dark font-black text-xl tracking-tighter">Order {order.id}</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Restaurant Info */}
                <View className="items-center mb-8">
                    <View className="w-20 h-20 rounded-2xl overflow-hidden mb-4 bg-gray-100 border border-gray-200 shadow-sm items-center justify-center">
                        {order.image ? (
                            <Image source={{ uri: order.image }} className="w-full h-full" resizeMode="cover" />
                        ) : (
                            <Text className="text-2xl font-black text-gray-400">{order.restaurant.charAt(0)}</Text>
                        )}
                    </View>
                    <Text className="text-dark font-black text-2xl uppercase tracking-tighter mb-1">{order.restaurant}</Text>
                    <Text className="text-gray-500 font-bold text-sm">Status: <Text className={order.status === 'Delivered' ? 'text-green-600' : order.status === 'Cancelled' ? 'text-red-500' : 'text-orange-500'}>{order.status}</Text> • {order.date}</Text>
                </View>

                {/* Items */}
                <Text className="text-gray-400 font-black text-[11px] uppercase tracking-widest mb-4 ml-1">Items Ordered</Text>
                <View className="bg-gray-50/50 rounded-3xl p-5 mb-8 border border-gray-100">
                    {order.itemDetails?.map((item, idx) => (
                        <View key={idx} className="flex-row justify-between mb-4">
                            <Text className="text-dark font-black text-sm flex-1 mr-4">
                                • {item.name} <Text className="text-gray-400">x{item.quantity}</Text>
                            </Text>
                            <Text className="text-dark font-black text-sm">₹{item.price}</Text>
                        </View>
                    ))}
                </View>

                {/* Bill Details */}
                <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-500 font-bold text-sm">Subtotal</Text>
                        <Text className="text-dark font-black text-sm">₹{order.billing?.subtotal}</Text>
                    </View>
                    <View className="flex-row justify-between mb-3">
                        <Text className="text-gray-500 font-bold text-sm">Delivery fee</Text>
                        <Text className="text-dark font-black text-sm">₹{order.billing?.delivery}</Text>
                    </View>
                    <View className="flex-row justify-between mb-5">
                        <Text className="text-gray-500 font-bold text-sm">Taxes</Text>
                        <Text className="text-dark font-black text-sm">₹{order.billing?.taxes}</Text>
                    </View>
                    
                    <View className="h-[1px] bg-gray-200 mb-5 w-full" />
                    
                    <View className="flex-row justify-between items-center">
                        <Text className="text-dark font-black text-lg">Total</Text>
                        <Text className="text-dark font-black text-2xl">₹{order.billing?.total}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            {order.status !== 'Active' && (
                <View className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-gray-100">
                    <TouchableOpacity 
                        className="bg-[#FF6B00] h-14 rounded-2xl items-center justify-center shadow-md shadow-[#FF6B00]/30"
                        onPress={() => triggerHaptic('success')}
                    >
                        <Text className="text-white font-black text-lg">Reorder Items</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}
