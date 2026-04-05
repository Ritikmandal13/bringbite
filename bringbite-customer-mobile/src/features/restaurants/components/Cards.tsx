import { View, Text, Image, TouchableOpacity, ImageBackground, Animated as RNAnimated } from "react-native";
import { Plus, Minus, Star, Clock, Heart, ShieldCheck } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState, useEffect } from "react";
import triggerHaptic from "~/src/utils/haptics";

// Animated shimmer skeleton for loading/failed images
const ShimmerBox = ({ width, height, style }) => {
  const shimmerAnim = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    const loop = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(shimmerAnim, { toValue: 1, duration: 600, useNativeDriver: false }),
        RNAnimated.timing(shimmerAnim, { toValue: 0, duration: 600, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const bg = shimmerAnim.interpolate({ inputRange: [0, 1], outputRange: ['#F0F0F0', '#E0E0E0'] });
  return <RNAnimated.View style={[{ width, height, backgroundColor: bg }, style]} />;
};

const formatRating = (r) => {
  const num = parseFloat(r);
  if (isNaN(num)) return '0.0';
  return num % 1 === 0 ? num.toFixed(1) : num.toString();
};

const formatPrice = (p) => {
  if (!p) return '';
  const match = p.match(/\d+/);
  return match ? `Avg. ₹${match[0]}` : p;
};

export const RestaurantCard = React.memo(({ bannerImage, logo, name, rating, deliveryTime, price, cuisines = [], onClick, compact = false, cardWidth, promoted = false }: any) => {
  
  // Compact Grid Card
  if (compact && cardWidth) {
    const scaleAnim = useRef(new RNAnimated.Value(1)).current;
    const [imgError, setImgError] = useState(false);

    const onPressIn = () => {
      RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }).start();
    };
    const onPressOut = () => {
      RNAnimated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    };

    return (
      <RNAnimated.View style={{ width: cardWidth, transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={() => { triggerHaptic('light'); onClick && onClick(); }}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          activeOpacity={1}
        >
          <View style={{
            borderRadius: 16,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 3,
          }}>
            {/* Image Area */}
            <View style={{ width: '100%', height: 130, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' }}>
              {imgError || (!bannerImage && !logo) ? (
                // Animated shimmer skeleton fallback
                <ShimmerBox width="100%" height={130} style={{}} />
              ) : (
                <ImageBackground
                  source={typeof (bannerImage || logo) === 'string' ? { uri: bannerImage || logo } : (bannerImage || logo)}
                  style={{ width: '100%', height: 130 }}
                  resizeMode="cover"
                  onError={() => setImgError(true)}
                >
                  {/* Bottom gradient for readability */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.5)']}
                    style={{ flex: 1 }}
                  />
                </ImageBackground>
              )}

              {/* PROMOTED Badge */}
              {promoted && (
                <View style={{
                  position: 'absolute', top: 8, left: 8,
                  backgroundColor: '#1C1C2E', borderRadius: 100,
                  paddingHorizontal: 10, paddingVertical: 4,
                }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>PROMOTED</Text>
                </View>
              )}

              {/* Delivery Time Badge */}
              <View style={{
                position: 'absolute', bottom: 8, left: 8,
                backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 100,
                paddingHorizontal: 8, paddingVertical: 4,
                flexDirection: 'row', alignItems: 'center', gap: 4,
              }}>
                <Clock size={10} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>{deliveryTime} min</Text>
              </View>
            </View>

            {/* Card Body */}
            <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 }}>
              {/* Restaurant Name */}
              <Text 
                numberOfLines={1} 
                style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E', marginBottom: 3 }}
              >
                {name}
              </Text>

              {/* Cuisine Tags */}
              <Text 
                numberOfLines={1} 
                style={{ fontSize: 12, fontWeight: '500', color: '#666666', marginBottom: 8 }}
              >
                {cuisines.slice(0, 2).join(' • ')}
              </Text>

              {/* Bottom Row: Rating + Price */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{
                  backgroundColor: '#E8F5E9', borderRadius: 6,
                  paddingHorizontal: 8, paddingVertical: 3,
                  flexDirection: 'row', alignItems: 'center', gap: 3,
                }}>
                  <Star size={10} color="#2E7D32" fill="#2E7D32" />
                  <Text style={{ color: '#2E7D32', fontSize: 12, fontWeight: '700' }}>{formatRating(rating)}</Text>
                </View>
                <Text style={{ color: '#888888', fontSize: 12, fontWeight: '500' }}>{formatPrice(price)}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </RNAnimated.View>
    );
  }

  // Full-width Card (original)
  return (
    <TouchableOpacity
      onPress={() => { triggerHaptic('light'); onClick && onClick(); }}
      activeOpacity={0.95}
      className="w-full mb-8"
    >
      <View className="rounded-[28px] overflow-hidden bg-white shadow-sm border border-gray-100">
        {/* Banner with Gradient & Overlay Content */}
        <ImageBackground
          source={typeof (bannerImage || logo) === 'string' ? { uri: bannerImage || logo } : (bannerImage || logo)}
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
            <Image source={typeof logo === 'string' ? { uri: logo } : logo} className="w-full h-full rounded-xl bg-white" resizeMode="contain" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
});

export const CategoryCard = ({ image, name, count = 21, bgColor = '#FFF9E5', onClick }) => {
  return (
    <TouchableOpacity
      onPress={onClick}
      activeOpacity={0.8}
      className="mr-1 items-center"
      style={{ width: 85 }}
    >
      <View 
        style={{ backgroundColor: bgColor, elevation: 2 }} 
        className="w-[75px] h-[75px] rounded-full overflow-hidden border-2 border-white shadow-sm mb-2"
      >
        <Image
          source={typeof image === 'string' ? { uri: image } : image}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
      <Text className="text-dark font-extrabold text-[12px] text-center" numberOfLines={1}>{name}</Text>
      <Text className="text-gray-500 font-bold text-[10px] mt-0.5">{count} places</Text>
    </TouchableOpacity>
  );
};

export const MenuProductCard = React.memo(({ 
  image, 
  name, 
  description, 
  price, 
  discountedPrice,
  onAdd, 
  quantity = 0, 
  onIncrement, 
  onDecrement,
  isVeg = true,
  isBestseller = false,
  isCustomizable = false,
  disabled = false,
}: any) => {
  const [imgError, setImgError] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const qtyScale = useRef(new RNAnimated.Value(1)).current;
  const btnScale = useRef(new RNAnimated.Value(1)).current;

  const animateQtyChange = () => {
    RNAnimated.sequence([
      RNAnimated.timing(qtyScale, { toValue: 1.3, duration: 75, useNativeDriver: true }),
      RNAnimated.timing(qtyScale, { toValue: 1, duration: 75, useNativeDriver: true }),
    ]).start();
  };

  const handleAdd = () => {
    RNAnimated.sequence([
      RNAnimated.timing(btnScale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      RNAnimated.timing(btnScale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    if (onAdd) onAdd();
  };

  const handleInc = () => {
    animateQtyChange();
    if (onIncrement) onIncrement();
  };

  const handleDec = () => {
    if (onDecrement) onDecrement();
  };

  const vegColor = isVeg ? '#2E7D32' : '#C62828';

  return (
    <View style={{
      backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, marginBottom: 12,
      shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2,
      flexDirection: 'row',
    }}>
      {/* Left side — 60% */}
      <View style={{ flex: 1, paddingRight: 12 }}>
        {/* Veg / Non-veg indicator */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <View style={{ width: 14, height: 14, borderWidth: 1.5, borderColor: vegColor, borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: vegColor }} />
          </View>
          {isBestseller && (
            <View style={{ backgroundColor: '#FFF3EE', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#E8500A' }}>Bestseller</Text>
            </View>
          )}
        </View>

        {/* Name */}
        <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E', marginBottom: 4 }}>{name}</Text>

        {/* Price */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          {discountedPrice ? (
            <>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#E8500A' }}>₹{discountedPrice}</Text>
              <Text style={{ fontSize: 13, color: '#888888', textDecorationLine: 'line-through' }}>₹{price}</Text>
            </>
          ) : (
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E' }}>₹{price}</Text>
          )}
        </View>

        {/* Description */}
        {description ? (
          <Text numberOfLines={showFullDesc ? undefined : 2} style={{ fontSize: 12, color: '#888888', lineHeight: 17 }}>
            {description}
            {!showFullDesc && description.length > 60 && (
              <Text onPress={() => setShowFullDesc(true)} style={{ color: '#E8500A', fontWeight: '600' }}> more</Text>
            )}
          </Text>
        ) : null}

        {/* Customizable indicator */}
        {isCustomizable && (
          <Text style={{ fontSize: 11, color: '#888888', marginTop: 4 }}>Customizable</Text>
        )}
      </View>

      {/* Right side — image + ADD */}
      <View style={{ width: 100, alignItems: 'center' }}>
        {/* Image */}
        <View style={{ width: 100, height: 100, borderRadius: 12, overflow: 'hidden', marginBottom: 0 }}>
          {imgError || !image ? (
            <ShimmerBox width={100} height={100} style={{ borderRadius: 12 }} />
          ) : (
            <Image
              source={typeof image === 'string' ? { uri: image } : image}
              style={{ width: 100, height: 100 }}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          )}
        </View>

        {/* ADD / Stepper button overlapping image */}
        <View style={{ marginTop: -16, alignItems: 'center', zIndex: 5 }}>
          {quantity > 0 ? (
            <View style={{
              flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
              borderRadius: 8, height: 30, width: 80,
              shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
              overflow: 'hidden',
            }}>
              <TouchableOpacity onPress={handleDec} activeOpacity={0.7}
                style={{ width: 26, height: 30, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                <Minus size={12} color="#1C1C2E" strokeWidth={2.5} />
              </TouchableOpacity>
              <RNAnimated.Text style={{ flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '700', color: '#1C1C2E', transform: [{ scale: qtyScale }] }}>
                {quantity}
              </RNAnimated.Text>
              <TouchableOpacity onPress={handleInc} activeOpacity={0.7}
                style={{ width: 26, height: 30, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={12} color="#FFFFFF" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          ) : (
            <RNAnimated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                onPress={disabled ? null : handleAdd}
                activeOpacity={0.8}
                style={{
                  width: 80, height: 30, borderRadius: 8,
                  backgroundColor: disabled ? '#F5F5F5' : '#FFFFFF',
                  borderWidth: disabled ? 0 : 1.5, borderColor: '#E8500A',
                  alignItems: 'center', justifyContent: 'center',
                  shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: disabled ? '#BBBBBB' : '#E8500A' }}>
                  {disabled ? 'Closed' : 'ADD'}
                </Text>
              </TouchableOpacity>
            </RNAnimated.View>
          )}
        </View>
      </View>
    </View>
  );
});
