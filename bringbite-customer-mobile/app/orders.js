import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { ShoppingBag, ChevronRight, Clock, Star, ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";

export default function OrdersScreen() {
  const router = useRouter();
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
    <View className="flex-1 bg-cream px-4 pt-14">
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
                <View className={`px-3 py-1.5 rounded-full ${order.status === 'Delivered' ? 'bg-green-50' : 'bg-red-50'}`}>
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
