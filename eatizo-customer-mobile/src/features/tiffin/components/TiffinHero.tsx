import React from 'react';
import { View, TouchableOpacity, Image, Animated, StyleSheet } from 'react-native';
import { ChevronLeft, Heart } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface TiffinHeroProps {
    provider: any;
    insets: any;
    favorite: boolean;
    onBack: () => void;
    onToggleFav: () => void;
    imageTranslateY: any;
    imageScale: any;
    heartScale: any;
    HERO_HEIGHT: number;
}

export const TiffinHero: React.FC<TiffinHeroProps> = ({
    provider,
    insets,
    favorite,
    onBack,
    onToggleFav,
    imageTranslateY,
    imageScale,
    heartScale,
    HERO_HEIGHT
}) => {
    return (
        <Animated.View style={{ height: HERO_HEIGHT, transform: [{ translateY: imageTranslateY }, { scale: imageScale }] }}>
            <Image 
                source={typeof provider.bannerImage === 'string' ? { uri: provider.bannerImage } : provider.bannerImage} 
                style={{ width: '100%', height: HERO_HEIGHT }} 
                resizeMode="cover" 
            />
            <LinearGradient colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFillObject} />

            <View style={{
                position: 'absolute', 
                top: Math.max(insets.top, 10), 
                left: 16, right: 16, zIndex: 10,
                flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44,
            }}>
                <TouchableOpacity onPress={onBack} style={styles.topBtn}>
                    <ChevronLeft color="#FFFFFF" size={20} />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity style={styles.topBtn} onPress={onToggleFav} activeOpacity={0.8}>
                        <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                            <Heart color={favorite ? '#E8500A' : '#FFFFFF'} fill={favorite ? '#E8500A' : 'transparent'} size={20} />
                        </Animated.View>
                    </TouchableOpacity>
                </View>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    topBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center',
    },
});
