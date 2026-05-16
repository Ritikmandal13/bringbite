import React, { createContext, useContext, useState, useRef, useCallback, ReactNode } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Types ────────────────────────────────────────────────────────────────────

type AlertType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

interface AlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

interface AlertOptions {
  title: string;
  message: string;
  type?: AlertType;
  buttons?: AlertButton[];
  /** Legacy single-button props (still supported) */
  onConfirm?: () => void;
  confirmText?: string;
}

interface AlertContextType {
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlert must be used within an AlertProvider');
  return context;
};

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<AlertOptions>({
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK',
  });

  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const animateIn = useCallback(() => {
    scaleAnim.setValue(0.85);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        damping: 18,
        stiffness: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  const animateOut = useCallback((callback?: () => void) => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setVisible(false);
      callback?.();
    });
  }, [scaleAnim, opacityAnim]);

  const showAlert = useCallback((newOptions: AlertOptions) => {
    setOptions({
      type: 'info',
      confirmText: 'OK',
      ...newOptions,
    });
    setVisible(true);
    // Defer animation so modal is mounted first
    setTimeout(() => animateIn(), 50);
  }, [animateIn]);

  const hideAlert = useCallback(() => {
    animateOut(() => {
      if (options.onConfirm) {
        options.onConfirm();
      }
    });
  }, [animateOut, options]);

  const handleButtonPress = useCallback((button: AlertButton) => {
    animateOut(() => {
      button.onPress?.();
    });
  }, [animateOut]);

  // ── Resolve buttons ───────────────────────────────────────────────────────
  const resolvedButtons: AlertButton[] = options.buttons && options.buttons.length > 0
    ? options.buttons
    : [{ text: options.confirmText || 'OK', style: 'default', onPress: options.onConfirm }];

  // ── Icon Rendering ────────────────────────────────────────────────────────

  const getIcon = () => {
    switch (options.type) {
      case 'success':
        return (
          <View style={[styles.iconCircle, { backgroundColor: '#F0FDF4' }]}>
            <Ionicons name="checkmark-circle" size={36} color={Colors.success} />
          </View>
        );
      case 'error':
        return (
          <View style={[styles.iconCircle, { backgroundColor: '#FEF2F2' }]}>
            <Ionicons name="close-circle" size={36} color={Colors.danger} />
          </View>
        );
      case 'warning':
        return (
          <View style={[styles.iconCircle, { backgroundColor: '#FFFBEB' }]}>
            <Ionicons name="alert-circle" size={36} color={Colors.warning} />
          </View>
        );
      case 'confirm':
        return (
          <View style={[styles.iconCircle, { backgroundColor: '#FFF7ED' }]}>
            <Ionicons name="help-circle" size={36} color={Colors.primary} />
          </View>
        );
      case 'info':
      default:
        return (
          <View style={[styles.iconCircle, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="information-circle" size={36} color="#3B82F6" />
          </View>
        );
    }
  };

  // ── Button Styling ────────────────────────────────────────────────────────

  const getButtonStyle = (button: AlertButton, index: number, total: number) => {
    const isDestructive = button.style === 'destructive';
    const isCancel = button.style === 'cancel';

    if (isCancel) {
      return {
        container: [styles.button, styles.cancelButton, total > 1 && { flex: 1 }],
        text: [styles.buttonText, styles.cancelButtonText],
      };
    }

    if (isDestructive) {
      return {
        container: [styles.button, styles.destructiveButton, total > 1 && { flex: 1 }],
        text: [styles.buttonText, styles.destructiveButtonText],
      };
    }

    // Default / confirm button
    const bgColor = (() => {
      switch (options.type) {
        case 'success': return Colors.success;
        case 'error': return Colors.danger;
        case 'warning': return Colors.warning;
        case 'confirm': return Colors.primary;
        default: return Colors.primary;
      }
    })();

    return {
      container: [styles.button, { backgroundColor: bgColor }, total > 1 && { flex: 1 }],
      text: [styles.buttonText, { color: '#fff' }],
    };
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
        <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
          <Animated.View
            style={[
              styles.alertBox,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
              },
            ]}
          >
            {/* Icon */}
            <View style={styles.iconContainer}>
              {getIcon()}
            </View>

            {/* Title */}
            <Text style={styles.title}>{options.title}</Text>

            {/* Message */}
            <Text style={styles.message}>{options.message}</Text>

            {/* Buttons */}
            <View style={[styles.buttonRow, resolvedButtons.length === 1 && { justifyContent: 'center' }]}>
              {resolvedButtons.map((button, index) => {
                const btnStyle = getButtonStyle(button, index, resolvedButtons.length);
                return (
                  <TouchableOpacity
                    key={index}
                    style={btnStyle.container}
                    onPress={() => handleButtonPress(button)}
                    activeOpacity={0.75}
                  >
                    <Text style={btnStyle.text}>{button.text}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </AlertContext.Provider>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  alertBox: {
    width: SCREEN_WIDTH * 0.82,
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingTop: 28,
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 16,
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#F1F5F9',
  },
  cancelButtonText: {
    color: '#64748B',
  },
  destructiveButton: {
    backgroundColor: '#FEE2E2',
  },
  destructiveButtonText: {
    color: '#EF4444',
  },
});
