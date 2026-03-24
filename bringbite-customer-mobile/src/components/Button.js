import { TouchableOpacity, Text, View } from 'react-native';

export const Button = ({ 
  children, 
  onPress, 
  variant = 'primary', 
  size = 'md', 
  className = '',
  disabled = false 
}) => {
  const variants = {
    primary: 'bg-primary',
    secondary: 'bg-orange-50 border border-orange-100',
    outline: 'border border-primary',
    ghost: 'bg-transparent',
  };

  const textVariants = {
    primary: 'text-white',
    secondary: 'text-primary',
    outline: 'text-primary',
    ghost: 'text-primary',
  };

  const sizes = {
    sm: 'px-4 py-2 rounded-lg',
    md: 'px-6 py-3 rounded-xl',
    lg: 'px-8 py-4 rounded-2xl',
  };

  return (
    <TouchableOpacity 
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      className={`${variants[variant]} ${sizes[size]} items-center justify-center ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <Text className={`${textVariants[variant]} font-bold tracking-tight text-[15px]`}>
        {children}
      </Text>
    </TouchableOpacity>
  );
};
