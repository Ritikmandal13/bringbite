import React, { createContext, useContext, useState, ReactNode } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

type AlertType = 'success' | 'error' | 'warning' | 'info';

interface AlertOptions {
  title: string;
  message: string;
  type?: AlertType;
  onConfirm?: () => void;
  confirmText?: string;
}

interface AlertContextType {
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlert must be used within an AlertProvider');
  return context;
};

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<AlertOptions>({
    title: '',
    message: '',
    type: 'info',
    confirmText: 'OK'
  });

  const showAlert = (newOptions: AlertOptions) => {
    setOptions({
      type: 'info',
      confirmText: 'OK',
      ...newOptions
    });
    setVisible(true);
  };

  const hideAlert = () => {
    setVisible(false);
    if (options.onConfirm) {
      options.onConfirm();
    }
  };

  const getIcon = () => {
    switch (options.type) {
      case 'success': return <Ionicons name="checkmark-circle" size={50} color={Colors.light.primary} />;
      case 'error': return <Ionicons name="close-circle" size={50} color="#EF4444" />;
      case 'warning': return <Ionicons name="alert-circle" size={50} color="#F59E0B" />;
      case 'info':
      default: return <Ionicons name="information-circle" size={50} color={Colors.light.primary} />;
    }
  };

  const getButtonColor = () => {
    switch (options.type) {
      case 'success': return Colors.light.primary;
      case 'error': return '#EF4444';
      case 'warning': return '#F59E0B';
      case 'info':
      default: return Colors.light.primary;
    }
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.alertBox}>
            <View style={styles.iconContainer}>
              {getIcon()}
            </View>
            <Text style={styles.title}>{options.title}</Text>
            <Text style={styles.message}>{options.message}</Text>
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: getButtonColor() }]} 
              onPress={hideAlert}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>{options.confirmText || 'OK'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </AlertContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  alertBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 24,
  },
  button: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});
