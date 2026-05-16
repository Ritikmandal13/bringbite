import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Animated, 
  Dimensions, 
  Image, 
  StatusBar,
  Easing
} from 'react-native';
import { store } from '../../../store/store';
import { login } from '../../../store/slices/authSlice';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation, onFinish }: any) => {
  const insets = useSafeAreaInsets();

  // Animation values
  const badgeOpacity = useRef(new Animated.Value(0)).current;
  const badgeTranslateY = useRef(new Animated.Value(-20)).current;
  
  const logoScale = useRef(new Animated.Value(0)).current;
  
  const roadAnim = useRef(new Animated.Value(0)).current;
  
  const riderOpacity = useRef(new Animated.Value(0)).current;
  const riderFloat = useRef(new Animated.Value(0)).current;
  
  const progressAnim = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 3. Continuous smooth road animation (loops forever)
    Animated.loop(
      Animated.timing(roadAnim, {
        toValue: 1,
        duration: 800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Sequence of Entrance Animations
    Animated.sequence([
      // 1. Badge fades and slides down (300ms)
      Animated.parallel([
        Animated.timing(badgeOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(badgeTranslateY, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        })
      ]),

      // 2. Logo scales up with a spring bounce (400ms target roughly)
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),

      // 4. Rider illustration fades in (500ms)
      Animated.timing(riderOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Once rider fades in, begin subtle float animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(riderFloat, {
            toValue: -8,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(riderFloat, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          })
        ])
      ).start();

      // Show the progress bar immediately after rider appears
      Animated.timing(progressOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      // 5. Loading bar begins filling (duration ~2.5s)
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: false, // Animates width
      }).start(() => {
        // 6. Complete -> wait 200ms -> call onFinish
        setTimeout(async () => {
          // ── DEV BYPASS: Skip login and go straight to dashboard ──
          await store.dispatch(login({ email: '1234567890', password: '123456' }));
          if (navigation) {
            navigation.replace('Main');
          }
        }, 200);
      });
    });

  }, [navigation, onFinish, badgeOpacity, badgeTranslateY, logoScale, roadAnim, riderOpacity, riderFloat, progressAnim, progressOpacity]);

  // Road dash loop: moving exactly ONE dash segment length (40 + 40 = 80px)
  const roadTranslateY = roadAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 80],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Moving Road filling top to bottom */}
      <View style={styles.roadContainer}>
        {/* Subtle orange glow/gradient over road */}
        <View style={styles.roadGlow} />

        {/* Left and Right Lane Markers */}
        <View style={[styles.roadLineBase, styles.roadLineLeft]} />
        <View style={[styles.roadLineBase, styles.roadLineRight]} />

        <Animated.View style={[styles.roadDashesContainer, { transform: [{ translateY: roadTranslateY }] }]}>
          {/* We only need enough dashes to cover screen + 1 extra to loop */}
          {[...Array(40)].map((_, i) => (
            <View 
              key={i} 
              style={styles.roadDash} 
            />
          ))}
        </Animated.View>
      </View>

      <View style={[styles.contentOverlay, { paddingTop: insets.top + 40, paddingBottom: insets.bottom || 20 }]}>
        
        {/* 1 - Logo & Badge Area */}
        <View style={styles.headerSection}>
          <Animated.View style={[styles.topBadge, { opacity: badgeOpacity, transform: [{ translateY: badgeTranslateY }] }]}>
            <View style={styles.pulseDot} />
            <Text style={styles.topBadgeText}>DELIVERY PARTNER</Text>
          </Animated.View>

          <Animated.View style={[styles.logoArea, { transform: [{ scale: logoScale }] }]}>
            <Image 
              source={require('../../../../assets/logo.png')} 
              style={[styles.mainLogo, { tintColor: '#FFFFFF' }]} 
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* 3 - Rider Illustration Polish */}
        <View style={styles.riderSection}>
          <Animated.View style={[styles.riderContainer, { opacity: riderOpacity, transform: [{ translateY: riderFloat }] }]}>
            <Image 
              source={require('../../../../assets/eatizo_delivery_splash.png')} 
              style={styles.riderImage} 
              resizeMode="contain"
            />
          </Animated.View>

          {/* 4 - Loading Indicator Redesign */}
          <Animated.View style={[styles.progressSection, { opacity: progressOpacity }]}>
            <View style={styles.progressBarBg}>
               <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
            </View>
            {/* 5 - Bottom Area Cleanup */}
            <Text style={styles.subtitle}>DELIVERY PLATFORM</Text>
          </Animated.View>
        </View>
        
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  roadContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignSelf: 'center',
    width: 140,
    alignItems: 'center',
    overflow: 'hidden',
  },
  roadGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(232, 80, 10, 0.03)', // Subtle orange/red-ish tint inside the road
    zIndex: 1,
  },
  roadLineBase: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(232, 80, 10, 0.6)', // Thin orange vertical lines
    zIndex: 2,
  },
  roadLineLeft: {
    left: 0,
  },
  roadLineRight: {
    right: 0,
  },
  roadDashesContainer: {
    position: 'absolute',
    top: -80, // Start high enough so when we translate 80 downwards it looks infinite
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
  },
  roadDash: {
    width: 8,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 40,
    borderRadius: 4,
  },
  contentOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  headerSection: {
    alignItems: 'center',
    width: '100%',
  },
  topBadge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(232, 80, 10, 0.3)',
    backgroundColor: 'rgba(10, 10, 10, 0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40, // Breathing room between badge and logo
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8500A',
    marginRight: 10,
    shadowColor: '#E8500A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
  },
  topBadgeText: {
    color: '#E8500A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  logoArea: {
    alignItems: 'center',
    width: '100%',
  },
  mainLogo: {
    width: width * 0.55,
    height: 60,
  },
  riderSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  riderContainer: {
    width: 320,
    height: 320,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20, // Keep space between rider and loading bar
  },
  riderImage: {
    width: '100%',
    height: '100%',
  },
  progressSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  progressBarBg: {
    width: 180,
    height: 4,
    backgroundColor: 'rgba(232, 80, 10, 0.15)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#E8500A',
    borderRadius: 2,
  },
  subtitle: {
    color: '#71717A', // Muted gray
    letterSpacing: 3,
    fontSize: 10,
    fontWeight: '700',
  },
});

export default SplashScreen;
