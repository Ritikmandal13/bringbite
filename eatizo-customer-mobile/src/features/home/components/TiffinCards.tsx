import React, { useRef, useState } from "react";
import { View, Text, Image, TouchableOpacity, Animated as RNAnimated } from "react-native";
import { Star } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

export const TiffinProviderCard = ({ provider, onClick }) => {
  const [imgError, setImgError] = useState(!provider.logo && !provider.bannerImage);
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;

  const onPressIn = () => RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }).start();
  const onPressOut = () => RNAnimated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();

  const vegColor = provider.isPureVeg ? '#2E7D32' : '#D32F2F';

  return (
    <RNAnimated.View style={{ transform: [{ scale: scaleAnim }], marginHorizontal: 16, marginBottom: 14 }}>
      <TouchableOpacity onPress={onClick} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={1}>
        <View style={{ 
            backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14, 
            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 
        }}>
          
          {/* TOP ROW: Image + Info */}
          <View style={{ flexDirection: 'row' }}>
              {/* Left: Image 70x70 */}
              <View style={{ width: 70, height: 70, borderRadius: 14, overflow: 'hidden', backgroundColor: '#FFF3EE' }}>
                {imgError ? (
                    <LinearGradient colors={['#FFF3EE', '#FFE0D0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                       <Text style={{ fontSize: 28 }}>🍱</Text>
                    </LinearGradient>
                ) : (
                    <Image source={{ uri: provider.logo || provider.bannerImage }} style={{ width: '100%', height: '100%' }} resizeMode="cover" onError={() => setImgError(true)} />
                )}
              </View>

              {/* Right: Info */}
              <View style={{ flex: 1, marginLeft: 12 }}>
                 {/* Top Row: Name + Rating */}
                 <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', flex: 1 }} numberOfLines={1}>{provider.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginLeft: 8 }}>
                       <Star size={10} color="#E8500A" fill="#E8500A" />
                       <Text style={{ fontSize: 12, fontWeight: '700', color: '#2E7D32', marginLeft: 4 }}>{provider.rating}</Text>
                    </View>
                 </View>

                 {/* Cuisines & Tags row */}
                 <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <View style={{ width: 10, height: 10, borderWidth: 1, borderColor: vegColor, alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                       <View style={{ width: 4, height: 4, backgroundColor: vegColor, borderRadius: 2 }} />
                    </View>
                    <Text style={{ fontSize: 12, color: '#888888' }} numberOfLines={1}>{provider.cuisines.join(' • ')}</Text>
                 </View>

              </View>
          </View>

          {/* MIDDLE ROW: Stats Strip */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8F8F8', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12, marginTop: 10 }}>
              <View style={{ alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 10, color: '#888888' }}>🕐 Lunch</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#1C1C2E' }}>by 1 PM</Text>
              </View>
              <View style={{ width: 1, height: 14, backgroundColor: '#E0E0E0' }} />
              <View style={{ alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 10, color: '#888888' }}>🕐 Dinner</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#1C1C2E' }}>by 8 PM</Text>
              </View>
              <View style={{ width: 1, height: 14, backgroundColor: '#E0E0E0' }} />
              <View style={{ alignItems: 'center', flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 10, color: '#888888' }}>📦 Min</Text>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#1C1C2E' }}>5 days</Text>
              </View>
          </View>

          {/* BOTTOM ROW: Starting From + Button */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22 }}>
             <View>
                 <Text style={{ fontSize: 10, fontWeight: '600', color: '#888888', textTransform: 'uppercase', letterSpacing: 0.5 }}>Starting From</Text>
                 <Text style={{ fontSize: 18, fontWeight: '900', color: '#1C1C2E', marginTop: 1 }}>₹{provider.pricePerMeal}<Text style={{ fontSize: 12, color: '#888888', fontWeight: '500' }}>/meal</Text></Text>
             </View>
             <View style={{ backgroundColor: '#E8500A', height: 38, paddingHorizontal: 20, borderRadius: 100, justifyContent: 'center', alignItems: 'center' }}>
                 <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>View Plans →</Text>
             </View>
          </View>

        </View>
      </TouchableOpacity>
    </RNAnimated.View>
  );
};
