import React from 'react';
import { View, TouchableOpacity, Image, Animated, ViewStyle } from 'react-native';
import { ChevronLeft, Share2, Heart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface RestaurantHeroProps {
    restaurant: any;
    insets: any;
    isFavorite: boolean;
    onBack: () => void;
    onShare: () => void;
    onToggleFavorite: () => void;
    imageTranslateY: any;
    imageScale: any;
    HERO_HEIGHT: number;
}

export const RestaurantHero: React.FC<RestaurantHeroProps> = ({
    restaurant,
    insets,
    isFavorite,
    onBack,
    onShare,
    onToggleFavorite,
    imageTranslateY,
    imageScale,
    HERO_HEIGHT
}) => {
    return (
        <View style={{ 
            height: HERO_HEIGHT, 
            backgroundColor: restaurant.bgColor || '#000000', 
            overflow: 'hidden'
        }}>
            <Animated.Image 
                source={typeof restaurant.bannerImage === 'string' ? { uri: restaurant.bannerImage } : restaurant.bannerImage} 
                style={{ 
                    width: '100%', 
                    height: '125%', // Increased height to cover parallax gaps
                    position: 'absolute',
                    top: '-12.5%', // Center the oversized image
                    transform: [{ translateY: imageTranslateY }, { scale: imageScale }],
                }} 
                resizeMode="cover" 
            />
            <Animated.View style={{ 
                position: 'absolute', top: 0, left: 0, right: 0, height: 80,
                transform: [{ translateY: imageTranslateY }]
            }}>
                <LinearGradient 
                    colors={['rgba(0,0,0,0.5)', 'transparent']} 
                    style={{ flex: 1 }} 
                />
            </Animated.View>

            <View style={{
                position: 'absolute', 
                top: Math.max(insets.top, 10), 
                left: 16, right: 16, zIndex: 10,
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44,
            }}>
                <TouchableOpacity onPress={onBack} style={styles.topBtn as any}>
                    <ChevronLeft color="#FFFFFF" size={20} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity style={styles.topBtn as any} onPress={onShare}>
                        <Share2 color="#FFFFFF" size={18} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.topBtn as any} onPress={onToggleFavorite}>
                        <Heart color={isFavorite ? '#E8500A' : '#FFFFFF'} fill={isFavorite ? '#E8500A' : 'transparent'} size={18} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = {
    topBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    } satisfies ViewStyle,
};
