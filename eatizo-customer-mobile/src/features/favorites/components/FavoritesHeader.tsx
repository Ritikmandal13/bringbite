import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft } from "lucide-react-native";

interface FavoritesHeaderProps {
    onBack: () => void;
    title: string;
}

export const FavoritesHeader: React.FC<FavoritesHeaderProps> = ({ onBack, title }) => {
    return (
        <View style={styles.header}>
            <TouchableOpacity 
                onPress={onBack} 
                style={styles.backButton}
            >
                <ChevronLeft size={24} color="#1C1C2E" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{title}</Text>
            <View style={{ width: 40 }} />
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1C1C2E',
    },
});
