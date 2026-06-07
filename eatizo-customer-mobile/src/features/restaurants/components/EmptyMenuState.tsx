import React from 'react';
import { View, Text } from 'react-native';
import { AlertCircle } from 'lucide-react-native';

interface EmptyMenuStateProps {
    searchQuery: string;
}

export const EmptyMenuState: React.FC<EmptyMenuStateProps> = ({ searchQuery }) => {
    return (
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60 }}>
            <AlertCircle size={40} color="#BBBBBB" />
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#1C1C2E', marginTop: 12 }}>No dishes found for "{searchQuery}"</Text>
            <Text style={{ fontSize: 13, color: '#888888', marginTop: 4 }}>Try a different keyword</Text>
        </View>
    );
};
