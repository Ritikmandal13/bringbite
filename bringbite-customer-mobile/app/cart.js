import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { ChevronLeft, MapPin, CreditCard, Wallet, Smartphone, IndianRupee, Trash2, Plus, Minus, Tag, ShieldCheck, ChevronRight } from "lucide-react-native";
import { updateQty, clearCart } from "../src/store/slices/cartSlice";
import { useState } from "react";

export default function CartScreen() {
  const cartItems = useSelector(state => state.cart.cart);
  const router = useRouter();
  const dispatch = useDispatch();
  
  const [selectedPayment, setSelectedPayment] = useState('UPI');
  const [isPlaced, setIsPlaced] = useState(false);

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = 35;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + deliveryFee + tax;

  const handlePlaceOrder = () => {
    setIsPlaced(true);
    setTimeout(() => {
      dispatch(clearCart());
      router.replace("/(tabs)/orders");
    }, 2000);
  };

  if (isPlaced) {
    return (
      <View className="flex-1 bg-cream items-center justify-center p-10">
        <View className="w-24 h-24 bg-success rounded-[32px] items-center justify-center mb-6 shadow-xl shadow-success/20">
          <ShieldCheck size={48} color="white" />
        </View>
        <Text className="text-dark font-black text-3xl text-center mb-2 uppercase italic">Order Placed!</Text>
        <Text className="text-muted text-center font-bold text-sm mb-10 leading-relaxed">
          Your delicious meal is being prepared. Get ready!
        </Text>
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View className="flex-1 bg-cream items-center justify-center p-10">
        <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-6">
           <Trash2 size={32} color="#D1D5DB" />
        </View>
        <Text className="text-dark font-black text-xl mb-2">Your cart is empty</Text>
        <TouchableOpacity 
          onPress={() => router.push("/(tabs)")}
          className="bg-primary px-8 py-3 rounded-2xl shadow-lg mt-4"
        >
          <Text className="text-white font-black uppercase tracking-widest text-xs">Browse Food</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cream">
      <SafeAreaView className="bg-white border-b border-gray-100">
        <View className="flex-row items-center px-4 py-3">
          <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center">
            <ChevronLeft size={24} color="#03081F" />
          </TouchableOpacity>
          <Text className="text-dark font-black text-lg ml-2 uppercase italic">Checkout</Text>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} className="p-4">
        {/* Delivery Address */}
        <View className="bg-white rounded-[32px] p-6 mb-6 shadow-sm border border-gray-100">
           <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <MapPin size={18} color="#3B82F6" />
                <Text className="text-dark font-black text-xs uppercase tracking-widest ml-2">Delivery Address</Text>
              </View>
              <TouchableOpacity>
                <Text className="text-primary font-bold text-[10px] uppercase">Change</Text>
              </TouchableOpacity>
           </View>
           <Text className="text-dark font-bold text-sm">Home • Ritik Mandal</Text>
           <Text className="text-muted text-xs mt-1">H-123, Sector 62, Noida, Uttar Pradesh 201301</Text>
        </View>

        {/* Cart Items */}
        <View className="bg-white rounded-[32px] p-6 mb-6 shadow-sm border border-gray-100">
           <Text className="text-dark font-black text-xs uppercase tracking-widest mb-6">Your Order</Text>
           {cartItems.map((item) => (
             <View key={item.id} className="flex-row items-center mb-6">
                <View className="w-14 h-14 bg-gray-50 rounded-2xl overflow-hidden mr-4 border border-gray-100 p-1">
                   <Image source={{ uri: item.image }} className="w-full h-full rounded-xl" resizeMode="cover" />
                </View>
                <View className="flex-1">
                   <Text className="text-dark font-bold text-sm" numberOfLines={1}>{item.name}</Text>
                   <Text className="text-dark font-black text-sm mt-1">₹{item.price * item.qty}</Text>
                </View>
                <View className="flex-row items-center bg-gray-50 rounded-xl px-2 py-1.5 border border-gray-100">
                   <TouchableOpacity onPress={() => dispatch(updateQty({ itemId: item.id, delta: -1 }))}>
                      <Minus size={14} color="#03081F" />
                   </TouchableOpacity>
                   <Text className="font-bold min-w-[24px] text-center text-dark text-xs">{item.qty}</Text>
                   <TouchableOpacity onPress={() => dispatch(updateQty({ itemId: item.id, delta: 1 }))}>
                      <Plus size={14} color="#03081F" />
                   </TouchableOpacity>
                </View>
             </View>
           ))}
        </View>

        {/* Payment Methods */}
        <View className="bg-white rounded-[32px] p-6 mb-6 shadow-sm border border-gray-100">
           <Text className="text-dark font-black text-xs uppercase tracking-widest mb-6">Payment Method</Text>
           <View className="flex-row justify-between">
              {[
                { id: 'UPI', icon: Smartphone, label: 'UPI' },
                { id: 'Card', icon: CreditCard, label: 'Card' },
                { id: 'Wallet', icon: Wallet, label: 'Wallet' },
                { id: 'Cash', icon: IndianRupee, label: 'Cash' },
              ].map((method) => (
                <TouchableOpacity 
                   key={method.id}
                   onPress={() => setSelectedPayment(method.id)}
                   className={`items-center justify-center p-3 rounded-2xl border-2 w-[22%] ${selectedPayment === method.id ? 'border-primary bg-primary/5' : 'border-gray-50 bg-white'}`}
                >
                   <method.icon size={20} color={selectedPayment === method.id ? '#FF8A00' : '#9CA3AF'} />
                   <Text className={`text-[9px] font-black uppercase tracking-widest mt-2 ${selectedPayment === method.id ? 'text-primary' : 'text-muted'}`}>{method.label}</Text>
                </TouchableOpacity>
              ))}
           </View>
        </View>

        {/* Bill Breakdown */}
        <View className="bg-dark rounded-[32px] p-6 mb-10 shadow-xl">
           <View className="flex-row justify-between mb-3">
              <Text className="text-gray-400 font-bold text-xs uppercase">Item Total</Text>
              <Text className="text-white font-bold text-sm">₹{cartTotal}</Text>
           </View>
           <View className="flex-row justify-between mb-3">
              <Text className="text-gray-400 font-bold text-xs uppercase">Delivery Fee</Text>
              <Text className="text-white font-bold text-sm">₹{deliveryFee}</Text>
           </View>
           <View className="flex-row justify-between mb-5 pb-5 border-b border-white/10">
              <Text className="text-gray-400 font-bold text-xs uppercase">Taxes</Text>
              <Text className="text-white font-bold text-sm">₹{tax}</Text>
           </View>
           <View className="flex-row justify-between items-end">
              <View>
                 <Text className="text-primary font-black text-[10px] uppercase tracking-widest mb-1">Total Amount</Text>
                 <Text className="text-white font-black text-3xl italic">₹{total}</Text>
              </View>
              <View className="w-12 h-12 bg-white/10 rounded-2xl items-center justify-center border border-white/20">
                 <Tag size={24} color="#FF8A00" />
              </View>
           </View>
        </View>

        <View className="h-20" />
      </ScrollView>

      {/* Place Order CTA */}
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-gray-100">
         <TouchableOpacity 
           activeOpacity={0.9}
           onPress={handlePlaceOrder}
           className="bg-primary py-5 rounded-[28px] flex-row items-center justify-center shadow-2xl shadow-primary/20"
         >
            <Text className="text-white font-black text-base uppercase tracking-widest mr-2">Confirm & Place Order</Text>
            <ChevronRight size={20} color="white" />
         </TouchableOpacity>
      </View>
    </View>
  );
}
