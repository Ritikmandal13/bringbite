import React from 'react';
import { View, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface TiffinBottomActionProps {
    disabled: boolean;
    onPress: () => void;
    bgInterpolate: any;
    textInterpolate: any;
    showOverlay: boolean;
}

export const TiffinBottomAction: React.FC<TiffinBottomActionProps> = ({
    disabled,
    onPress,
    bgInterpolate,
    textInterpolate,
    showOverlay
}) => {
    return (
        <View style={{ 
            position: 'absolute', 
            bottom: showOverlay ? 80 : 0, 
            left: 0, right: 0, 
            padding: 16, paddingTop: 12, 
            backgroundColor: '#FFFFFF', 
            borderTopWidth: 1, 
            borderTopColor: '#F0F0F0' 
        }}>
            <SafeAreaView edges={['bottom']} style={{ margin: 0, padding: 0 }}>
                <TouchableOpacity 
                    disabled={disabled}
                    activeOpacity={0.8}
                    onPress={onPress}
                >
                    <Animated.View style={{ backgroundColor: bgInterpolate, paddingVertical: 16, borderRadius: 16, alignItems: 'center' }}>
                        <Animated.Text style={{ fontSize: 16, fontWeight: '800', color: textInterpolate }}>
                            Continue Setup →
                        </Animated.Text>
                    </Animated.View>
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    );
};
