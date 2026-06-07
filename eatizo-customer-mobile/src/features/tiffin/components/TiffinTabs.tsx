import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface TiffinTabsProps {
    activeTab: 'Plans' | 'Menu';
    onTabChange: (tab: 'Plans' | 'Menu') => void;
}

export const TiffinTabs: React.FC<TiffinTabsProps> = ({ activeTab, onTabChange }) => {
    return (
        <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 20, zIndex: 5, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
            <View style={{ flexDirection: 'row', gap: 16 }}>
                <TouchableOpacity onPress={() => onTabChange('Plans')} style={{ paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: activeTab === 'Plans' ? '#E8500A' : 'transparent' }}>
                    <Text style={{ fontSize: 16, fontWeight: activeTab === 'Plans' ? '800' : '600', color: activeTab === 'Plans' ? '#E8500A' : '#888888' }}>Plans & Pricing</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onTabChange('Menu')} style={{ paddingBottom: 8, borderBottomWidth: 2, borderBottomColor: activeTab === 'Menu' ? '#E8500A' : 'transparent' }}>
                    <Text style={{ fontSize: 16, fontWeight: activeTab === 'Menu' ? '800' : '600', color: activeTab === 'Menu' ? '#E8500A' : '#888888' }}>7-Day Menu</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};
