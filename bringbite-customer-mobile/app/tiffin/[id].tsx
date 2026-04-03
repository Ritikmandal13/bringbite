import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Animated, Dimensions, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../src/store/store';
import { ChevronLeft, Share2, Heart, Star, CalendarDays, CheckCircle2, Info, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { tiffinProviders, tiffinPlans } from '../../src/data/mockData';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HERO_HEIGHT = 260;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function TiffinDetail() {
  const { id: rawId } = useLocalSearchParams();
  const id = rawId as string;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const cartItems = useSelector((state: RootState) => state.cart.cart);
  
  const provider = tiffinProviders.find(p => p.id === parseInt(id));
  const planData = tiffinPlans[id];
  
  const [favorite, setFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('Plans'); // 'Plans' or 'Menu'
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [selectedPlan, setSelectedPlan] = useState(() => {
    if (!planData?.plans) return null;
    const popular = planData.plans.find(p => p.popular);
    return popular ? popular.id : (planData.plans[0]?.id || null);
  });

  const scrollY = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const buttonColor = useRef(new Animated.Value(selectedPlan ? 1 : 0)).current;

  const toggleFav = () => {
    import('expo-haptics').then(Haptics => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
    setFavorite(!favorite);
    Animated.sequence([
      Animated.timing(heartScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, friction: 3, useNativeDriver: true })
    ]).start();
  };

  useEffect(() => {
     Animated.timing(buttonColor, {
        toValue: selectedPlan ? 1 : 0,
        duration: 200,
        useNativeDriver: false
     }).start();
  }, [selectedPlan]);

  const bgInterpolate = buttonColor.interpolate({ inputRange: [0, 1], outputRange: ['#DDDDDD', '#E8500A'] });
  const textInterpolate = buttonColor.interpolate({ inputRange: [0, 1], outputRange: ['#AAAAAA', '#FFFFFF'] });

  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  const isScrolledPastHeroRef = useRef(false);

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      const past = value > 15;
      if (past !== isScrolledPastHeroRef.current) {
        isScrolledPastHeroRef.current = past;
        setIsScrolledPastHero(past);
      }
    });
    return () => scrollY.removeListener(listenerId);
  }, []);

  if (!provider) return <View><Text>Not Found</Text></View>;

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT],
    outputRange: [0, -HERO_HEIGHT * 0.4],
    extrapolate: 'clamp',
  });
  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.2, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        {isFocused && (
          <StatusBar 
            style={isScrolledPastHero ? "dark" : "light"} 
            backgroundColor="transparent" 
            translucent={true} 
          />
        )}
        
        {isFocused && (
           <View style={{ 
               position: 'absolute', top: 0, left: 0, right: 0, 
               height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
               opacity: isScrolledPastHero ? 1 : 0
           }} />
        )}

      {isFocused && (
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[2]} // The Tabs Row
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        {/* Parallax Hero */}
        <Animated.View style={{ height: HERO_HEIGHT, transform: [{ translateY: imageTranslateY }, { scale: imageScale }] }}>
          <Image source={typeof provider.bannerImage === 'string' ? { uri: provider.bannerImage } : provider.bannerImage} style={{ width: '100%', height: HERO_HEIGHT }} resizeMode="cover" />
          <LinearGradient colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFillObject} />

          {/* Top Header */}
          <View style={{
            position: 'absolute', 
            top: Math.max(insets.top, 10), 
            left: 16, right: 16, zIndex: 10,
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44,
          }}>
            <TouchableOpacity onPress={() => router.back()} style={styles.topBtn}>
              <ChevronLeft color="#FFFFFF" size={20} />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={styles.topBtn} onPress={toggleFav} activeOpacity={0.8}>
                <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                  <Heart color={favorite ? '#E8500A' : '#FFFFFF'} fill={favorite ? '#E8500A' : 'transparent'} size={20} />
                </Animated.View>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* Info Card */}
        <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 16, marginTop: -20, zIndex: 2 }}>
          <View style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontSize: 24, fontWeight: '800', color: '#1C1C2E' }}>{provider.name}</Text>
                </View>
                <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>{provider.cuisines.join(' • ')}</Text>
              </View>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Star size={16} color="#E8500A" fill="#E8500A" />
                  <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{provider.rating}</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>{provider.reviews} ratings</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.statItem}>
                 <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                   <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: '#E8500A', fontSize: 10, fontWeight: '900' }}>₹</Text>
                   </View>
                   <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{provider.pricePerMeal}</Text>
                 </View>
                 <Text style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>Per Meal</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 20, zIndex: 5, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
            <View style={{ flexDirection: 'row', gap: 16 }}>
                <TouchableOpacity onPress={() => setActiveTab('Plans')} style={{ paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: activeTab === 'Plans' ? '#E8500A' : 'transparent' }}>
                    <Text style={{ fontSize: 16, fontWeight: activeTab === 'Plans' ? '800' : '600', color: activeTab === 'Plans' ? '#E8500A' : '#888888' }}>Plans & Pricing</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setActiveTab('Menu')} style={{ paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: activeTab === 'Menu' ? '#E8500A' : 'transparent' }}>
                    <Text style={{ fontSize: 16, fontWeight: activeTab === 'Menu' ? '800' : '600', color: activeTab === 'Menu' ? '#E8500A' : '#888888' }}>7-Day Menu</Text>
                </TouchableOpacity>
            </View>
        </View>

        {/* Tab Content */}
        <View style={{ backgroundColor: '#FAF9F7', minHeight: 400, padding: 16 }}>
           {activeTab === 'Plans' ? (
              <View>
                 {planData.plans.map(plan => (
                    <TouchableOpacity 
                       key={plan.id}
                       onPress={() => setSelectedPlan(plan.id)}
                       activeOpacity={0.9}
                       style={{ backgroundColor: selectedPlan === plan.id ? '#FFF3EE' : '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, marginTop: plan.popular ? 10 : 0, borderWidth: selectedPlan === plan.id ? 2 : 1, borderColor: selectedPlan === plan.id ? '#E8500A' : '#EEEEEE' }}
                    >
                       {selectedPlan === plan.id && (
                          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#E8500A', borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
                       )}
                       {plan.popular && (
                          <View style={{ position: 'absolute', top: -10, left: 16, backgroundColor: '#E8500A', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                             <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase' }}>Most Popular</Text>
                          </View>
                       )}
                       <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <View style={{ flex: 1, paddingLeft: selectedPlan === plan.id ? 8 : 0 }}>
                             <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{plan.name}</Text>
                             <Text style={{ fontSize: 12, color: '#888888', marginTop: 4 }}>{plan.tagline}</Text>
                             
                             <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 }}>
                                <Text style={{ fontSize: 11, color: '#888888' }}>All 7 days</Text>
                                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CCCCCC' }} />
                                <Text style={{ fontSize: 11, color: '#888888' }}>Lunch + Dinner</Text>
                             </View>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                             <View style={{ alignItems: 'flex-end', marginRight: selectedPlan === plan.id ? 10 : 0 }}>
                                <Text style={{ fontSize: 18, fontWeight: '800', color: selectedPlan === plan.id ? '#E8500A' : '#1C1C2E' }}>₹{plan.pricePerMeal}</Text>
                                <Text style={{ fontSize: 11, color: '#888888' }}>/ meal</Text>
                             </View>
                             {selectedPlan === plan.id && (
                                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}>
                                   <Check size={14} color="#FFFFFF" strokeWidth={3} />
                                </View>
                             )}
                          </View>
                       </View>
                    </TouchableOpacity>
                 ))}
              </View>
           ) : (
              <View>
                 <View style={{ position: 'relative', marginBottom: 20 }}>
                     <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 32 }}>
                        {DAYS.map(day => (
                           <TouchableOpacity
                              key={day}
                              onPress={() => setSelectedDay(day)}
                              style={{
                                 backgroundColor: selectedDay === day ? '#E8500A' : '#FFFFFF',
                                 paddingHorizontal: 16, paddingVertical: 10,
                                 borderRadius: 12, marginRight: 8,
                                 borderWidth: selectedDay === day ? 0 : 1, borderColor: '#F0F0F0'
                              }}
                           >
                              <Text style={{ fontSize: 14, fontWeight: '700', color: selectedDay === day ? '#FFFFFF' : '#888888' }}>{day}</Text>
                           </TouchableOpacity>
                        ))}
                     </ScrollView>
                     <LinearGradient
                        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.9)', '#FFFFFF']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 32 }}
                        pointerEvents="none"
                     />
                 </View>
                 
                 <View>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', marginBottom: 12 }}>
                       {{'Mon': 'Monday', 'Tue': 'Tuesday', 'Wed': 'Wednesday', 'Thu': 'Thursday', 'Fri': 'Friday', 'Sat': 'Saturday', 'Sun': 'Sunday'}[selectedDay]}'s Schedule
                    </Text>
                    
                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 }}>
                       <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#E8500A' }} />
                              <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E', marginLeft: 8 }}>Lunch</Text>
                          </View>
                          <Text style={{ fontSize: 12, fontWeight: '500', color: '#888888' }}>1:00 PM</Text>
                       </View>

                       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                          {planData.menu[selectedDay]?.lunch ? (
                             planData.menu[selectedDay].lunch.split(',').map((item, idx) => (
                                <View key={idx} style={{ backgroundColor: '#F5F5F5', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 12 }}>
                                   <Text style={{ fontSize: 11, fontWeight: '600', color: '#1C1C2E' }}>{item.trim()}</Text>
                                </View>
                             ))
                          ) : (
                             <Text style={{ fontSize: 13, color: '#666666' }}>Not Available</Text>
                          )}
                       </View>
                    </View>

                    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 }}>
                       <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#1C1C2E' }} />
                              <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E', marginLeft: 8 }}>Dinner</Text>
                          </View>
                          <Text style={{ fontSize: 12, fontWeight: '500', color: '#888888' }}>8:00 PM</Text>
                       </View>

                       <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                          {planData.menu[selectedDay]?.dinner ? (
                             planData.menu[selectedDay].dinner.split(',').map((item, idx) => (
                                <View key={idx} style={{ backgroundColor: '#F5F5F5', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 12 }}>
                                   <Text style={{ fontSize: 11, fontWeight: '600', color: '#1C1C2E' }}>{item.trim()}</Text>
                                </View>
                             ))
                          ) : (
                             <Text style={{ fontSize: 13, color: '#666666' }}>Not Available</Text>
                          )}
                       </View>
                    </View>
                 </View>
              </View>
           )}
           <View style={{ height: 100 }} />
        </View>
      </Animated.ScrollView>
      )}

      {/* Floating Bottom Action */}
      <View style={{ position: 'absolute', bottom: cartItems.length > 0 ? 80 : 0, left: 0, right: 0, padding: 16, paddingTop: 12, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F0F0F0' }}>
         <SafeAreaView edges={['bottom']} style={{ margin: 0, padding: 0 }}>
             <TouchableOpacity 
                disabled={!selectedPlan}
                activeOpacity={0.8}
                onPress={() => {
                   import('expo-haptics').then(Haptics => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
                   router.push(`/tiffin/checkout?providerId=${id}&planId=${selectedPlan}`)
                }}
             >
                <Animated.View style={{ backgroundColor: bgInterpolate, paddingVertical: 16, borderRadius: 16, alignItems: 'center' }}>
                   <Animated.Text style={{ fontSize: 16, fontWeight: '800', color: textInterpolate }}>
                      Continue Setup →
                   </Animated.Text>
                </Animated.View>
             </TouchableOpacity>
         </SafeAreaView>
      </View>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  topBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8F8F8', borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 16, marginTop: 14,
  },
  statItem: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 24, backgroundColor: '#EEEEEE' },
});
