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
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;
  const [imgError, setImgError] = useState(false);

  // Compact Grid Card
  if (compact && cardWidth) {

    const onPressIn = () => {
      RNAnimated.timing(scaleAnim, { toValue: 0.96, duration: 60, useNativeDriver: true }).start();
    };
    const onPressOut = () => {
      RNAnimated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }).start();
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
      style={{ width: '100%', marginBottom: 32 }}
    >
      <View style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F3F4F6' }}>
        {/* Banner with Gradient & Overlay Content */}
        <ImageBackground
          source={typeof (bannerImage || logo) === 'string' ? { uri: bannerImage || logo } : (bannerImage || logo)}
          style={{ width: '100%', height: 192, justifyContent: 'space-between' }}
          resizeMode="cover"
        >
          {/* Top Row: Liked & More actions */}
          <LinearGradient
            colors={['rgba(0,0,0,0.5)', 'transparent']}
            style={{ width: '100%', paddingTop: 16, paddingBottom: 32, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}
          >
            <View style={{ backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}>
              <ShieldCheck size={14} color="#059669" />
              <Text style={{ color: '#059669', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginLeft: 4, textTransform: 'uppercase' }}>Promoted</Text>
            </View>
            <TouchableOpacity style={{ backgroundColor: 'rgba(255,255,255,0.95)', padding: 8, borderRadius: 9999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }}>
              <Heart size={16} color="#FF3E3E" />
            </TouchableOpacity>
          </LinearGradient>

          {/* Bottom Row: Offer Gradient */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.9)']}
            style={{ width: '100%', paddingTop: 40, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
          >
            <View>
              <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 24, letterSpacing: -0.5, lineHeight: 28 }}>60% OFF</Text>
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 'bold', fontSize: 13, marginTop: 2, letterSpacing: -0.5 }}>UPTO ₹120</Text>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}>
              <Clock size={12} color="#FFF" />
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 11, marginLeft: 6 }}>{deliveryTime} MINS</Text>
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* Content Footer */}
        <View style={{ padding: 16, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={{ fontSize: 20, fontWeight: '900', color: '#03081F', letterSpacing: -0.5, marginBottom: 2 }}>{name}</Text>
            <Text style={{ fontSize: 13, fontWeight: '500', color: '#6B7280', marginBottom: 8 }} numberOfLines={1}>
              {cuisines.join(' • ')}
            </Text>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#25973A', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 12 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12, marginRight: 4 }}>{rating}</Text>
                <Star size={10} color="#FFF" fill="#FFF" />
              </View>
              <Text style={{ color: '#6B7280', fontWeight: 'bold', fontSize: 12 }}>{price}</Text>
            </View>
          </View>
          
          <View style={{ width: 50, height: 50, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', padding: 4, elevation: 2 }}>
            <Image source={typeof logo === 'string' ? { uri: logo } : logo} style={{ width: '100%', height: '100%', borderRadius: 12, backgroundColor: '#FFFFFF' }} resizeMode="contain" />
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
      style={{ marginRight: 4, alignItems: 'center', width: 85 }}
    >
      <View 
        style={{ width: 75, height: 75, borderRadius: 37.5, overflow: 'hidden', borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: bgColor, elevation: 2, marginBottom: 8 }} 
      >
        <Image
          source={typeof image === 'string' ? { uri: image } : image}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
      </View>
      <Text style={{ color: '#03081F', fontWeight: '800', fontSize: 12, textAlign: 'center' }} numberOfLines={1}>{name}</Text>
      <Text style={{ color: '#6B7280', fontWeight: 'bold', fontSize: 10, marginTop: 2 }}>{count} places</Text>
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
      RNAnimated.timing(btnScale, { toValue: 0.94, duration: 45, useNativeDriver: true }),
      RNAnimated.timing(btnScale, { toValue: 1, duration: 45, useNativeDriver: true }),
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
        <View style={{ marginTop: -18, alignItems: 'center', zIndex: 10 }}>
          {quantity > 0 ? (
            <View style={{
              flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
              borderRadius: 10, height: 34, width: 88,
              borderWidth: 1, borderColor: '#FF762220',
              shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 6,
              overflow: 'hidden',
            }}>
              <TouchableOpacity onPress={handleDec} activeOpacity={0.7}
                style={{ width: 30, height: 34, backgroundColor: '#FFF5F0', alignItems: 'center', justifyContent: 'center' }}>
                <Minus size={14} color="#E8500A" strokeWidth={3} />
              </TouchableOpacity>
              <RNAnimated.Text style={{ flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '800', color: '#1C1C2E', transform: [{ scale: qtyScale }] }}>
                {quantity}
              </RNAnimated.Text>
              <TouchableOpacity onPress={handleInc} activeOpacity={0.7}
                style={{ width: 30, height: 34, backgroundColor: '#FFF5F0', alignItems: 'center', justifyContent: 'center' }}>
                <Plus size={14} color="#E8500A" strokeWidth={3} />
              </TouchableOpacity>
            </View>
          ) : (
            <RNAnimated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                onPress={disabled ? null : handleAdd}
                activeOpacity={0.8}
                style={{
                  width: 88, height: 34, borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1, borderColor: '#E8500A',
                  flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                  paddingHorizontal: 12,
                  shadowColor: '#E8500A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#E8500A', letterSpacing: 0.5 }}>ADD</Text>
                <Plus size={14} color="#E8500A" strokeWidth={3} />
              </TouchableOpacity>
            </RNAnimated.View>
          )}
        </View>
      </View>
    </View>
  );
});
