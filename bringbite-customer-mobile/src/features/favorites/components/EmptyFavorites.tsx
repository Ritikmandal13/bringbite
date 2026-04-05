import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface EmptyFavoritesProps {
    onBrowse: () => void;
}

export const EmptyFavorites: React.FC<EmptyFavoritesProps> = ({ onBrowse }) => {
    return (
        <View style={styles.content}>
            <View style={styles.emojiContainer}>
                <Text style={styles.emoji}>❤️</Text>
            </View>
            <Text style={styles.title}>No Favorites Yet</Text>
            <Text style={styles.subtitle}>You haven't saved any restaurants to your favorites. Start browsing to find your new go-to spots!</Text>
            
            <TouchableOpacity 
                style={styles.ctaButton}
                activeOpacity={0.8}
                onPress={onBrowse}
            >
                <Text style={styles.ctaText}>Browse Restaurants</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 30,
    },
    emojiContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#FFF4ED',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    emoji: {
        fontSize: 64,
    },
    title: {
        fontSize: 22,
        fontWeight: '900',
        color: '#111827',
        marginBottom: 10,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
    },
    ctaButton: {
        backgroundColor: '#E8500A',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 16,
        shadowColor: '#E8500A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    ctaText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800',
    }
});
