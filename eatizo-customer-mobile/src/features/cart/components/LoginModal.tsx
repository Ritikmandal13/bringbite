import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Lock } from 'lucide-react-native';

interface LoginModalProps {
    visible: boolean;
    onClose: () => void;
    onLogin: () => void;
    insets: any;
}

export const LoginModal: React.FC<LoginModalProps> = ({ visible, onClose, onLogin, insets }) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <TouchableOpacity 
                style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }} 
                activeOpacity={1} 
                onPress={onClose}
            >
                <TouchableOpacity 
                    activeOpacity={1} 
                    style={{ 
                        backgroundColor: '#FFFFFF', 
                        borderTopLeftRadius: 32, 
                        borderTopRightRadius: 32,
                        padding: 24,
                        paddingBottom: Math.max(insets.bottom + 24, 40)
                    }}
                >
                    <View style={{ alignItems: 'center', marginBottom: 20 }}>
                        <View style={{ width: 48, height: 5, backgroundColor: '#E5E7EB', borderRadius: 3, marginBottom: 24 }} />
                        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                            <Lock size={28} color="#E8500A" strokeWidth={2.5} />
                        </View>
                        <Text style={{ fontSize: 22, fontWeight: '800', color: '#1C1C2E', marginBottom: 10 }}>Login to Place Your Order</Text>
                        <Text style={{ fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 }}>
                            Your cart items are saved! Login quickly with your mobile number to complete your order.
                        </Text>
                    </View>
                    
                    <TouchableOpacity 
                        onPress={onLogin}
                        activeOpacity={0.9}
                        style={{ backgroundColor: '#E8500A', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#E8500A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 }}
                    >
                        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>Login with Mobile</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        onPress={onClose}
                        style={{ height: 48, alignItems: 'center', justifyContent: 'center' }}
                    >
                        <Text style={{ color: '#6B7280', fontSize: 15, fontWeight: '600' }}>Continue Browsing</Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
};
