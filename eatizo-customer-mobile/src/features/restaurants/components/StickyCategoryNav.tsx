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
        <View style={{ 
            backgroundColor: '#FFFFFF', 
            borderBottomWidth: 1, 
            borderBottomColor: '#F1F5F9', 
            paddingVertical: 12, 
            zIndex: 10,
        }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
                {tabs.map((tab) => {
                    const isActive = activeTab === tab;
                    const count = filteredMenu[tab]?.length || 0;
                    return (
                        <TouchableOpacity 
                            key={tab} 
                            onPress={() => onTabPress(tab)} 
                            activeOpacity={0.7}
                            style={{ 
                                flexDirection: 'row', alignItems: 'center', 
                                backgroundColor: isActive ? '#FFF5F0' : '#F8FAFC', 
                                borderWidth: 1.5,
                                borderColor: isActive ? '#E8500A' : 'transparent',
                                borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, gap: 8 
                            }}
                        >
                            <Text style={{ 
                                fontSize: 13, 
                                fontWeight: isActive ? '800' : '600', 
                                color: isActive ? '#E8500A' : '#64748B',
                                letterSpacing: 0.2
                            }}>
                                {tab}
                            </Text>
                            {count > 0 && (
                                <View style={{ 
                                    backgroundColor: isActive ? '#E8500A' : '#E2E8F0', 
                                    borderRadius: 6, minWidth: 20, height: 20, 
                                    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 
                                }}>
                                    <Text style={{ fontSize: 10, fontWeight: '800', color: isActive ? '#FFFFFF' : '#64748B' }}>
                                        {count}
                                    </Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};
