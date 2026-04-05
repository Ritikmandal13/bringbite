import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated as RNAnimated, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import triggerHaptic from "~/src/utils/haptics";

// === Steam Wisp Component ===
const SteamWisp = ({ delay = 0, rotate = '0deg', style }: any) => {
  const steamAnim = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    const animation = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(steamAnim, { toValue: -4, duration: 750, useNativeDriver: true }),
        RNAnimated.timing(steamAnim, { toValue: 0, duration: 750, useNativeDriver: true }),
      ])
    );
    const timeout = setTimeout(() => animation.start(), delay);
    return () => { clearTimeout(timeout); animation.stop(); };
  }, [delay, steamAnim]);

  return (
    <RNAnimated.View style={[{
      width: 2, height: 10, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.5)',
      transform: [{ translateY: steamAnim }, { rotate }],
    }, style]} />
  );
};

// === Redesigned Tiffin Illustration ===
const TiffinIllustration = () => (
  <View style={{ 
    width: 90, height: 120, alignItems: 'center', justifyContent: 'center', 
    transform: [{ rotate: '-5deg' }], overflow: 'visible' 
  }}>
    {/* Steam wisps using animated components */}
    <View style={{ flexDirection: 'row', gap: 6, position: 'absolute', top: 5, zIndex: 2 }}>
      <SteamWisp delay={0} rotate="-10deg" style={{}} />
      <SteamWisp delay={300} rotate="0deg" style={{}} />
      <SteamWisp delay={600} rotate="10deg" style={{}} />
    </View>

    {/* Stack of Containers */}
    <View style={{ alignItems: 'center', position: 'relative', marginTop: 25 }}>
      {/* Lid Nub on top */}
      <View style={{ width: 20, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -2, zIndex: 6 }} />
      {/* Lid */}
      <View style={{ width: 72, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -1, zIndex: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 }} />

      {/* Top container */}
      <View style={{ width: 68, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.90)', marginBottom: -3, zIndex: 4, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>

      {/* Middle container */}
      <View style={{ width: 74, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.75)', marginBottom: -3, zIndex: 3, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>

      {/* Bottom container */}
      <View style={{ 
        width: 80, height: 22, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.85)', zIndex: 2, justifyContent: 'center', alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 3,
      }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>
    </View>
  </View>
);

interface TiffinPlansBannerProps {
  onPress: () => void;
}

export const TiffinPlansBanner: React.FC<TiffinPlansBannerProps> = ({ onPress }) => {
  const scaleAnim = useRef(new RNAnimated.Value(1)).current;
  const onPressIn = () => {
    RNAnimated.timing(scaleAnim, { toValue: 0.97, duration: 180, useNativeDriver: true }).start();
  };
  const onPressOut = () => RNAnimated.timing(scaleAnim, { toValue: 1, duration: 180, useNativeDriver: true }).start();

  return (
    <RNAnimated.View style={{ marginHorizontal: 16, marginTop: 4, marginBottom: 24, transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity 
        activeOpacity={1} 
        onPress={() => {
          triggerHaptic('light');
          onPress?.();
        }} 
        onPressIn={onPressIn} 
        onPressOut={onPressOut} 
        style={{ shadowColor: '#E8500A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 24, elevation: 8 }}
      >
        <LinearGradient
          colors={['#E8500A', '#C94200', '#FF6D3A']}
          locations={[0, 0.4, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, height: 220, overflow: 'hidden', flexDirection: 'row', position: 'relative' }}
        >
          <LinearGradient colors={['rgba(201, 66, 0, 0.4)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />

          {/* Decorative Circles Backdrops */}
          <View style={{ position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)' }} />
          <View style={{ position: 'absolute', bottom: -50, left: -40, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.06)' }} />
          <View style={{ position: 'absolute', top: 70, right: 140, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.09)' }} />

          {/* Left Content */}
          <View style={{ flex: 1, paddingLeft: 20, justifyContent: 'center' }}>
            {/* Top Pill badge */}
            <View style={{
              backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 100,
              paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start',
              flexDirection: 'row', alignItems: 'center', gap: 4
            }}>
              <Text style={{ fontSize: 10 }}>🍱</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>SUBSCRIPTION PLANS</Text>
            </View>

            {/* Headlines */}
            <View style={{ marginTop: 12 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900', lineHeight: 28, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>Daily Tiffin,</Text>
              <Text style={{ color: '#FFFFFF', fontSize: 26, fontWeight: '900', lineHeight: 28, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>Delivered Fresh</Text>
            </View>

            {/* Subtext */}
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '600', marginTop: 10 }}>
              Starting ₹49/meal  •  Cancel anytime
            </Text>

            {/* CTA */}
            <View style={{
              backgroundColor: '#FFFFFF', borderRadius: 100, height: 40,
              paddingHorizontal: 20, alignSelf: 'flex-start', marginTop: 16,
              justifyContent: 'center', alignItems: 'center',
              shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 2
            }}>
              <Text style={{ color: '#E8500A', fontSize: 14, fontWeight: '900' }}>Explore Plans →</Text>
            </View>
          </View>

          {/* Right Illustration */}
          <View style={{ position: 'absolute', right: 16, top: 0, bottom: 0, justifyContent: 'center', transform: [{ scale: 1.15 }] }}>
            <View style={{ marginBottom: 0 }}>
              <TiffinIllustration />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </RNAnimated.View>
  );
};
