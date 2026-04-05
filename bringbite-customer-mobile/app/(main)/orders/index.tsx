import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, FlatList, ScrollView } from "react-native";
import { ShoppingBag, ChevronLeft, Package, UtensilsCrossed } from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { mockOrders } from "~/src/data/mockOrders";
import triggerHaptic from "~/src/utils/haptics";

const OrderCard = ({ order, onPress }: { order: any, onPress: () => void }) => {
    // Generate truncated preview text e.g., "Dal Makhani x1, Naan..."
    const preview = order.itemDetails?.map((i: any) => `${i.name} x${i.quantity}`).join(', ') || '';
    const truncatedPreview = preview.length > 35 ? preview.substring(0, 35) + '...' : preview;

    // Status configuration
    const isDelivered = order.status === 'Delivered';
    const isCancelled = order.status === 'Cancelled';
    const isActive = order.status === 'Active';

    return (
        <TouchableOpacity 
          onPress={() => { triggerHaptic('light'); onPress(); }} 
          activeOpacity={0.9} 
          className="bg-white rounded-[24px] p-4 mb-3 shadow-sm border border-gray-100"
        >
            <View className="flex-row justify-between items-start mb-4">
                <View className="flex-row items-center flex-1 pr-2">
                    <View className="w-[60px] h-[60px] rounded-xl overflow-hidden border border-gray-100 bg-gray-100 items-center justify-center shadow-inner">
                        {order.image ? (
                            <Image source={{ uri: order.image }} className="w-full h-full" resizeMode="cover" />
                        ) : (
                            <Text className="font-black text-2xl text-gray-400 uppercase">{order.restaurant.charAt(0)}</Text>
                        )}
                    </View>
                    <View className="ml-3.5 flex-1">
                        <Text className="text-dark font-black text-base uppercase tracking-tighter" numberOfLines={1}>{order.restaurant}</Text>
                        
                        <View className="flex-row items-center mt-1 mb-1.5">
                            <Text className="text-muted text-[10px] font-bold uppercase tracking-widest">#{order.id}</Text>
                            <View className="w-1 h-1 bg-gray-300 rounded-full mx-1.5" />
                            <Text className="text-muted text-[10px] font-bold uppercase tracking-widest">{order.date}</Text>
                        </View>
                        
                        {truncatedPreview ? (
                            <Text className="text-gray-500 text-[12px] font-semibold" numberOfLines={1}>{truncatedPreview}</Text>
                        ) : null}
                    </View>
                </View>
                
                <View className={`px-2 py-1 rounded-md flex-row items-center ${isDelivered ? 'bg-[#E8F5E9]' : isCancelled ? 'bg-[#FFEBEE]' : 'bg-[#FFF3E0]'}`}>
                    <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isDelivered ? 'bg-[#2E7D32]' : isCancelled ? 'bg-[#C62828]' : 'bg-[#FF6B00]'}`} />
                    <Text className={`text-[9px] font-black uppercase tracking-widest ${isDelivered ? 'text-[#2E7D32]' : isCancelled ? 'text-[#C62828]' : 'text-[#FF6B00]'}`}>
                        {order.status}
                    </Text>
                </View>
            </View>

            <View className="bg-gray-50/70 rounded-2xl p-3.5 flex-row items-center justify-between border border-gray-100 mt-1">
                <View className="flex-row items-center">
                    <Text className="text-muted font-bold text-[12px]">{order.items} Items</Text>
                    <View className="w-1 h-1 bg-gray-300 rounded-full mx-2" />
                    <Text className="text-dark font-black text-[15px]">₹{order.total}</Text>
                </View>
                
                {isDelivered && (
                    <TouchableOpacity 
                      className="bg-[#FF6B00] px-5 py-2.5 rounded-xl shadow-sm shadow-[#FF6B00]/20" 
                      onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}
                    >
                        <Text className="text-white font-black text-[11px] uppercase tracking-widest">Reorder</Text>
                    </TouchableOpacity>
                )}
                {isCancelled && (
                    <TouchableOpacity 
                      className="bg-white px-5 py-2.5 rounded-xl border border-[#FF6B00]" 
                      onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}
                    >
                        <Text className="text-[#FF6B00] font-black text-[11px] uppercase tracking-widest">Reorder</Text>
                    </TouchableOpacity>
                )}
                {isActive && (
                    <TouchableOpacity onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}>
                         <Text className="text-[#FF6B00] font-bold text-[12px] pr-2">Track Order →</Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default function OrdersScreen() {
    const router = useRouter();
    const { subscribed } = useLocalSearchParams();
    
    const [activeFilter, setActiveFilter] = useState('All');
    const filters = ['All', 'Active', 'Delivered', 'Cancelled'];

    const filteredOrders = mockOrders.filter(order => {
        if (activeFilter === 'All') return true;
        return order.status === activeFilter;
    });

    const activeTiffin = subscribed ? {
         provider: "Mom's Kitchen Tiffin",
         plan: "15 Days Basic",
         remaining: 14,
         nextMeal: "Lunch (1:00 PM)",
         nextMenu: "Aloo Gobi, Dal Tadka, 4 Roti, Salad"
    } : null;

    const renderHeader = () => (
        <View className="mb-4">
            {/* Header Lock */}
            <View className="flex-row items-center mb-6">
                <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} className="mr-3 p-2 bg-white rounded-full shadow-sm border border-gray-100">
                   <ChevronLeft size={24} color="#03081F" />
                </TouchableOpacity>
                <Text className="text-dark font-black text-2xl uppercase tracking-tighter">My Orders</Text>
            </View>

            {/* Scrolling Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
                {filters.map(filter => (
                   <TouchableOpacity 
                     key={filter} 
                     onPress={() => {
                       triggerHaptic('light');
                       setActiveFilter(filter);
                     }}
                     className={`px-5 py-2.5 rounded-full mr-2.5 ${activeFilter === filter ? 'bg-[#FF6B00]' : 'bg-gray-100'}`}
                   >
                     <Text className={`font-black uppercase tracking-wider text-[11px] ${activeFilter === filter ? 'text-white' : 'text-gray-500'}`}>
                        {filter}
                     </Text>
                   </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Active Tiffins Block */}
            {activeTiffin && activeFilter === 'All' && (
               <View className="mb-6 mt-2">
                  <Text className="text-gray-400 font-black text-[11px] uppercase tracking-widest mb-3 ml-1">Subscriptions</Text>
                  <View className="bg-[#FFF4ED] border border-[#FFD8C4] rounded-[24px] p-5">
                     <View className="flex-row justify-between items-center pb-4 border-b border-[#FFD8C4] mb-4">
                        <View>
                           <Text className="text-dark font-black text-[13px] uppercase">{activeTiffin.provider}</Text>
                           <Text className="text-[#E8500A] font-bold text-xs mt-0.5">{activeTiffin.plan}</Text>
                        </View>
                        <View className="bg-white px-3 py-1.5 rounded-full border border-[#FFD8C4]">
                           <Text className="text-dark font-black text-[10px] uppercase tracking-widest">{activeTiffin.remaining} Days Left</Text>
                        </View>
                     </View>
                     
                     <View className="flex-row items-start">
                        <View className="w-10 h-10 bg-white rounded-full items-center justify-center mr-3 mt-1 shadow-sm">
                           <UtensilsCrossed size={18} color="#E8500A" />
                        </View>
                        <View className="flex-1">
                           <Text className="text-gray-500 font-bold text-[10px] uppercase tracking-widest mb-1">Upcoming • {activeTiffin.nextMeal}</Text>
                           <Text className="text-dark font-black text-[13px] leading-tight mb-4">{activeTiffin.nextMenu}</Text>
                           <View className="flex-row gap-2">
                               <TouchableOpacity onPress={() => triggerHaptic('medium')} className="flex-1 bg-white border border-[#FFD8C4] py-2.5 rounded-xl items-center shadow-sm">
                                  <Text className="text-dark font-black text-[10px] uppercase tracking-widest">Skip Meal</Text>
                               </TouchableOpacity>
                               <TouchableOpacity onPress={() => triggerHaptic('light')} className="flex-1 bg-[#E8500A] py-2.5 rounded-xl items-center shadow-sm shadow-[#E8500A]/30">
                                  <Text className="text-white font-black text-[10px] uppercase tracking-widest">Manage</Text>
                               </TouchableOpacity>
                           </View>
                        </View>
                     </View>
                  </View>
               </View>
            )}
        </View>
    );

    const renderEmpty = () => (
        <View className="items-center justify-center py-24 px-10">
            <View className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-full items-center justify-center mb-6 shadow-sm">
                <Package size={36} color="#9CA3AF" />
            </View>
            <Text className="text-dark font-black text-xl mb-2 text-center tracking-tighter">No orders yet</Text>
            <Text className="text-gray-400 font-bold text-[13px] text-center mb-8 px-4">Your past orders will appear here</Text>

            <TouchableOpacity 
                className="bg-[#FF6B00] py-3.5 px-8 rounded-xl shadow-md shadow-[#FF6B00]/30"
                onPress={() => { triggerHaptic('selection'); router.push('/(tabs)' as any); }}
            >
                <Text className="text-white font-black text-sm uppercase tracking-wider text-center">Browse Restaurants</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white px-4" edges={['top']}>
            <StatusBar style="dark" />
            <FlatList
                data={filteredOrders}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={{ paddingBottom: 80 }}
                renderItem={({ item }) => (
                    // TODO: Fetch order details from API on drilldown
                    <OrderCard 
                        order={item} 
                        onPress={() => router.push(`/orders/${item.id}` as any)} 
                    />
                )}
            />
        </SafeAreaView>
    );
}
