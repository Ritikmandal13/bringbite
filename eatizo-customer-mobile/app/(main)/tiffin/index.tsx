import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Animated as RNAnimated, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { tiffinProviders } from '~/src/data/mockData';
import { TiffinProviderCard } from '~/src/features/home/components/TiffinCards';
import triggerHaptic from '~/src/utils/haptics';
import { SkeletonBox, SkeletonText } from '~/src/components/common/SkeletonLoader';

// We need the steam wisps and illustration from home screen for the hero banner!
const SteamWisp = ({ delay = 0, rotate = '0deg', style = {} }) => {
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
  }, []);

  return (
    <RNAnimated.View style={[{
      width: 2, height: 10, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.5)',
      transform: [{ translateY: steamAnim }, { rotate }],
    }, style]} />
  );
};

const TiffinIllustration = () => (
  <View style={{ 
    width: 70, height: 80, alignItems: 'center', justifyContent: 'center', 
    transform: [{ rotate: '-5deg' }, { scale: 1.25 }, { translateY: 4 }], overflow: 'visible' 
  }}>
    <View style={{ flexDirection: 'row', gap: 4, position: 'absolute', top: -5, zIndex: 2 }}>
      <SteamWisp delay={0} rotate="-10deg" />
      <SteamWisp delay={300} rotate="0deg" />
      <SteamWisp delay={600} rotate="10deg" />
    </View>
    <View style={{ alignItems: 'center', position: 'relative', marginTop: 15 }}>
      <View style={{ width: 14, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -1, zIndex: 6 }} />
      <View style={{ width: 48, height: 6, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.95)', marginBottom: -1, zIndex: 5 }} />
      <View style={{ width: 44, height: 14, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.90)', marginBottom: -2, zIndex: 4, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>
      <View style={{ width: 48, height: 14, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.75)', marginBottom: -2, zIndex: 3, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>
      <View style={{ width: 52, height: 14, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.85)', zIndex: 2, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '80%', height: 1, backgroundColor: 'rgba(200,200,200,0.4)' }} />
      </View>
    </View>
  </View>
);

export default function TiffinLanding() {
  const router = useRouter();
  const [filter, setFilter] = useState('All');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 30); // Instant reveal
    return () => clearTimeout(timer);
  }, []);
  
  const filters = ['All', 'Pure Veg', 'Non-Veg', 'Lunch', 'Dinner', 'Both Meals'];

  const filteredProviders = tiffinProviders.filter(p => {
      if (filter === 'All') return true;
      if (filter === 'Pure Veg') return p.isPureVeg;
      if (filter === 'Non-Veg') return !p.isPureVeg;
      return true; // For lunch/dinner let's just show all since dummy data handles both mostly
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF9F7' }}>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        {/* HEADER */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center' }}>
            <ArrowLeft size={24} color="#1C1C2E" />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center', marginRight: 40 }}>
             <Text style={{ fontSize: 18, fontWeight: '800', color: '#1C1C2E' }}>Tiffin Plans</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
            {!isReady ? (
                <View style={{ marginHorizontal: 16, marginTop: 4 }}>
                    <SkeletonBox width="100%" height={130} borderRadius={20} />
                    <View style={{ marginTop: 16, flexDirection: 'row' }}>
                         <SkeletonBox width={80} height={34} borderRadius={100} style={{ marginRight: 8 }} />
                         <SkeletonBox width={80} height={34} borderRadius={100} style={{ marginRight: 8 }} />
                         <SkeletonBox width={80} height={34} borderRadius={100} />
                    </View>
                    {[1, 2].map(i => (
                    <View key={i} style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: {width: 0, height: 2}, elevation: 2 }}>
                         <SkeletonBox width={80} height={80} borderRadius={12} />
                         <View style={{ flex: 1, marginLeft: 16 }}>
                             <SkeletonText width="80%" height={16} style={{ marginBottom: 8 }} />
                             <SkeletonText width="60%" height={14} style={{ marginBottom: 12 }} />
                             <SkeletonText width="100%" height={12} />
                         </View>
                    </View>
                    ))}
                </View>
            ) : (
                <>
            {/* HERO BANNER */}
            <View style={{ marginHorizontal: 16, marginTop: 4, shadowColor: '#E8500A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 8 }}>
              <View style={{ borderRadius: 20, height: 130, position: 'relative', overflow: 'visible' }}>
                 <LinearGradient
                   colors={['#E8500A', '#C94200']}
                   start={{ x: 0, y: 0 }}
                   end={{ x: 1, y: 1 }}
                   style={{ borderRadius: 20, ...StyleSheet.absoluteFillObject, overflow: 'hidden' }}
                 >
                    {/* Decorative Circles */}
                    <View style={{ position: 'absolute', top: -30, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.08)' }} />
                    <View style={{ position: 'absolute', bottom: -40, left: 30, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.06)' }} />
                 </LinearGradient>

                 <View style={{ flex: 1, paddingLeft: 20, flexDirection: 'row', alignItems: 'center' }}>
                    {/* Left Content */}
                    <View style={{ flex: 1, zIndex: 10 }}>
                        <View style={{ backgroundColor: 'rgba(255,255,255,1)', borderRadius: 100, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' }}>
                            <Text style={{ fontSize: 10, fontWeight: '700', color: '#E8500A' }}>🍱 DAILY SUBSCRIPTIONS</Text>
                        </View>
                        <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginTop: 6, lineHeight: 22 }}>
                            Fresh home meals{'\n'}delivered daily
                        </Text>
                        <Text style={{ color: 'rgba(255,255,255,0.80)', fontSize: 12, marginTop: 4, fontWeight: '500' }}>
                            Starting ₹80/meal • Cancel anytime
                        </Text>
                    </View>

                    {/* Right Content */}
                    <View style={{ width: 100, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: 10 }] }}>
                        <TiffinIllustration />
                    </View>
                 </View>
              </View>
            </View>

            {/* FILTER ROW */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }} style={{ marginTop: 16, flexGrow: 0 }}>
               {filters.map(f => {
                   const isSelected = filter === f;
                   return (
                       <TouchableOpacity
                          key={f}
                          onPress={() => { triggerHaptic('selection'); setFilter(f); }}
                          style={{
                              height: 34,
                              borderRadius: 100,
                              paddingHorizontal: 16,
                              backgroundColor: isSelected ? '#1C1C2E' : '#F5F5F5',
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginRight: 8
                          }}
                       >
                           <Text style={{ fontSize: 13, fontWeight: '700', color: isSelected ? '#FFFFFF' : '#555555' }}>{f}</Text>
                       </TouchableOpacity>
                   );
               })}
            </ScrollView>

            <View style={{ marginTop: 20, marginBottom: 12, paddingHorizontal: 16 }}>
               <Text style={{ fontSize: 11, fontWeight: '700', color: '#888888', letterSpacing: 0.8 }}>
                  AVAILABLE KITCHENS ({filteredProviders.length})
               </Text>
            </View>

            {/* List */}
            {filteredProviders.length > 0 ? (
                filteredProviders.map(provider => (
                   <TiffinProviderCard 
                     key={provider.id} 
                     provider={provider} 
                     onClick={() => { triggerHaptic('light'); router.push(`/tiffin/${provider.id}`); }} 
                   />
                ))
            ) : (
                <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 }}>
                    <Text style={{ fontSize: 48, marginBottom: 16 }}>🍱</Text>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: '#1C1C2E', textAlign: 'center' }}>No tiffin providers near you yet</Text>
                    <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', marginTop: 8, lineHeight: 20 }}>We're expanding soon! Notify me when available</Text>
                    <TouchableOpacity onPress={() => triggerHaptic('medium')} style={{ marginTop: 24, borderWidth: 1.5, borderColor: '#E8500A', borderRadius: 100, paddingHorizontal: 24, paddingVertical: 12 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: '#E8500A' }}>Notify Me</Text>
                    </TouchableOpacity>
                </View>
            )}

            <View style={{ height: 40 }} />
                </>
            )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
