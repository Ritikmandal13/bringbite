import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '~/src/store/store';
import { tiffinProviders, tiffinPlans } from '~/src/data/mockData';
import triggerHaptic from '~/src/utils/haptics';

const SCREEN_HEIGHT = Dimensions.get('window').height;
import { TiffinHero } from '~/src/features/tiffin/components/TiffinHero';
import { TiffinInfoCard } from '~/src/features/tiffin/components/TiffinInfoCard';
import { TiffinTabs } from '~/src/features/tiffin/components/TiffinTabs';
import { TiffinPlansList } from '~/src/features/tiffin/components/TiffinPlansList';
import { TiffinMenuSchedule } from '~/src/features/tiffin/components/TiffinMenuSchedule';
import { TiffinBottomAction } from '~/src/features/tiffin/components/TiffinBottomAction';

const HERO_HEIGHT = 260;

const StatusBarOverlay = ({ insets, isScrolledPastHero }: { insets: any, isScrolledPastHero: boolean }) => (
  <View style={{
    position: 'absolute', top: 0, left: 0, right: 0,
    height: insets.top, backgroundColor: '#FFFFFF', zIndex: 50,
    opacity: isScrolledPastHero ? 1 : 0
  }} />
);

export default function TiffinDetail() {
  const { id: rawId } = useLocalSearchParams();
  const id = rawId as string;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const cartItems = useSelector((state: RootState) => state.cart.cart);

  const provider = tiffinProviders.find(p => p.id === parseInt(id));
  const planData = tiffinPlans[id];

  // ✅ ALL hooks declared unconditionally at top - no early returns
  const [favorite, setFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'Plans' | 'Menu'>('Plans');
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(() => {
    if (!planData?.plans) return null;
    const popular = planData.plans.find((p: any) => p.popular);
    return popular ? popular.id : (planData.plans[0]?.id || null);
  });
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  const scrollY = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const buttonColor = useRef(new Animated.Value(selectedPlan ? 1 : 0)).current;
  const isScrolledPastHeroRef = useRef(false);

  const toggleFav = () => {
    triggerHaptic('light');
    setFavorite(!favorite);
    Animated.sequence([
      Animated.timing(heartScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, friction: 3, useNativeDriver: true })
    ]).start();
  };

  // ✅ useEffect always runs - no conditions before it
  useEffect(() => {
    Animated.timing(buttonColor, {
      toValue: selectedPlan ? 1 : 0,
      duration: 200,
      useNativeDriver: false
    }).start();
  }, [selectedPlan]);

  // ✅ useEffect always runs - no conditions before it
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

  // ✅ Interpolations always computed - never conditional
  const bgInterpolate = buttonColor.interpolate({ inputRange: [0, 1], outputRange: ['#DDDDDD', '#E8500A'] });
  const textInterpolate = buttonColor.interpolate({ inputRange: [0, 1], outputRange: ['#AAAAAA', '#FFFFFF'] });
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

  // ✅ No data - show fallback in JSX, not an early return


  // ✅ Safe to return full UI - all hooks already called above
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <StatusBar
        style={isScrolledPastHero ? "dark" : "light"}
        backgroundColor="transparent"
        translucent={true}
      />
      {(!provider || !planData) ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text>Details not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: '#E8500A', marginTop: 16 }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      ) : (

      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        <StatusBarOverlay insets={insets} isScrolledPastHero={isScrolledPastHero} />

        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={[2]}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
        >
          <TiffinHero
            provider={provider}
            insets={insets}
            favorite={favorite}
            onBack={() => router.back()}
            onToggleFav={toggleFav}
            imageTranslateY={imageTranslateY}
            imageScale={imageScale}
            heartScale={heartScale}
            HERO_HEIGHT={HERO_HEIGHT}
          />

          <TiffinInfoCard provider={provider} />

          <TiffinTabs activeTab={activeTab} onTabChange={setActiveTab} />

          <View style={{ backgroundColor: '#FAF9F7', minHeight: 400, padding: 16 }}>
            {activeTab === 'Plans' ? (
              <TiffinPlansList
                plans={planData.plans}
                selectedPlan={selectedPlan}
                onSelectPlan={setSelectedPlan}
              />
            ) : (
              <TiffinMenuSchedule
                selectedDay={selectedDay}
                onDaySelect={setSelectedDay}
                menu={planData.menu}
              />
            )}
            <View style={{ height: 100 }} />
          </View>
        </Animated.ScrollView>

        <TiffinBottomAction
          disabled={!selectedPlan}
          onPress={() => {
            triggerHaptic('medium');
            router.push(`/tiffin/checkout?providerId=${id}&planId=${selectedPlan}` as any);
          }}
          bgInterpolate={bgInterpolate}
          textInterpolate={textInterpolate}
          showOverlay={cartItems.length > 0}
        />
      </SafeAreaView>
      )}
    </View>
  );
}