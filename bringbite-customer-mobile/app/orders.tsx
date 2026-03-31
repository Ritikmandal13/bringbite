import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { ShoppingBag, ChevronRight, Clock, Star, ChevronLeft, CalendarDays, UtensilsCrossed } from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function OrdersScreen() {
  const router = useRouter();
  const { subscribed } = useLocalSearchParams();

  const activeTiffin = subscribed ? {
     provider: "Mom's Kitchen Tiffin",
     plan: "15 Days Basic",
     remaining: 14,
     nextMeal: "Lunch (1:00 PM)",
     nextMenu: "Aloo Gobi, Dal Tadka, 4 Roti, Salad"
  } : null;

  const orders = [
    {
      id: 'OR-88542',
      restaurant: "Haldiram's",
      date: '12 Mar 2026',
      total: 549,
      items: 3,
      status: 'Delivered',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80'
    },
    {
      id: 'OR-88531',
      restaurant: 'Wow! Momo',
      date: '10 Mar 2026',
      total: 220,
      items: 1,
      status: 'Delivered',
      image: 'https://images.unsplash.com/photo-1534422298391-e4f8c170db06?w=800&q=80'
    },
    {
      id: 'OR-88499',
      restaurant: 'Paradise Biryani',
      date: '05 Mar 2026',
      total: 890,
      items: 4,
      status: 'Cancelled',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80'
    }
  ];

  return (
    <View className="flex-1 bg-white px-4 pt-14">
      {/* Header */}
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-3 p-2 bg-white rounded-full shadow-sm border border-gray-100">
           <ChevronLeft size={24} color="#03081F" />
        </TouchableOpacity>
        <View className="w-12 h-12 bg-dark rounded-2xl items-center justify-center mr-4 shadow-lg">
          <ShoppingBag size={24} color="white" />
        </View>
        <View>
          <Text className="text-dark font-black text-2xl uppercase tracking-tighter italic">My Orders</Text>
          <Text className="text-muted text-[10px] font-bold uppercase tracking-widest">History & Status</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Active Tiffins Block */}
        {activeTiffin && (
           <View className="mb-8 mt-2">
              <Text className="text-dark font-black text-lg uppercase tracking-wider mb-4">Active Subscriptions</Text>
              <View className="bg-[#FFF4ED] border border-[#FFD8C4] rounded-[24px] p-5">
                 <View className="flex-row justify-between items-center pb-4 border-b border-[#FFD8C4] mb-4">
                    <View>
                       <Text className="text-dark font-black text-sm uppercase">{activeTiffin.provider}</Text>
                       <Text className="text-[#E8500A] font-bold text-xs mt-1">{activeTiffin.plan}</Text>
                    </View>
                    <View className="bg-white px-3 py-1.5 rounded-full border border-[#FFD8C4]">
                       <Text className="text-dark font-black text-xs">{activeTiffin.remaining} Days Left</Text>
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
                           <TouchableOpacity className="flex-1 bg-white border border-[#FFD8C4] py-2.5 rounded-xl items-center shadow-sm">
                              <Text className="text-dark font-black text-[10px] uppercase tracking-widest">Skip Meal</Text>
                           </TouchableOpacity>
                           <TouchableOpacity className="flex-1 bg-[#E8500A] py-2.5 rounded-xl items-center shadow-sm shadow-[#E8500A]/30">
                              <Text className="text-white font-black text-[10px] uppercase tracking-widest">Manage Plan</Text>
                           </TouchableOpacity>
                       </View>
                    </View>
                 </View>
              </View>
           </View>
        )}

        <Text className="text-dark font-black text-lg uppercase tracking-wider mb-4">Past Orders</Text>

        {orders.length > 0 ? (
          orders.map((order) => (
             <TouchableOpacity 
              key={order.id}
              activeOpacity={0.9}
              className="bg-white rounded-[32px] p-5 mb-5 shadow-sm border border-gray-100"
            >
              <View className="flex-row justify-between items-start mb-5">
                <View className="flex-row items-center">
                  <View className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-100 shadow-inner">
                    <Image source={{ uri: order.image }} className="w-full h-full" resizeMode="cover" />
                  </View>
                  <View className="ml-4">
                    <Text className="text-dark font-black text-base uppercase italic">{order.restaurant}</Text>
                    <View className="flex-row items-center mt-1">
                      <Text className="text-muted text-[10px] font-bold uppercase tracking-widest">#{order.id}</Text>
                      <View className="w-1 h-1 bg-gray-300 rounded-full mx-2" />
                      <Text className="text-muted text-[10px] font-bold uppercase tracking-widest">{order.date}</Text>
                    </View>
                  </View>
                </View>
                <View className={`px-3 py-1.5 rounded-full flex-row items-center ${order.status === 'Delivered' ? 'bg-green-50' : 'bg-red-50'}`}>
                  {order.status === 'Delivered' && <View className="w-1.5 h-1.5 rounded-full bg-green-500 mr-2" />}
                  <Text className={`text-[9px] font-black uppercase tracking-widest ${order.status === 'Delivered' ? 'text-green-600' : 'text-red-600'}`}>
                    {order.status}
                  </Text>
                </View>
              </View>

              <View className="bg-gray-50/50 rounded-2xl p-4 flex-row items-center justify-between border border-gray-100">
                <View className="flex-row items-center">
                  <Text className="text-muted font-bold text-xs">{order.items} Items</Text>
                  <View className="w-1 h-1 bg-gray-300 rounded-full mx-2" />
                  <Text className="text-dark font-black text-lg">₹{order.total}</Text>
                </View>
                <View className="flex-row gap-2">
                   <TouchableOpacity className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200">
                      <Text className="text-dark font-black text-[10px] uppercase tracking-widest">Reorder</Text>
                   </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View className="items-center justify-center py-20">
             <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-6">
                <ShoppingBag size={32} color="#D1D5DB" />
             </View>
             <Text className="text-dark font-black text-xl mb-2">No Orders Yet</Text>
             <Text className="text-muted text-center font-bold text-xs px-10">You haven't ordered anything yet. Time to treat yourself!</Text>
          </View>
        )}
        
        <View className="h-20" />
      </ScrollView>
    </View>
  );
}
