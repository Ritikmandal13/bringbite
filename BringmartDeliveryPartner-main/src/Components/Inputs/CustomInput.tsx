import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { TYPOGRAPHY, COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';

interface CustomInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerStyle?: any;
  inputStyle?: any;
}

const CustomInput: React.FC<CustomInputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  inputStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const { theme, isDark } = useTheme();

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, { color: theme.colors.onSurfaceVariant }]}>{label}</Text>}
      
      <View style={[
        styles.inputContainer,
        { backgroundColor: isDark ? theme.colors.surface : COLORS.lightBlue },
        { borderColor: isDark ? theme.colors.outline : COLORS.gray200 },
        error && [
          styles.inputContainerError,
          { backgroundColor: isDark ? '#2D1B1B' : '#FEF2F2' }
        ],
        inputStyle
      ]}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {leftIcon}
          </View>
        )}
        
        <TextInput
          style={[styles.input, { color: theme.colors.onSurface }]}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor={isDark ? COLORS.gray400 : COLORS.gray500}
          {...props}
        />
        
        {rightIcon && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),   
    color: COLORS.gray700,
    marginBottom: SPACING.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightBlue,
    borderWidth: 1,
    borderColor: COLORS.gray200,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: verticalScale(8),      
  },
  inputContainerError: {
    borderColor: '#EF4444',
  },
  leftIconContainer: {
    marginRight: SPACING.md,
  },
  rightIconContainer: {
    marginLeft: SPACING.md,
    padding: SPACING.xs,
  },
  input: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),   
    paddingVertical: 0,
    borderRadius: BORDER_RADIUS.md,
  },
  inputWithLeftIcon: {
    marginLeft: 0,
  },
  inputWithRightIcon: {
    marginRight: 0,
  },
  errorText: {
    fontSize: moderateScale(14),
    color: '#EF4444',
    marginTop: SPACING.xs,
    marginLeft: SPACING.sm,
  },
});

export default CustomInput;
