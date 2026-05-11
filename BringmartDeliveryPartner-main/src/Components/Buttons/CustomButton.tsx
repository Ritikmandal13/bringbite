import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacityProps,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';

interface CustomButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  variant = 'primary',
  size = 'small',
  loading = false,
  leftIcon,
  rightIcon,
  fullWidth = false, 
  style,
  disabled,
  ...props
}) => {
  const { theme, isDark } = useTheme();
  const getButtonStyle = () => {
    const baseStyle: any[] = [styles.button, styles[size]];
    
    if (fullWidth) {
      baseStyle.push(styles.fullWidth);
    }
    
    switch (variant) {
      case 'primary':
        baseStyle.push([styles.primary, { backgroundColor: theme.colors.primary }]);
        break;
      case 'secondary':
        baseStyle.push([styles.secondary, { backgroundColor: theme.colors.secondary }]);
        break;
      case 'outline':
        baseStyle.push([styles.outline, { borderColor: theme.colors.primary }]);
        break;
      case 'ghost':
        baseStyle.push(styles.ghost);
        break;
    }
    
    if (disabled || loading) {
      baseStyle.push([
        styles.disabled,
        { 
          backgroundColor: theme.colors.surfaceVariant,
          borderColor: theme.colors.surfaceVariant
        }
      ]);
    }
    
    return baseStyle;
  };

  const getTextStyle = () => {
    const baseStyle: any[] = [styles.text, styles[`${size}Text`]];
    
    switch (variant) {
      case 'primary':
        baseStyle.push([styles.primaryText, { color: theme.colors.onPrimary }]);
        break;
      case 'secondary':
        baseStyle.push([styles.secondaryText, { color: theme.colors.onSecondary }]);
        break;
      case 'outline':
        baseStyle.push([styles.outlineText, { color: theme.colors.primary }]);
        break;
      case 'ghost':
        baseStyle.push([styles.ghostText, { color: theme.colors.primary }]);
        break;
    }
    
    if (disabled || loading) {
      baseStyle.push([styles.disabledText, { color: theme.colors.onSurfaceVariant }]);
    }
    
    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? theme.colors.onPrimary : theme.colors.primary}
        />
      ) : (
        <>
          {leftIcon && <>{leftIcon}</>}
          <Text style={getTextStyle()}>{title}</Text>
          {rightIcon && <>{rightIcon}</>}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
  },
  
  // Size variants
  small: {
    paddingVertical: verticalScale(10),
    paddingHorizontal: SPACING.lg,
  },
  medium: {
    paddingVertical: verticalScale(14),
    paddingHorizontal: SPACING.xl,
  },
  large: {
    paddingVertical: verticalScale(18),
    paddingHorizontal: SPACING['2xl'],
  },
  
  // Width variants
  fullWidth: {
    width: '100%',
  },
  
  // Color variants
  primary: {
    // backgroundColor will be set dynamically
  },
  secondary: {
    // backgroundColor will be set dynamically
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    // borderColor will be set dynamically
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  
  // Disabled state
  disabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  
  // Text styles
  text: {
    fontWeight: FONTS.weight.semibold,
    textAlign: 'center',
  },
  
  // Text sizes
  smallText: {
    fontSize: moderateScale(14),
  },
  mediumText: {
    fontSize: moderateScale(16),
  },
  largeText: {
    fontSize: moderateScale(18),
  },
  
  // Text colors
  primaryText: {
    // color will be set dynamically
  },
  secondaryText: {
    // color will be set dynamically
  },
  outlineText: {
    // color will be set dynamically
  },
  ghostText: {
    // color will be set dynamically
  },
  disabledText: {
    // color will be set dynamically
  },
});

export default CustomButton;
