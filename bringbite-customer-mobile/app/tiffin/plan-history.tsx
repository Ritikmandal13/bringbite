import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Package, CheckCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import triggerHaptic from '../../src/utils/haptics';

const THEME = { orange: '#E8500A', navy: '#1C1C2E', gray: '#888888', border: '#F0F0F0', bg: '#F8F9FA' };

const MOCK_HISTORY = [
  { id: 1, provider: "Mom's Kitchen Tiffin", plan: "15 Days Basic", date: "Jan 10 - Jan 25, 2024", price: "₹1,200", status: "Completed" },
  { id: 2, provider: "Sai Bhojanalaya", plan: "7 Days Trial", date: "Jan 1 - Jan 8, 2024", price: "₹650", status: "Completed" },
  { id: 3, provider: "Fit & Fresh Meals", plan: "30 Days Premium", date: "Dec 1 - Dec 30, 2023", price: "₹3,400", status: "Completed" }
];

export default function PlanHistoryScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: THEME.border }}>
               <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={20} color={THEME.navy} strokeWidth={2.5} />
               </TouchableOpacity>
               <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800', color: THEME.navy, marginRight: 36 }}>Plan History</Text>
            </View>

            <ScrollView contentContainerStyle={{ padding: 24 }}>
                {MOCK_HISTORY.map(item => (
                    <TouchableOpacity 
                        key={item.id} 
                        activeOpacity={0.9} 
                        onPress={() => triggerHaptic('light')} 
                        style={{ backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: THEME.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center' }}>
                                <Package size={20} color={THEME.orange} />
                            </View>
                            <View style={{ marginLeft: 14, flex: 1 }}>
                                <Text style={{ fontSize: 15, fontWeight: '800', color: THEME.navy }} numberOfLines={1}>{item.provider}</Text>
                                <Text style={{ fontSize: 12, color: THEME.gray, marginTop: 2 }}>{item.plan} • {item.price}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                                     <CheckCircle size={12} color="#10B981" />
                                     <Text style={{ fontSize: 11, color: '#10B981', fontWeight: '700', marginLeft: 4 }}>{item.status}</Text>
                                     <Text style={{ fontSize: 11, color: THEME.gray, marginLeft: 8 }}>{item.date}</Text>
                                </View>
                            </View>
                        </View>
                        <ChevronRight size={16} color="#D1D5DB" />
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
}
