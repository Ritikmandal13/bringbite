import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';

interface MenuSearchBarProps {
    searchQuery: string;
    onSearchChange: (text: string) => void;
    onClear: () => void;
    placeholder: string;
}

export const MenuSearchBar: React.FC<MenuSearchBarProps> = ({
    searchQuery,
    onSearchChange,
    onClear,
    placeholder
}) => {
    return (
        <View style={{ paddingHorizontal: 16, paddingTop: 16, backgroundColor: '#FFFFFF' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', height: 44, borderRadius: 12, paddingHorizontal: 12 }}>
                <Search size={16} color="#888888" />
                <TextInput
                    placeholder={placeholder}
                    placeholderTextColor="#888888"
                    value={searchQuery}
                    onChangeText={onSearchChange}
                    style={{ flex: 1, fontSize: 14, color: '#1C1C2E', marginLeft: 8, padding: 0 }}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={onClear}>
                        <X size={16} color="#888888" />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};
