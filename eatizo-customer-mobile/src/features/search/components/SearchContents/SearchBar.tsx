import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Animated as RNAnimated, Text } from 'react-native';
import { Search as SearchIcon, Mic, X } from 'lucide-react-native';
import triggerHaptic from '~/src/utils/haptics';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onMicPress: () => void;
  onClear: () => void;
  onSubmit: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
  onPress?: () => void;
}

// Internal AutoTicker for the SearchBar placeholder
const AutoTicker = () => {
    const placeholderItems = ["'pizza'", "'burger'", "'biryani'", "'tiffin meals'", "'desserts'"];
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const fadeAnim = useRef(new RNAnimated.Value(0)).current;

    useEffect(() => {
        const interval = setInterval(() => {
            RNAnimated.timing(fadeAnim, {
                toValue: -14,
                duration: 250,
                useNativeDriver: true
            }).start(() => {
                setPlaceholderIndex(prev => (prev + 1) % placeholderItems.length);
                fadeAnim.setValue(14);
                RNAnimated.spring(fadeAnim, {
                    toValue: 0,
                    damping: 12,
                    useNativeDriver: true
                }).start();
            });
        }, 2200);
        return () => clearInterval(interval);
    }, []);

    const opacity = fadeAnim.interpolate({
        inputRange: [-14, 0, 14],
        outputRange: [0, 1, 0]
    });

    return (
        <RNAnimated.Text style={{ 
            color: '#9BA3AF', 
            fontSize: 14, 
            fontWeight: '700', 
            opacity: opacity,
            transform: [{ translateY: fadeAnim }]
        }}>
            {placeholderItems[placeholderIndex]}
        </RNAnimated.Text>
    );
};

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onMicPress,
  onClear,
  onSubmit,
  editable = true,
  onPress
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Left Side: Search Icon */}
        <View style={styles.iconContainer}>
          <SearchIcon size={20} color="#E8500A" strokeWidth={2.5} />
        </View>

        {/* Middle: Text Input & Animated Placeholder */}
        <TouchableOpacity 
           style={styles.inputWrapper} 
           activeOpacity={onPress ? 0.7 : 1} 
           onPress={onPress}
        >
          {!value && !isFocused && (
            <View style={styles.tickerContainer} pointerEvents="none">
              <Text style={styles.tickerPrefix}>Search for </Text>
              <View style={styles.tickerItemWrapper}>
                <AutoTicker />
              </View>
            </View>
          )}
          <View style={{ flex: 1 }} pointerEvents={editable ? "auto" : "none"}>
              <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder=""
                placeholderTextColor="transparent"
                returnKeyType="search"
                onSubmitEditing={() => onSubmit(value)}
                selectionColor="#FF6B00"
                editable={editable}
              />
          </View>
        </TouchableOpacity>

        {/* Right Side: Mic or Clear Icon */}
        <TouchableOpacity
          onPress={() => {
            triggerHaptic('light');
            if (value.length > 0) {
              onClear();
            } else {
              onMicPress();
            }
          }}
          style={styles.rightIconContainer}
          activeOpacity={0.7}
        >
          {value.length > 0 ? (
            <View style={styles.clearBadge}>
              <X size={12} color="#FFFFFF" strokeWidth={3} />
            </View>
          ) : (
            <Mic size={22} color="#9BA3AF" strokeWidth={2.5} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 0,
    marginBottom: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  iconContainer: {
    paddingLeft: 14,
    paddingRight: 10,
  },
  inputWrapper: {
    flex: 1,
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
  },
  tickerContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    left: 0,
    zIndex: 0,
  },
  tickerPrefix: {
    color: '#9BA3AF',
    fontSize: 14,
    fontWeight: '700',
  },
  tickerItemWrapper: {
    marginLeft: 2,
    overflow: 'hidden',
    height: 20,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C2E',
    zIndex: 1,
    backgroundColor: 'transparent',
  },
  rightIconContainer: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBadge: {
    backgroundColor: '#9BA3AF',
    width: 20, height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
