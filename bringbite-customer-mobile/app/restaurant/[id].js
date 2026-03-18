import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Star, Clock, Info, ChevronLeft, Search, Share2, Heart } from "lucide-react-native";
import { menuItems, restaurants } from "../../src/data/mockData";
import { MenuProductCard } from "../../src/components/Cards";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, updateQty, clearCart } from "../../src/store/slices/cartSlice";

export default function RestaurantDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  
  const restaurant = restaurants.find(r => r.id === parseInt(id));
  const menu = menuItems[id] || {};
  const cartItems = useSelector(state => state.cart.cart);
  
  const getQuantity = (productId) => {
    const item = cartItems.find(i => i.id === productId);
    return item ? item.qty : 0;
  };

  if (!restaurant) return null;

  return (
    <View className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Banner Section */}
        <View className="h-64 relative">
          <Image 
            source={{ uri: restaurant.bannerImage }} 
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute inset-0 bg-black/30" />
          
          <SafeAreaView className="absolute top-0 left-0 right-0">
            <View className="flex-row items-center justify-between px-4 py-2">
              <TouchableOpacity 
                onPress={() => router.back()}
                className="w-10 h-10 bg-white/20 rounded-full items-center justify-center backdrop-blur-md"
              >
                <ChevronLeft color="white" size={24} />
              </TouchableOpacity>
              <View className="flex-row gap-3">
                <TouchableOpacity className="w-10 h-10 bg-white/20 rounded-full items-center justify-center backdrop-blur-md">
                  <Share2 color="white" size={20} />
                </TouchableOpacity>
                <TouchableOpacity className="w-10 h-10 bg-white/20 rounded-full items-center justify-center backdrop-blur-md">
                  <Heart color="white" size={20} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Restaurant Header Info */}
        <View className="px-5 -mt-10 mb-6">
          <View className="bg-white rounded-[32px] p-6 shadow-xl border border-gray-100">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-1">
                <Text className="text-2xl font-black text-dark mb-1">{restaurant.name}</Text>
                <Text className="text-muted text-xs">{restaurant.cuisines.join(" • ")}</Text>
              </View>
              <View className="w-14 h-14 bg-gray-50 rounded-2xl items-center justify-center border border-gray-100 p-2">
                 <Image source={{ uri: restaurant.logo }} className="w-full h-full" resizeMode="contain" />
              </View>
            </View>
            
            <View className="flex-row items-center justify-between pt-4 border-t border-gray-50">
               <View className="items-center border-r border-gray-100 flex-1">
                  <View className="flex-row items-center mb-1">
                    <Star size={14} color="#FF8A00" fill="#FF8A00" />
                    <Text className="text-dark font-black text-sm ml-1">{restaurant.rating}</Text>
                  </View>
                  <Text className="text-muted text-[10px] font-bold uppercase">{restaurant.reviews} Reviews</Text>
               </View>
               <View className="items-center border-r border-gray-100 flex-1">
                  <View className="flex-row items-center mb-1">
                    <Clock size={14} color="#6B7280" />
                    <Text className="text-dark font-black text-sm ml-1">{restaurant.deliveryTime}m</Text>
                  </View>
                  <Text className="text-muted text-[10px] font-bold uppercase">Delivery</Text>
               </View>
               <View className="items-center flex-1">
                  <Text className="text-dark font-black text-sm mb-1 text-center">{restaurant.price.split(' ')[0]}</Text>
                  <Text className="text-muted text-[10px] font-bold uppercase text-center">Min Order</Text>
               </View>
            </View>
          </View>
        </View>

        {/* Menu Sections */}
        {Object.entries(menu).map(([category, items]) => (
          <View key={category} className="px-5 mb-8">
            <View className="flex-row items-center mb-6">
              <View className="w-2 h-8 bg-primary rounded-full mr-3" />
              <Text className="text-xl font-black text-dark">{category}</Text>
              <Text className="text-muted text-xs ml-3 font-bold bg-gray-50 px-3 py-1 rounded-full">{items.length}</Text>
            </View>
            
            {items.map(item => (
              <MenuProductCard 
                key={item.id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                isVeg={item.isVeg}
                quantity={getQuantity(item.id)}
                onAdd={() => dispatch(addToCart({ item, restaurantId: id }))}
                onIncrement={() => dispatch(updateQty({ itemId: item.id, delta: 1 }))}
                onDecrement={() => dispatch(updateQty({ itemId: item.id, delta: -1 }))}
              />
            ))}
          </View>
        ))}

        <View className="h-40" />
      </ScrollView>

      {/* Floating Cart (Visible if items in cart) */}
      {cartItems.length > 0 && (
        <View className="absolute bottom-6 left-5 right-5">
           <TouchableOpacity 
            activeOpacity={0.9}
            onPress={() => router.push("/cart")}
            className="bg-dark rounded-3xl p-5 flex-row items-center justify-between shadow-2xl"
           >
              <View className="flex-row items-center">
                <View className="bg-primary w-8 h-8 rounded-xl items-center justify-center mr-3">
                  <Text className="text-white font-black text-xs">{cartItems.reduce((sum, i) => sum + i.qty, 0)}</Text>
                </View>
                <View>
                  <Text className="text-white font-black text-base uppercase tracking-widest">View Cart</Text>
                  <Text className="text-primary-foreground/60 text-[10px] font-bold uppercase tracking-widest">From {restaurant.name}</Text>
                </View>
              </View>
              <View className="flex-row items-center">
                <Text className="text-white font-black text-xl mr-2">₹{cartItems.reduce((sum, i) => sum + (i.price * i.qty), 0)}</Text>
                <ChevronRight size={20} color="white" />
              </View>
           </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
