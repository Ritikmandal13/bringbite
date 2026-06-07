import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_MAP: Record<string, string> = {
    'Mon': 'Monday', 'Tue': 'Tuesday', 'Wed': 'Wednesday', 'Thu': 'Thursday', 
    'Fri': 'Friday', 'Sat': 'Saturday', 'Sun': 'Sunday'
};

interface TiffinMenuScheduleProps {
    selectedDay: string;
    onDaySelect: (day: string) => void;
    menu: any;
}

export const TiffinMenuSchedule: React.FC<TiffinMenuScheduleProps> = ({
    selectedDay,
    onDaySelect,
    menu
}) => {
    return (
        <View>
            <View style={{ position: 'relative', marginBottom: 20 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 32 }}>
                    {DAYS.map(day => (
                        <TouchableOpacity
                            key={day}
                            onPress={() => onDaySelect(day)}
                            style={{
                                backgroundColor: selectedDay === day ? '#E8500A' : '#FFFFFF',
                                paddingHorizontal: 16, paddingVertical: 10,
                                borderRadius: 12, marginRight: 8,
                                borderWidth: selectedDay === day ? 0 : 1, borderColor: '#F0F0F0'
                            }}
                        >
                            <Text style={{ fontSize: 14, fontWeight: '700', color: selectedDay === day ? '#FFFFFF' : '#888888' }}>{day}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                <LinearGradient
                    colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.9)', '#FFFFFF']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 32 }}
                    pointerEvents="none"
                />
            </View>
            
            <View>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E', marginBottom: 12 }}>
                    {DAY_MAP[selectedDay]}'s Schedule
                </Text>
                
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#E8500A' }} />
                            <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E', marginLeft: 8 }}>Lunch</Text>
                        </View>
                        <Text style={{ fontSize: 12, fontWeight: '500', color: '#888888' }}>1:00 PM</Text>
                    </View>

                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {menu[selectedDay]?.lunch ? (
                            menu[selectedDay].lunch.split(',').map((item: string, idx: number) => (
                                <View key={idx} style={{ backgroundColor: '#F5F5F5', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 12 }}>
                                    <Text style={{ fontSize: 11, fontWeight: '600', color: '#1C1C2E' }}>{item.trim()}</Text>
                                </View>
                            ))
                        ) : (
                            <Text style={{ fontSize: 13, color: '#666666' }}>Not Available</Text>
                        )}
                    </View>
                </View>

                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#1C1C2E' }} />
                            <Text style={{ fontSize: 14, fontWeight: '700', color: '#1C1C2E', marginLeft: 8 }}>Dinner</Text>
                        </View>
                        <Text style={{ fontSize: 12, fontWeight: '500', color: '#888888' }}>8:00 PM</Text>
                    </View>

                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                        {menu[selectedDay]?.dinner ? (
                            menu[selectedDay].dinner.split(',').map((item: string, idx: number) => (
                                <View key={idx} style={{ backgroundColor: '#F5F5F5', borderRadius: 100, paddingVertical: 5, paddingHorizontal: 12 }}>
                                    <Text style={{ fontSize: 11, fontWeight: '600', color: '#1C1C2E' }}>{item.trim()}</Text>
                                </View>
                            ))
                        ) : (
                            <Text style={{ fontSize: 13, color: '#666666' }}>Not Available</Text>
                        )}
                    </View>
                </View>
            </View>
        </View>
    );
};
