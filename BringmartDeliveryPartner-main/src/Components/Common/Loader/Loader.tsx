import React, { useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    Animated,
    Dimensions,
} from 'react-native';
import { COLORS } from '../../../Constants/constants';

interface ThreeRotatingDotsLoaderProps {
    size?: number;
    color?: string;
    dotColor?: string;
    animationDuration?: number;
}

const ThreeRotatingDotsLoader: React.FC<ThreeRotatingDotsLoaderProps> = ({
    size = 40,
    color = COLORS.primary,
    dotColor = COLORS.white,
    animationDuration = 1000,
}) => {
    const rotationAnim = useRef(new Animated.Value(0)).current;
    const dot1Anim = useRef(new Animated.Value(0)).current;
    const dot2Anim = useRef(new Animated.Value(0)).current;
    const dot3Anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const startAnimation = () => {
            // Main rotation animation
            Animated.loop(
                Animated.timing(rotationAnim, {
                    toValue: 1,
                    duration: animationDuration,
                    useNativeDriver: true,
                })
            ).start();

            // Individual dot animations with staggered timing
            const createDotAnimation = (animValue: Animated.Value, delay: number) => {
                return Animated.loop(
                    Animated.sequence([
                        Animated.delay(delay),
                        Animated.timing(animValue, {
                            toValue: 1,
                            duration: animationDuration / 3,
                            useNativeDriver: true,
                        }),
                        Animated.timing(animValue, {
                            toValue: 0,
                            duration: animationDuration / 3,
                            useNativeDriver: true,
                        }),
                        Animated.delay(animationDuration / 3),
                    ])
                );
            };

            createDotAnimation(dot1Anim, 0).start();
            createDotAnimation(dot2Anim, animationDuration / 6).start();
            createDotAnimation(dot3Anim, animationDuration / 3).start();
        };

        startAnimation();
    }, [rotationAnim, dot1Anim, dot2Anim, dot3Anim, animationDuration]);

    const rotation = rotationAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    const dot1Scale = dot1Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1.2],
    });

    const dot2Scale = dot2Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1.2],
    });

    const dot3Scale = dot3Anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.5, 1.2],
    });

    const dotSize = size / 8;
    const containerSize = size;

    return (
        <View style={[styles.container, { width: containerSize, height: containerSize }]}>
            <Animated.View
                style={[
                    styles.rotatingContainer,
                    {
                        width: containerSize,
                        height: containerSize,
                        transform: [{ rotate: rotation }],
                    },
                ]}
            >
                {/* Dot 1 */}
                <Animated.View
                    style={[
                        styles.dot,
                        {
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: dotColor,
                            top: containerSize / 2 - dotSize / 2,
                            left: containerSize / 2 - dotSize / 2,
                            transform: [
                                { translateY: -containerSize / 3 },
                                { scale: dot1Scale },
                            ],
                        },
                    ]}
                />

                {/* Dot 2 */}
                <Animated.View
                    style={[
                        styles.dot,
                        {
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: dotColor,
                            top: containerSize / 2 - dotSize / 2,
                            left: containerSize / 2 - dotSize / 2,
                            transform: [
                                { translateX: containerSize / 3 * Math.cos(Math.PI / 6) },
                                { translateY: containerSize / 3 * Math.sin(Math.PI / 6) },
                                { scale: dot2Scale },
                            ],
                        },
                    ]}
                />

                {/* Dot 3 */}
                <Animated.View
                    style={[
                        styles.dot,
                        {
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: dotColor,
                            top: containerSize / 2 - dotSize / 2,
                            left: containerSize / 2 - dotSize / 2,
                            transform: [
                                { translateX: -containerSize / 3 * Math.cos(Math.PI / 6) },
                                { translateY: containerSize / 3 * Math.sin(Math.PI / 6) },
                                { scale: dot3Scale },
                            ],
                        },
                    ]}
                />
            </Animated.View>
        </View>
    );
};

// Full screen loader overlay
interface FullScreenLoaderProps {
    visible: boolean;
    backgroundColor?: string;
    size?: number;
    color?: string;
    dotColor?: string;
}

export const FullScreenLoader: React.FC<FullScreenLoaderProps> = ({
    visible,
    backgroundColor = 'rgba(0, 0, 0, 0.5)',
    size = 60,
    color = COLORS.primary,
    dotColor = COLORS.white,
}) => {
    if (!visible) return null;

    return (
        <View style={[styles.fullScreenOverlay, { backgroundColor }]}>
            <View style={styles.loaderContainer}>
                <ThreeRotatingDotsLoader
                    size={size}
                    color={color}
                    dotColor={dotColor}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    rotatingContainer: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        position: 'absolute',
        borderRadius: 50,
    },
    fullScreenOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    loaderContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
});

export default ThreeRotatingDotsLoader;