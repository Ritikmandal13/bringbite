import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  interpolateColor,
} from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 32 - CARD_GAP) / 2;
const FULL_CARD_WIDTH = SCREEN_WIDTH - 32;

// Global start logic removed from module level as it violates Rules of Hooks (useSharedValue is a hook)

interface SkeletonBoxProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: any;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({ width, height, borderRadius = 4, style }) => {
  const shimmerValue = useSharedValue(0);

  useEffect(() => {
    shimmerValue.value = withRepeat(
        withSequence(
            withTiming(1, { duration: 800 }),
            withTiming(0, { duration: 800 })
        ),
        -1, // infinite
        true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      shimmerValue.value,
      [0, 1],
      ['#F0F0F0', '#E5E5E5'] // Slightly darker for better visibility
    );
    return { backgroundColor };
  });

  return (
    <Animated.View style={[{ width, height, borderRadius, overflow: 'hidden' }, animatedStyle, style]} />
  );
};

export const SkeletonText = ({ width = '100%', height = 14, style }: { width?: number | string, height?: number, style?: any }) => (
    <SkeletonBox width={width} height={height} borderRadius={height / 2} style={style} />
);

export const SkeletonCircle = ({ size = 40, style }: { size?: number, style?: any }) => (
    <SkeletonBox width={size} height={size} borderRadius={size / 2} style={style} />
);

// Specific Screen Skeletons

export const RestaurantCardSkeleton = ({ compact = true }) => {
    const w = compact ? CARD_WIDTH : FULL_CARD_WIDTH;
    const imgH = compact ? 120 : 160;
    
    return (
        <View style={{ width: w, marginBottom: 16 }}>
            <SkeletonBox width="100%" height={imgH} borderRadius={16} style={{ marginBottom: 10 }} />
            <SkeletonText width="80%" height={16} style={{ marginBottom: 6 }} />
            <SkeletonText width="50%" height={12} style={{ marginBottom: 8 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <SkeletonText width="30%" height={12} />
                <SkeletonText width="20%" height={12} />
            </View>
        </View>
    );
};

export const MenuProductCardSkeleton = () => (
    <View style={{ flexDirection: 'row', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
            <SkeletonBox width={14} height={14} borderRadius={4} style={{ marginBottom: 6 }} />
            <SkeletonText width="70%" height={16} style={{ marginBottom: 8 }} />
            <SkeletonText width="30%" height={14} style={{ marginBottom: 12 }} />
            <SkeletonText width="100%" height={12} style={{ marginBottom: 4 }} />
            <SkeletonText width="80%" height={12} />
        </View>
        <SkeletonBox width={110} height={110} borderRadius={16} />
    </View>
);

export const RestaurantDetailSkeleton = () => (
    <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        {/* Hero */}
        <SkeletonBox width="100%" height={260} borderRadius={0} />
        
        {/* Info Card */}
        <View style={{ backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, marginTop: -20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                    <SkeletonText width="80%" height={24} style={{ marginBottom: 8 }} />
                    <SkeletonText width="60%" height={14} />
                </View>
                <SkeletonBox width={50} height={50} borderRadius={12} />
            </View>
            <SkeletonBox width="100%" height={60} borderRadius={14} style={{ marginBottom: 20 }} />
        </View>

        {/* Categories */}
        <View style={{ padding: 16, flexDirection: 'row' }}>
            <SkeletonBox width={80} height={32} borderRadius={16} style={{ marginRight: 10 }} />
            <SkeletonBox width={100} height={32} borderRadius={16} style={{ marginRight: 10 }} />
            <SkeletonBox width={70} height={32} borderRadius={16} />
        </View>

        {/* Menu Items */}
        <View style={{ paddingHorizontal: 16 }}>
            <MenuProductCardSkeleton />
            <MenuProductCardSkeleton />
            <MenuProductCardSkeleton />
            <MenuProductCardSkeleton />
        </View>
    </View>
);

export const CartSkeleton = () => (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
        <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', backgroundColor: '#FFF' }}>
             <SkeletonText width={120} height={20} style={{ marginHorizontal: 'auto', marginTop: 10 }} />
        </View>
        
        <View style={{ margin: 16, padding: 16, backgroundColor: '#FFF', borderRadius: 14 }}>
             <SkeletonText width="40%" height={12} style={{ marginBottom: 6 }} />
             <SkeletonText width="80%" height={16} />
        </View>

        <View style={{ marginHorizontal: 16 }}>
            <SkeletonText width="50%" height={12} style={{ marginBottom: 12 }} />
            {[1, 2].map(i => (
                <View key={i} style={{ flexDirection: 'row', padding: 14, backgroundColor: '#FFF', borderRadius: 14, marginBottom: 10 }}>
                     <SkeletonBox width={70} height={70} borderRadius={10} />
                     <View style={{ flex: 1, marginLeft: 12, justifyContent: 'center' }}>
                         <SkeletonText width="70%" height={16} style={{ marginBottom: 8 }} />
                         <SkeletonText width="30%" height={16} />
                     </View>
                </View>
            ))}
        </View>
        
        <View style={{ margin: 16, padding: 16, backgroundColor: '#FFF', borderRadius: 16 }}>
             <SkeletonText width="60%" height={14} style={{ marginBottom: 16 }} />
             <SkeletonText width="100%" height={14} style={{ marginBottom: 12 }} />
             <SkeletonText width="100%" height={14} style={{ marginBottom: 12 }} />
             <SkeletonText width="100%" height={14} />
        </View>

    </View>
);

export const SearchSkeleton = () => (
    <View style={{ flex: 1, backgroundColor: '#FFF' }}>
        <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F2F2F2' }}>
             <SkeletonBox width="100%" height={46} borderRadius={16} />
        </View>

        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <SkeletonText width="40%" height={18} style={{ marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 30 }}>
                {[1, 2, 3, 4, 5].map(i => <SkeletonBox key={i} width={100} height={36} borderRadius={100} />)}
            </View>

            <SkeletonText width="50%" height={18} style={{ marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {[1, 2, 3, 4].map(i => (
                    <View key={i} style={{ width: (SCREEN_WIDTH - 32 - 12) / 2, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', borderRadius: 20, padding: 16 }}>
                        <SkeletonBox width={44} height={44} borderRadius={12} style={{ marginRight: 12 }} />
                        <View style={{ flex: 1 }}>
                            <SkeletonText width="100%" height={14} style={{ marginBottom: 6 }} />
                            <SkeletonText width="60%" height={10} />
                        </View>
                    </View>
                ))}
            </View>
        </ScrollView>
    </View>
);

export const HomeScreenSkeleton = ({ topInset = 0 }: { topInset?: number }) => (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
        {/* Hero Gradient Header */}
        <View style={{ backgroundColor: '#E8500A', paddingTop: topInset + 12, paddingHorizontal: 16, paddingBottom: 20, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
            {/* Location Row */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <SkeletonBox width={32} height={32} borderRadius={16} style={{ marginRight: 10, backgroundColor: 'rgba(255,255,255,0.15)' }} />
                    <View>
                        <SkeletonBox width={80} height={14} borderRadius={7} style={{ marginBottom: 4, backgroundColor: 'rgba(255,255,255,0.2)' }} />
                        <SkeletonBox width={180} height={10} borderRadius={5} style={{ backgroundColor: 'rgba(255,255,255,0.12)' }} />
                    </View>
                </View>
                <SkeletonBox width={36} height={36} borderRadius={18} style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} />
            </View>
            {/* Search Bar */}
            <SkeletonBox width="100%" height={48} borderRadius={14} style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} />
        </View>

        {/* Banners placeholder */}
        <View style={{ padding: 16 }}>
            <SkeletonBox width="100%" height={160} borderRadius={20} style={{ marginBottom: 16 }} />
        </View>

        {/* Category Pills */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {[1, 2, 3, 4, 5].map(i => (
                    <View key={i} style={{ alignItems: 'center' }}>
                        <SkeletonBox width={64} height={64} borderRadius={20} style={{ marginBottom: 8 }} />
                        <SkeletonBox width={52} height={10} borderRadius={5} />
                    </View>
                ))}
            </ScrollView>
        </View>

        {/* Popular Restaurants Section */}
        <View style={{ paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                <SkeletonBox width={3} height={14} borderRadius={2} style={{ marginRight: 8 }} />
                <View>
                    <SkeletonBox width={70} height={10} borderRadius={5} style={{ marginBottom: 4 }} />
                    <SkeletonBox width={160} height={18} borderRadius={9} />
                </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                <RestaurantCardSkeleton compact={true} />
                <RestaurantCardSkeleton compact={true} />
                <RestaurantCardSkeleton compact={true} />
                <RestaurantCardSkeleton compact={true} />
            </View>
        </View>
    </View>
);
