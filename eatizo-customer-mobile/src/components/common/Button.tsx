import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';

export const Button = ({ 
  children, 
  onPress, 
  variant = 'primary', 
  size = 'md', 
  style = {},
  disabled = false 
}) => {
  return (
    <TouchableOpacity 
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      style={[
        styles.baseButton,
        styles[`${variant}Variant`],
        styles[`${size}Size`],
        disabled && styles.disabled,
        style
      ]}
    >
      <Text style={[
        styles.baseText,
        styles[`${variant}Text`]
      ]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  
  // Variants
  primaryVariant: {
    backgroundColor: '#FF8A00',
  },
  secondaryVariant: {
    backgroundColor: '#FFF7ED', // orange-50
    borderWidth: 1,
    borderColor: '#FFEDD5', // orange-100
  },
  outlineVariant: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#FF8A00',
  },
  ghostVariant: {
    backgroundColor: 'transparent',
  },

  // Text Variants
  baseText: {
    fontWeight: 'bold',
    letterSpacing: -0.5, // tracking-tight
    fontSize: 15,
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#FF8A00',
  },
  outlineText: {
    color: '#FF8A00',
  },
  ghostText: {
    color: '#FF8A00',
  },

  // Sizes
  smSize: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  mdSize: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  lgSize: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16, // 2xl
  },
});
