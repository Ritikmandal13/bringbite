// ─── Order Complete Success Screen ─────────────────────────────────────────────
// Celebration screen after successful delivery. Auto-redirects after 8s.
// ────────────────────────────────────────────────────────────────────────────────

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, SafeAreaView,
  Animated, Easing, Dimensions, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useOrderModal } from '../../../context/OrderModalContext';
import Colors from '../../../constants/Colors';

const { width, height } = Dimensions.get('window');
const AUTO_REDIRECT_SECONDS = 8;

const OrderCompleteSuccessScreen = () => {
  const navigation = useNavigation<any>();
  const { completionData, dismissCompletion } = useOrderModal();

  const [selectedRating, setSelectedRating] = useState(0);
  const [countdown, setCountdown] = useState(AUTO_REDIRECT_SECONDS);

  // Animations
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkRotation = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(30)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(50)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const starsOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;

  // Confetti particles
  const confettiAnims = useRef(
    Array.from({ length: 12 }).map(() => ({
      translateY: new Animated.Value(-100),
      translateX: new Animated.Value(0),
      opacity: new Animated.Value(1),
      rotate: new Animated.Value(0),
    }))
  ).current;

  // ── Entrance Animation Sequence ────────────────────────────────────────

  useEffect(() => {
    // Background fade in
    Animated.timing(bgOpacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    // Checkmark spring + spin
    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 4,
          tension: 50,
          useNativeDriver: true,
        }),
        Animated.timing(checkRotation, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Title slide up
    Animated.sequence([
      Animated.delay(500),
      Animated.parallel([
        Animated.timing(titleTranslateY, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(titleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();

    // Card slide up
    Animated.sequence([
      Animated.delay(700),
      Animated.parallel([
        Animated.timing(cardTranslateY, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();

    // Stars fade in
    Animated.sequence([
      Animated.delay(900),
      Animated.timing(starsOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Button fade in
    Animated.sequence([
      Animated.delay(1100),
      Animated.timing(buttonOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Confetti burst
    confettiAnims.forEach((anim, i) => {
      const xTarget = (Math.random() - 0.5) * width * 0.8;
      const delay = 300 + Math.random() * 400;

      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(anim.translateY, {
            toValue: height * 0.6 + Math.random() * 200,
            duration: 1500 + Math.random() * 1000,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(anim.translateX, {
            toValue: xTarget,
            duration: 1500 + Math.random() * 1000,
            useNativeDriver: true,
          }),
          Animated.timing(anim.rotate, {
            toValue: 3 + Math.random() * 5,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(1200),
            Animated.timing(anim.opacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]).start();
    });
  }, []);

  // ── Auto-redirect countdown ────────────────────────────────────────────

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleGoHome();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // ── Go Home ────────────────────────────────────────────────────────────

  const handleGoHome = () => {
    dismissCompletion();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const checkSpin = checkRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const confettiColors = [Colors.primary, Colors.success, '#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6'];

  return (
    <Animated.View style={[styles.container, { opacity: bgOpacity }]}>
      <SafeAreaView style={styles.safeArea}>

        {/* Confetti */}
        {confettiAnims.map((anim, i) => (
          <Animated.View
            key={i}
            style={[
              styles.confettiPiece,
              {
                backgroundColor: confettiColors[i % confettiColors.length],
                left: width * 0.5 - 5,
                top: -20,
                opacity: anim.opacity,
                transform: [
                  { translateY: anim.translateY },
                  { translateX: anim.translateX },
                  { rotate: anim.rotate.interpolate({
                    inputRange: [0, 8],
                    outputRange: ['0deg', '2880deg'],
                  })},
                ],
              },
            ]}
          />
        ))}

        <View style={styles.content}>
          {/* Animated Checkmark */}
          <Animated.View style={[styles.checkContainer, {
            transform: [{ scale: checkScale }, { rotate: checkSpin }],
          }]}>
            <View style={styles.checkOuterRing}>
              <View style={styles.checkInnerCircle}>
                <Ionicons name="checkmark" size={52} color="#fff" />
              </View>
            </View>
          </Animated.View>

          {/* Title */}
          <Animated.View style={{
            opacity: titleOpacity,
            transform: [{ translateY: titleTranslateY }],
          }}>
            <Text style={styles.title}>Delivery Complete!</Text>
            <Text style={styles.subtitle}>Great job on this delivery 🎉</Text>
          </Animated.View>

          {/* Earnings Card */}
          <Animated.View style={[styles.earningsCard, {
            opacity: cardOpacity,
            transform: [{ translateY: cardTranslateY }],
          }]}>
            <Text style={styles.earningsTitle}>Trip Earnings</Text>
            {completionData && (
              <>
                <Text style={styles.earningsAmount}>₹{completionData.earnings}</Text>
                <View style={styles.earningsStats}>
                  <View style={styles.earningsStat}>
                    <Ionicons name="bicycle" size={16} color="#fff" />
                    <Text style={styles.earningsStatText}>{completionData.totalDeliveries} deliveries</Text>
                  </View>
                  <View style={styles.earningsStatDivider} />
                  <View style={styles.earningsStat}>
                    <Ionicons name="star" size={16} color="#FBBF24" />
                    <Text style={styles.earningsStatText}>{completionData.newRating} rating</Text>
                  </View>
                </View>
              </>
            )}
          </Animated.View>

          {/* Star Rating */}
          <Animated.View style={[styles.ratingSection, { opacity: starsOpacity }]}>
            <Text style={styles.ratingTitle}>Rate this experience</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setSelectedRating(star)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={star <= selectedRating ? 'star' : 'star-outline'}
                    size={38}
                    color={star <= selectedRating ? '#FBBF24' : 'rgba(255,255,255,0.4)'}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </View>

        {/* Bottom */}
        <Animated.View style={[styles.bottom, { opacity: buttonOpacity }]}>
          <TouchableOpacity style={styles.homeButton} onPress={handleGoHome} activeOpacity={0.85}>
            <Ionicons name="home" size={20} color={Colors.primary} style={{ marginRight: 8 }} />
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </TouchableOpacity>
          <Text style={styles.autoRedirect}>
            Auto-redirect in {countdown}s
          </Text>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 20 : 0,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  // Confetti
  confettiPiece: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 2,
    zIndex: 100,
  },

  // Checkmark
  checkContainer: { marginBottom: 28 },
  checkOuterRing: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  checkInnerCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center', alignItems: 'center',
  },

  // Title
  title: { fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: 30 },

  // Earnings
  earningsCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 28,
  },
  earningsTitle: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.7)', marginBottom: 8 },
  earningsAmount: { fontSize: 42, fontWeight: '800', color: '#fff', marginBottom: 14 },
  earningsStats: { flexDirection: 'row', alignItems: 'center' },
  earningsStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  earningsStatText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  earningsStatDivider: {
    width: 1, height: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 16,
  },

  // Rating
  ratingSection: { alignItems: 'center' },
  ratingTitle: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.7)', marginBottom: 12 },
  starsRow: { flexDirection: 'row', gap: 10 },

  // Bottom
  bottom: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 30 : 24,
    alignItems: 'center',
  },
  homeButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff', paddingVertical: 17, borderRadius: 14,
    width: '100%', marginBottom: 12,
  },
  homeButtonText: { fontSize: 16, fontWeight: '800', color: Colors.primary },
  autoRedirect: { fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: '600' },
});

export default OrderCompleteSuccessScreen;
