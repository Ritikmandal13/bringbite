import { View, Text, Image, TouchableOpacity, ImageBackground } from "react-native";
import { Plus, Minus, Star, Clock, Heart, ShieldCheck } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export const RestaurantCard = ({ bannerImage, logo, name, rating, deliveryTime, price, cuisines = [], onClick }) => {
  return (
    <TouchableOpacity
      onPress={onClick}
      activeOpacity={0.95}
      className="w-full mb-8"
    >
      <View className="rounded-[28px] overflow-hidden bg-white shadow-sm border border-gray-100">
        {/* Banner with Gradient & Overlay Content */}
        <ImageBackground
          source={{ uri: bannerImage || logo }}
          className="w-full h-48 justify-between"
          resizeMode="cover"
        >
          {/* Top Row: Liked & More actions */}
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            className="w-full pt-4 pb-8 px-4 flex-row justify-between items-start"
          >
            <View className="bg-white/95 px-2.5 py-1.5 rounded-full flex-row items-center border border-white/20 shadow-sm">
              <ShieldCheck size={14} color="#059669" />
              <Text className="text-[#059669] text-[10px] font-black tracking-wider ml-1 uppercase">Promoted</Text>
            </View>
            <TouchableOpacity className="bg-white/95 p-2 rounded-full shadow-sm border border-white/20">
              <Heart size={16} color="#FF3E3E" />
            </TouchableOpacity>
          </LinearGradient>

          {/* Bottom Row: Offer Gradient */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.9)']}
            className="w-full pt-10 pb-4 px-4 flex-row justify-between items-end"
          >
            <View>
              <Text className="text-white font-black text-2xl tracking-tight leading-none shadow-sm">60% OFF</Text>
              <Text className="text-white/90 font-bold text-[13px] mt-0.5 tracking-tight shadow-sm">UPTO ₹120</Text>
            </View>
            <View className="bg-white/20 px-3 py-1.5 rounded-xl flex-row items-center border border-white/30 backdrop-blur-md">
              <Clock size={12} color="#FFF" />
              <Text className="text-white font-extrabold text-[11px] ml-1.5 shadow-sm">{deliveryTime} MINS</Text>
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* Content Footer */}
        <View className="p-4 pt-4 flex-row items-start justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-[20px] font-black text-dark tracking-tight mb-0.5">{name}</Text>
            <Text className="text-[13px] font-medium text-gray-500 mb-2" numberOfLines={1}>
              {cuisines.join(' • ')}
            </Text>
            
            <View className="flex-row items-center">
              <View className="flex-row items-center bg-[#25973A] px-1.5 py-0.5 rounded mr-3">
                <Text className="text-white font-extrabold text-[12px] mr-1">{rating}</Text>
                <Star size={10} color="#FFF" fill="#FFF" />
              </View>
              <Text className="text-gray-500 font-bold text-[12px]">{price}</Text>
            </View>
          </View>
          
          <View className="w-[50px] h-[50px] bg-white rounded-2xl border border-gray-100 items-center justify-center p-1 shadow-sm elevation-[2]">
            <Image source={{ uri: logo }} className="w-full h-full rounded-xl bg-white" resizeMode="contain" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const CategoryCard = ({ image, name, count = 21, bgColor = '#FFF9E5', onClick }) => {
  return (
    <TouchableOpacity
      onPress={onClick}
      activeOpacity={0.8}
      className="mr-1 items-center"
      style={{ width: 85 }}
    >
      <View 
        style={{ backgroundColor: bgColor }} 
        className="w-[75px] h-[75px] rounded-full overflow-hidden border-2 border-white shadow-sm mb-2"
        elevation={2}
      >
        <Image
          source={{ uri: image }}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
      <Text className="text-dark font-extrabold text-[12px] text-center" numberOfLines={1}>{name}</Text>
      <Text className="text-gray-500 font-bold text-[10px] mt-0.5">{count} places</Text>
    </TouchableOpacity>
  );
};

export const MenuProductCard = ({ 
  image, 
  name, 
  description, 
  price, 
  onAdd, 
  quantity = 0, 
  onIncrement, 
  onDecrement,
  isVeg = true
}) => {
  return (
    <View className="bg-white rounded-3xl border border-gray-100 flex-row p-4 mb-4 shadow-sm items-center">
      <View className="flex-1 pr-4">
        <View className="flex-row items-center mb-1">
          <View className={`w-3 h-3 border rounded-sm items-center justify-center ${isVeg ? 'border-green-600' : 'border-red-600'}`}>
            <View className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
          </View>
        </View>
        <Text className="text-dark font-bold text-base mb-1">{name}</Text>
        <Text className="text-muted text-xs mb-3" numberOfLines={2}>{description}</Text>
        <Text className="text-dark font-black text-lg">₹{price}</Text>
      </View>
      
      <View className="w-24 h-24 relative">
        <Image
          source={{ uri: image }}
          className="w-full h-full rounded-2xl"
          resizeMode="cover"
        />
        <View className="absolute -bottom-2 left-0 right-0 items-center">
          {quantity > 0 ? (
            <View className="flex-row items-center bg-white rounded-xl shadow-lg border border-gray-100 px-1 py-1">
               <TouchableOpacity onPress={onDecrement} className="p-1 bg-gray-50 rounded-lg">
                <Minus size={14} color="#03081F" />
              </TouchableOpacity>
              <Text className="font-bold min-w-[20px] text-center text-dark text-xs mx-1">{quantity}</Text>
              <TouchableOpacity onPress={onIncrement} className="p-1 bg-primary rounded-lg">
                <Plus size={14} color="white" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              onPress={onAdd}
              className="bg-white px-4 py-1.5 rounded-xl border border-dark shadow-md"
            >
              <Text className="text-xs font-bold text-dark">ADD</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};
