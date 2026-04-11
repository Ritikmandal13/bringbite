import { View, TextInput, StyleSheet } from 'react-native';
import { Search } from 'lucide-react-native';

export const Input = ({ 
  placeholder, 
  value, 
  onChangeText, 
  icon: Icon = Search,
  style: customStyle = {},
  ...props 
}) => {
  return (
    <View style={[styles.container, customStyle]}>
      {Icon && <Icon size={20} color="#FF8A00" style={{ marginRight: 12 }} />}
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#9CA3AF"
        style={styles.input}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 30,
    elevation: 2,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    color: '#03081F',
    fontWeight: '700',
    fontSize: 15,
  },
});
