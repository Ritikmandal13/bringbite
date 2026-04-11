import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';
import { View, Text, Modal, Pressable, StyleSheet, Animated, Dimensions, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ToastOptions {
  type?: 'success' | 'error' | 'info';
  title?: string;
  message: string;
  duration?: number;
}

interface AlertButton {
  text: string;
  onPress?: () => void;
  style?: 'cancel' | 'default' | 'destructive';
}

interface AlertOptions {
  title: string;
  message?: string;
  buttons?: AlertButton[];
}

interface AppUIContextType {
  showToast: (options: ToastOptions) => void;
  showAlert: (options: AlertOptions) => void;
}

const AppUIContext = createContext<AppUIContextType | undefined>(undefined);

export function useAppUI() {
  const context = useContext(AppUIContext);
  if (!context) {
    throw new Error('useAppUI must be used within an AppUIProvider');
  }
  return context;
}

const { width } = Dimensions.get('window');

export function AppUIProvider({ children }: { children: ReactNode }) {
  // Toast State
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const toastTranslateY = useRef(new Animated.Value(-150)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  // Alert State
  const [alertConfig, setAlertConfig] = useState<AlertOptions | null>(null);
  const alertScale = useRef(new Animated.Value(0.9)).current;
  const alertOpacity = useRef(new Animated.Value(0)).current;

  const showToast = (options: ToastOptions) => {
    // Clear any existing auto-hide timer
    if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
    }

    setToast(options);
    
    // Reset and Animate In
    toastTranslateY.setValue(-150);

    Animated.spring(toastTranslateY, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
      tension: 40,
    }).start();

    // Auto Hide
    const duration = options.duration || 3000;
    timeoutRef.current = setTimeout(() => {
      Animated.timing(toastTranslateY, {
        toValue: -150,
        duration: 300,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
           setToast(null);
           timeoutRef.current = null;
        }
      });
    }, duration);
  };

  const showAlert = (options: AlertOptions) => {
    // Inject default OK button if none provided
    if (!options.buttons || options.buttons.length === 0) {
      options.buttons = [{ text: 'OK' }];
    }
    setAlertConfig(options);
    alertScale.setValue(0.9);
    alertOpacity.setValue(0);
    
    // Snappy bouncy entrance
    Animated.parallel([
      Animated.spring(alertScale, {
        toValue: 1,
        useNativeDriver: true,
        bounciness: 12,
        speed: 24, // Fast snap
      }),
      Animated.timing(alertOpacity, {
        toValue: 1,
        duration: 120, // Quick fade
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeAlert = () => {
    // Quick exit
    Animated.parallel([
      Animated.timing(alertOpacity, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(alertScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      })
    ]).start(() => setAlertConfig(null));
  };

  return (
    <AppUIContext.Provider value={{ showToast, showAlert }}>
      {children}

      {/* RENDER TOAST */}
      {toast && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              top: Math.max(insets.top, 16),
              transform: [{ translateY: toastTranslateY }]
            }
          ]}
          pointerEvents="none"
        >
          <View style={styles.toastContent}>
            {toast.type === 'error' ? (
              <AlertTriangle size={20} color="#FF3B30" style={{ marginRight: 12 }} />
            ) : toast.type === 'success' ? (
              <CheckCircle size={20} color="#34C759" style={{ marginRight: 12 }} />
            ) : (
              <Info size={20} color="#007AFF" style={{ marginRight: 12 }} />
            )}
            <View style={{ flex: 1 }}>
              {toast.title && <Text style={styles.toastTitle}>{toast.title}</Text>}
              <Text style={styles.toastMessage}>{toast.message}</Text>
            </View>
          </View>
        </Animated.View>
      )}

      {/* RENDER ALERT */}
      <Modal
        visible={!!alertConfig}
        transparent
        animationType="none"
        onRequestClose={closeAlert}
        statusBarTranslucent
      >
        <Animated.View style={[styles.alertOverlay, { opacity: alertOpacity }]}>
          <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="dark" />
          
          <Animated.View style={[styles.alertBox, { transform: [{ scale: alertScale }] }]}>
             <View style={styles.alertHeader}>
               <Text style={styles.alertTitle}>{alertConfig?.title}</Text>
               {alertConfig?.message && (
                 <Text style={styles.alertMessage}>{alertConfig.message}</Text>
               )}
             </View>

             <View style={styles.alertActions}>
               {alertConfig?.buttons?.map((btn, idx) => {
                 const isDestructive = btn.style === 'destructive';
                 const isCancel = btn.style === 'cancel';
                 
                 return (
                   <Pressable
                     key={idx}
                     onPress={() => {
                       closeAlert();
                       if (btn.onPress) {
                          setTimeout(btn.onPress, 10); // slight delay to allow modal close animation
                       }
                     }}
                     style={({ pressed }) => [
                       styles.alertButton,
                       pressed && styles.alertButtonPressed,
                       alertConfig.buttons && alertConfig.buttons.length > 2 && styles.alertButtonStacked,
                       idx > 0 && alertConfig.buttons && alertConfig.buttons.length <= 2 && styles.alertButtonBorderLeft
                     ]}
                   >
                     <Text style={[
                       styles.alertButtonText,
                       isDestructive && { color: '#FF3B30' },
                       isCancel && { fontFamily: 'Outfit-Regular', color: '#666' }
                     ]}>
                       {btn.text}
                     </Text>
                   </Pressable>
                 );
               })}
             </View>
          </Animated.View>
        </Animated.View>
      </Modal>

    </AppUIContext.Provider>
  );
}

const styles = StyleSheet.create({
  // Toast Styles
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    maxWidth: 400,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  toastTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 15,
    color: '#000',
    marginBottom: 2,
  },
  toastMessage: {
    fontFamily: 'Outfit-Medium',
    fontSize: 14,
    color: '#666',
  },

  // Alert Styles
  alertOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 20,
  },
  alertBox: {
    width: Math.min(width - 64, 340),
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  alertHeader: {
    padding: 24,
    alignItems: 'center',
  },
  alertTitle: {
    fontFamily: 'Outfit-Bold',
    fontSize: 20,
    color: '#111',
    textAlign: 'center',
    marginBottom: 8,
  },
  alertMessage: {
    fontFamily: 'Outfit-Regular',
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
  },
  alertActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    backgroundColor: '#FAFAFA'
  },
  alertButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertButtonPressed: {
    backgroundColor: '#F0F0F0',
  },
  alertButtonBorderLeft: {
    borderLeftWidth: 1,
    borderLeftColor: '#F0F0F0',
  },
  alertButtonStacked: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  alertButtonText: {
    fontFamily: 'Outfit-Medium',
    fontSize: 16,
    color: '#FF4500', // Primary app color
  }
});
