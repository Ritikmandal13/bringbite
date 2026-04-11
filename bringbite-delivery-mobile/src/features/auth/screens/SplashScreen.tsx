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
import Colors from '../../../constants/Colors';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }: any) => {
  // Animation values
  const roadAnim = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const riderBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Continuous smooth road animation (no loops, no resets)
    Animated.timing(roadAnim, {
      toValue: 1,
      duration: 5000,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();

    // Rider Bounce Animation (Subtle engine vibration)
    Animated.loop(
      Animated.sequence([
        Animated.timing(riderBounce, {
          toValue: -5,
          duration: 120,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(riderBounce, {
          toValue: 0,
          duration: 120,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        })
      ])
    ).start();

    // Entrance Animations
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 10,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ]).start();

    // Navigation logic
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 4500);

    return () => clearTimeout(timer);
  }, [navigation]);

  const roadTranslateY = roadAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1500], // Move 1500px down over the 5 seconds
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      <View style={styles.darkBackground} />

      {/* Moving Road */}
      <View style={styles.roadContainer}>
        <View style={styles.roadLine} />
        <Animated.View style={[styles.roadDashesContainer, { transform: [{ translateY: roadTranslateY }] }]}>
          {[...Array(60)].map((_, i) => (
            <View 
              key={i} 
              style={styles.roadDash} 
            />
          ))}
        </Animated.View>
        <View style={styles.roadLine} />
      </View>

      {/* Top Header Badge */}
      <View style={styles.topBadge}>
        <View style={styles.pulseDot} />
        <Text style={styles.topBadgeText}>DELIVERY PARTNER</Text>
      </View>

      {/* Central Logo (Replaced text with Image) */}
      <Animated.View style={[styles.logoArea, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <Image 
           source={require('../../../../assets/logo.png')} 
           style={styles.mainLogo} 
           resizeMode="contain"
        />
        <Text style={styles.subtitle}>DELIVERY PLATFORM</Text>
      </Animated.View>

      {/* Rider with Realistic Engine Vibration */}
      <Animated.View style={[styles.riderContainer, { transform: [{ translateY: riderBounce }] }]}>
        <Image 
          source={require('../../../../assets/bringbite_delivery_splash.png')} 
          style={styles.riderImage} 
          resizeMode="contain"
        />
      </Animated.View>

      {/* Progress Footer */}
      <View style={styles.footer}>
         <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
         </View>
         <Text style={styles.versionText}>BringBite - Delivery Partner v1.0</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0A0A0A',
  },
  topBadge: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 138, 0, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    top: 60,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF8A00',
    marginRight: 8,
  },
  topBadgeText: {
    color: '#FF8A00',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  logoArea: {
    alignItems: 'center',
    position: 'absolute',
    top: '20%',
    width: '100%',
  },
  mainLogo: {
    width: width * 0.7,
    height: 80,
  },
  subtitle: {
    color: '#666',
    letterSpacing: 4,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
  },
  roadContainer: {
    position: 'absolute',
    bottom: 0,
    width: 140,
    height: '70%',
    alignItems: 'center',
    overflow: 'hidden',
  },
  roadLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '100%',
    borderColor: 'rgba(255,138,0,0.1)',
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  roadDashesContainer: {
    position: 'absolute',
    top: -2000, // Massive runway of dashes above the screen
    width: '100%',
    alignItems: 'center',
  },
  roadDash: {
    width: 6,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginBottom: 40,
  },
  riderContainer: {
    position: 'absolute',
    bottom: '22%',
    width: 320,
    height: 320,
    justifyContent: 'center',
    alignItems: 'center',
  },
  riderImage: {
    width: '100%',
    height: '100%',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
    width: '100%',
  },
  progressBarBg: {
    width: 160,
    height: 3,
    backgroundColor: 'rgba(255,138,0,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FF8A00',
  },
  versionText: {
    color: '#444',
    fontSize: 10,
  }
});

export default SplashScreen;
