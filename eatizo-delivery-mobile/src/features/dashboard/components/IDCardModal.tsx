import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppSelector } from '../../../store/hooks';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface IDCardModalProps {
  visible: boolean;
  onClose: () => void;
}

const IDCardModal: React.FC<IDCardModalProps> = ({ visible, onClose }) => {
  const { user } = useAppSelector((state) => state.auth);
  const { stats } = useAppSelector((state) => state.rider);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;
  const statusPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          damping: 20,
          stiffness: 150,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          damping: 15,
          stiffness: 120,
          delay: 150,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulse animation for active status
      Animated.loop(
        Animated.sequence([
          Animated.timing(statusPulse, {
            toValue: 0.6,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(statusPulse, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      slideAnim.setValue(SCREEN_HEIGHT);
      fadeAnim.setValue(0);
      cardScale.setValue(0.9);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const isActive = user?.status === 'active';
  const partnerId = user?.id || 'BB00000';
  const partnerName = user?.fullName || 'Delivery Partner';
  const partnerPhone = user?.phone || '**********';
  const vehicleNumber = user?.vehicleNumber || 'Not assigned';
  const vehicleType = user?.vehicleType || 'Bike';
  const partnerRating = stats?.rating || user?.rating || 0;

  // Mask phone for display (show last 4 digits)
  const maskedPhone = partnerPhone.length >= 4
    ? partnerPhone.slice(0, -4).replace(/./g, '*') + partnerPhone.slice(-4)
    : partnerPhone;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.7)" />
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.overlayTouch} activeOpacity={1} onPress={handleClose} />
        
        <Animated.View
          style={[
            styles.container,
            {
              transform: [
                { translateY: slideAnim },
                { scale: cardScale },
              ],
            },
          ]}
        >
          {/* Top Brand Bar */}
          <View style={styles.brandBar}>
            <View style={styles.brandDot} />
            <TouchableOpacity style={styles.closeBtn} onPress={handleClose} activeOpacity={0.7}>
              <Ionicons name="close" size={24} color="#1C1C2E" />
            </TouchableOpacity>
          </View>

          {/* Card Content */}
          <View style={styles.cardContent}>
            {/* Avatar Section */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarContainer}>
                {user?.avatar ? (
                  <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={48} color="#CBD5E1" />
                  </View>
                )}
                <View style={[styles.avatarBadge, isActive ? styles.badgeActive : styles.badgeInactive]}>
                  <Ionicons
                    name={isActive ? 'checkmark' : 'close'}
                    size={12}
                    color="#FFF"
                  />
                </View>
              </View>
            </View>

            {/* Brand Label */}
            <Text style={styles.brandLabel}>eatizo</Text>

            {/* Title */}
            <Text style={styles.titleText}>DELIVERY PARTNER</Text>

            {/* Subtitle */}
            <Text style={styles.subtitleText}>Essential Services - Food Delivery</Text>

            {/* Status Badge */}
            <View style={styles.statusContainer}>
              <Animated.View
                style={[
                  styles.statusBadge,
                  isActive ? styles.statusActive : styles.statusInactive,
                  isActive && { opacity: statusPulse },
                ]}
              >
                <Text style={[styles.statusText, isActive ? styles.statusTextActive : styles.statusTextInactive]}>
                  {isActive ? 'Active' : 'Inactive'}
                </Text>
              </Animated.View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Partner Name */}
            <Text style={styles.partnerName}>{partnerName}</Text>
            <Text style={styles.partnerId}>{partnerId}</Text>

            {/* Info Grid */}
            <View style={styles.infoGrid}>
              {/* Phone */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>PHONE</Text>
                <Text style={styles.infoValue}>{partnerPhone}</Text>
              </View>

              {/* Vehicle */}
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>VEHICLE</Text>
                <Text style={styles.infoValue}>{vehicleNumber}</Text>
              </View>

              {/* Rating */}
              {partnerRating > 0 && (
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>RATING</Text>
                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={16} color="#F59E0B" />
                    <Text style={styles.infoValue}> {partnerRating.toFixed(1)}</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Footer */}
            <View style={styles.cardFooter}>
              <Text style={styles.footerText}>Eatizo Pvt. Ltd.</Text>
              <Text style={styles.footerSubText}>This card is issued for identification purposes only</Text>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayTouch: {
    ...StyleSheet.absoluteFillObject,
  },
  container: {
    width: SCREEN_WIDTH * 0.88,
    maxHeight: SCREEN_HEIGHT * 0.82,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 20,
  },
  brandBar: {
    height: 52,
    backgroundColor: '#E8500A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  brandDot: {
    width: 16,
    height: 16,
    borderRadius: 3,
    backgroundColor: '#FFCB05',
  },
  closeBtn: {
    position: 'absolute',
    right: 12,
    top: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    alignItems: 'center',
  },
  avatarSection: {
    marginTop: -0,
    paddingTop: 24,
    alignItems: 'center',
  },
  avatarContainer: {
    width: 110,
    height: 110,
    borderRadius: 16,
    overflow: 'visible',
    position: 'relative',
  },
  avatarImage: {
    width: 110,
    height: 110,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#E8500A',
  },
  avatarPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#E2E8F0',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  badgeActive: {
    backgroundColor: '#10B981',
  },
  badgeInactive: {
    backgroundColor: '#94A3B8',
  },
  brandLabel: {
    fontSize: 13,
    fontWeight: '400',
    color: '#94A3B8',
    letterSpacing: 2,
    marginTop: 16,
    textTransform: 'lowercase',
  },
  titleText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1C2E',
    letterSpacing: 1.5,
    marginTop: 4,
  },
  subtitleText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 4,
  },
  statusContainer: {
    marginTop: 14,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  statusActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
  },
  statusInactive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusTextActive: {
    color: '#10B981',
  },
  statusTextInactive: {
    color: '#EF4444',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F1F5F9',
    marginTop: 20,
    marginBottom: 20,
  },
  partnerName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1C1C2E',
    textAlign: 'center',
  },
  partnerId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 4,
    letterSpacing: 1,
  },
  infoGrid: {
    marginTop: 24,
    width: '100%',
    gap: 18,
    alignItems: 'center',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C2E',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFooter: {
    marginTop: 28,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  footerSubText: {
    fontSize: 10,
    fontWeight: '400',
    color: '#94A3B8',
    marginTop: 4,
    textAlign: 'center',
  },
});

export default IDCardModal;
