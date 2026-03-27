import { View, TextInput } from 'react-native';
import { Search } from 'lucide-react-native';

export const Input = ({ 
  placeholder, 
  value, 
  onChangeText, 
  icon: Icon = Search,
  className = '',
  ...props 
}) => {
  return (
    <View className={`relative flex-row items-center bg-white border border-gray-200 rounded-2xl px-4 shadow-[0_8px_30px_rgba(0,0,0,0.06)] ${className}`}>
      {Icon && <Icon size={20} className="text-primary mr-3" />}
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#9CA3AF"
        className="flex-1 py-4 text-dark font-bold text-[15px]"
        {...props}
      />
    </View>
  );
};
