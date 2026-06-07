import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Menu, X, UtensilsCrossed } from 'lucide-react-native';
import triggerHaptic from '~/src/utils/haptics';

const { width, height } = Dimensions.get('window');

interface FloatingMenuProps {
  categories: string[];
  activeCategory: string;
  onCategorySelect: (category: string) => void;
  isVisible: boolean;
  bottomOffset?: number;
}

const FloatingMenu = ({ 
  categories, 
  activeCategory, 
  onCategorySelect, 
  isVisible,
  bottomOffset = 30 
}: FloatingMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const animation = useSharedValue(0);

  const toggleMenu = () => {
    triggerHaptic('medium');
    if (isOpen) {
      animation.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
      setIsOpen(false);
    } else {
      setIsOpen(true);
      animation.value = withSpring(1, { damping: 14, stiffness: 150, mass: 0.5 });
    }
  };

  const closeMenu = () => {
    setIsOpen(false);
    animation.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
  };

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(animation.value, [0, 1], [1, 0.9]) }, 
      { rotate: `${interpolate(animation.value, [0, 1], [0, 90])}deg` }
    ],
    width: interpolate(animation.value, [0, 1], [115, 52]),
    minWidth: interpolate(animation.value, [0, 1], [115, 52]),
    paddingHorizontal: interpolate(animation.value, [0, 1], [16, 0]),
  } as any));

  const menuStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animation.value, [0, 0.2, 1], [0, 1, 1]),
    transform: [
      { scale: interpolate(animation.value, [0, 1], [0.8, 1]) }, 
      { translateY: interpolate(animation.value, [0, 1], [100, 0]) }
    ],
    display: animation.value === 0 ? 'none' : 'flex'
  } as any));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: interpolate(animation.value, [0, 1], [0, 1]),
    display: animation.value === 0 ? 'none' : 'flex'
  } as any));

  const animatedFabStyle = useAnimatedStyle(() => ({
    bottom: withTiming(bottomOffset, { duration: 300 })
  } as any));

  const animatedMenuStyle = useAnimatedStyle(() => ({
    bottom: withTiming(bottomOffset + 70, { duration: 300 })
  } as any));

  if (!isVisible && !isOpen) return null;

  return (
    <>
      {/* Overlay Background */}
      <Animated.View style={[styles.overlay, overlayStyle]}>
        <Pressable style={styles.flexFill} onPress={closeMenu} />
      </Animated.View>

      {/* Menu Panel */}
      <Animated.View style={[styles.menuContainer, menuStyle, animatedMenuStyle]}>
        <View style={styles.menuContent}>
          <Text style={styles.menuHeader}>Menu Categories</Text>
          <View style={styles.categoriesList}>
            {categories.map((cat, index) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryItem,
                  activeCategory === cat && styles.activeCategoryItem,
                ]}
                onPress={() => {
                  triggerHaptic('light');
                  onCategorySelect(cat);
                  closeMenu();
                }}
              >
                <Text
                  style={[
                    styles.categoryText,
                    activeCategory === cat && styles.activeCategoryText,
                  ]}
                >
                  {cat}
                </Text>
                <Text style={styles.itemCount}>{/* Could add count here if needed */}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Animated.View>

      {/* Floating Button */}
      <Animated.View style={[styles.fabContainer, buttonStyle, animatedFabStyle]}>
        <TouchableOpacity
          style={styles.fab}
          onPress={toggleMenu}
          activeOpacity={0.8}
        >
          {isOpen ? (
            <X color="#FFFFFF" size={24} />
          ) : (
            <View style={styles.fabContent}>
              <UtensilsCrossed color="#FFFFFF" size={18} />
              <Text style={styles.fabText}>MENU</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  flexFill: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 1990,
  },
  fabContainer: {
    position: 'absolute',
    right: 20,
    zIndex: 2000,
  },
  fab: {
    backgroundColor: '#E8500A',
    paddingVertical: 12,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  menuContainer: {
    position: 'absolute',
    right: 20,
    width: width * 0.7,
    maxWidth: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    zIndex: 1999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
      },
      android: {
        elevation: 15,
      },
    }),
  },
  menuContent: {
    padding: 16,
  },
  menuHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  categoriesList: {
    gap: 4,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  activeCategoryItem: {
    backgroundColor: '#FFF7ED',
  },
  categoryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C2E',
  },
  activeCategoryText: {
    color: '#E8500A',
    fontWeight: '700',
  },
  itemCount: {
    fontSize: 12,
    color: '#94A3B8',
  },
});

export default FloatingMenu;
