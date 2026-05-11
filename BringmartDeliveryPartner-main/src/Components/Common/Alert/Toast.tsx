import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../../Constants/constants';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'react-native-feather';

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'offline';

interface ToastProps {
  visible: boolean;
  message: string;
  type: ToastType;
  duration?: number;
  onHide: () => void;
}

const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type,
  duration = 3000,
  onHide,
}) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-100)).current; // Start from top
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current; // Add scale animation

  useEffect(() => {
    if (visible) {
      // Show animation - fade down from top
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    } else {
      hideToast();
    }
  }, [visible, duration]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100, // Hide to top
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.8,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide();
    });
  };

  const getToastConfig = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: '#10B981',
          icon: CheckCircle,
          iconColor: COLORS.white,
        };
      case 'error':
        return {
          backgroundColor: '#EF4444',
          icon: AlertCircle,
          iconColor: COLORS.white,
        };
      case 'warning':
        return {
          backgroundColor: '#F59E0B',
          icon: AlertTriangle,
          iconColor: COLORS.white,
        };
      case 'info':
        return {
          backgroundColor: '#3B82F6',
          icon: Info,
          iconColor: COLORS.white,
        };
      case 'offline':
        return {
          backgroundColor: COLORS.gray600,
          icon: Info,
          iconColor: COLORS.white,
        };
      default:
        return {
          backgroundColor: COLORS.primary,
          icon: Info,
          iconColor: COLORS.white,
        };
    }
  };

  const config = getToastConfig();
  const IconComponent = config.icon;

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }, { scale }],
          opacity,
          top: insets.top + hp('2%'),
        },
      ]}
    >
      <View style={[styles.toast, { backgroundColor: config.backgroundColor }]}>
        <View style={styles.content}>
          <IconComponent width={20} height={20} stroke={config.iconColor} />
          <Text style={styles.message}>{message}</Text>
        </View>
        <TouchableOpacity onPress={hideToast} style={styles.closeButton}>
          <X width={16} height={16} stroke={config.iconColor} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: wp('4%'),
    right: wp('4%'),
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    borderRadius: BORDER_RADIUS.lg,    
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  message: {
    fontSize: moderateScale(14),
    color: COLORS.white,
    fontWeight: '500',
    marginLeft: wp('2%'),
    flex: 1,
  },
  closeButton: {
    padding: wp('1%'),
    marginLeft: wp('2%'),
  },
});

export default Toast;
