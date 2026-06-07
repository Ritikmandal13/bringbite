import React, { useRef, useState } from "react";
import { View, Text, TouchableOpacity, Image, Animated as RNAnimated } from "react-native";
import { RefreshCw, Check } from "lucide-react-native";
import { SkeletonBox } from "~/src/components/common/SkeletonLoader";

interface OrderAgainCardProps {
  item: any;
  onReorder: (item: any) => void;
}

const ShimmerPlaceholder = ({ width, height, borderRadius = 0, style }: any) => {
  return <SkeletonBox width={width} height={height} borderRadius={borderRadius} style={style} />;
};

export const OrderAgainCard: React.FC<OrderAgainCardProps> = ({ item, onReorder }) => {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;
  const [reordered, setReordered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const onPressIn = () => RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 150, useNativeDriver: true }).start();
  const onPressOut = () => RNAnimated.timing(scaleAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();

  const handleReorder = () => {
    setReordered(true);
    if (onReorder) onReorder(item);
    setTimeout(() => setReordered(false), 1500);
  };

  return (
    <RNAnimated.View style={{ width: 150, marginRight: 12, transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity activeOpacity={1} onPressIn={onPressIn} onPressOut={onPressOut}>
        <View style={{
          borderRadius: 16, backgroundColor: '#FFF', overflow: 'hidden',
          shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3,
        }}>
          {/* Image */}
          {imgError ? (
            <ShimmerPlaceholder width={150} height={100} borderRadius={0} style={{}} />
          ) : (
            <Image
              source={typeof item.image === 'string' ? { uri: item.image } : item.image}
              style={{ width: 150, height: 100 }}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          )}
          {/* Body */}
          <View style={{ padding: 10 }}>
            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '700', color: '#1C1C2E' }}>{item.itemName}</Text>
            <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '500', color: '#888888', marginTop: 2 }}>{item.restaurantName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: '#1C1C2E' }}>₹{item.price}</Text>
              <TouchableOpacity
                onPress={handleReorder}
                activeOpacity={0.8}
                style={{
                  width: 28, height: 28, borderRadius: 100,
                  backgroundColor: reordered ? '#16A34A' : '#E8500A',
                  alignItems: 'center', justifyContent: 'center',
                }}
              >
                {reordered ? <Check size={14} color="#FFF" strokeWidth={3} /> : <RefreshCw size={14} color="#FFF" strokeWidth={2.5} />}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </RNAnimated.View>
  );
};
