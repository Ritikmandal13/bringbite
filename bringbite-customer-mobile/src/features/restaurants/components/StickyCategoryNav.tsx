import React from 'react';
import { View, ScrollView, TouchableOpacity, Text } from 'react-native';

interface StickyCategoryNavProps {
    tabs: string[];
    activeTab: string;
    onTabPress: (tab: string) => void;
    filteredMenu: any;
}

export const StickyCategoryNav: React.FC<StickyCategoryNavProps> = ({
    tabs,
    activeTab,
    onTabPress,
    filteredMenu
}) => {
    return (
        <View style={{ backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F0F0F0', paddingVertical: 10, zIndex: 9 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
                {tabs.map((tab) => {
                    const isActive = activeTab === tab;
                    const count = filteredMenu[tab]?.length || 0;
                    return (
                        <TouchableOpacity 
                            key={tab} 
                            onPress={() => onTabPress(tab)} 
                            activeOpacity={0.8}
                            style={{ 
                                flexDirection: 'row', alignItems: 'center', 
                                backgroundColor: isActive ? '#E8500A' : '#F5F5F5', 
                                borderRadius: 100, paddingHorizontal: 14, paddingVertical: 8, gap: 6 
                            }}
                        >
                            <Text style={{ fontSize: 13, fontWeight: '700', color: isActive ? '#FFFFFF' : '#555555' }}>
                                {tab}
                            </Text>
                            <View style={{ 
                                backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#E8E8E8', 
                                borderRadius: 10, minWidth: 20, height: 20, 
                                alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 
                            }}>
                                <Text style={{ fontSize: 11, fontWeight: '800', color: isActive ? '#FFFFFF' : '#888888' }}>{count}</Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};
