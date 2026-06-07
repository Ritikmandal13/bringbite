import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Coffee, Clock, Calendar, PauseCircle, ChevronRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '~/src/store/store';
import { fetchActiveSubscriptionsThunk } from '~/src/store/slices/tiffinSlice';
import triggerHaptic from '~/src/utils/haptics';
import { LinearGradient } from 'expo-linear-gradient';

const THEME = { orange: '#E8500A', navy: '#1C1C2E', gray: '#888888', border: '#F0F0F0', bg: '#F8F9FA' };

const MOCK_ACTIVE_PLANS = [
  {
    id: 1,
    provider: "Mom's Kitchen Tiffin",
    plan: "15 Days Basic",
    timing: "Lunch Only",
    daysTotal: 15,
    daysLeft: 8,
    nextDelivery: "Today, 1:20 PM",
    status: "Arriving Soon"
  },
  {
    id: 2,
    provider: "Fit & Fresh Meals",
    plan: "30 Days Premium",
    timing: "Lunch & Dinner",
    daysTotal: 30,
    daysLeft: 22,
    nextDelivery: "Today, 7:45 PM",
    status: "Delivered"
  }
];

export default function ActivePlansScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { subscriptions, loading } = useSelector((state: RootState) => state.tiffin);

    useEffect(() => {
        dispatch(fetchActiveSubscriptionsThunk() as any);
    }, [dispatch]);

    const ActiveCard = ({ plan }) => {
        const progress = plan.daysLeft / plan.daysTotal;
        const width = Dimensions.get('window').width - 48;

        return (
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 16, elevation: 4, borderWidth: 1, borderColor: THEME.border }}>
                {/* Provider info */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View>
                        <Text style={{ fontSize: 18, fontWeight: '800', color: THEME.navy }}>{plan.provider}</Text>
                        <Text style={{ fontSize: 13, color: THEME.orange, fontWeight: '700', marginTop: 2 }}>{plan.plan}</Text>
                    </View>
                    <View style={{ backgroundColor: '#FFF3EE', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 }}>
                         <Text style={{ fontSize: 11, color: THEME.orange, fontWeight: '800' }}>{plan.status}</Text>
                    </View>
                </View>

                {/* Tracking Progress */}
                <View style={{ marginTop: 20 }}>
                     <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#666666' }}>Plan Progress</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: THEME.navy }}>{plan.daysTotal - plan.daysLeft}/{plan.daysTotal} Days</Text>
                     </View>
                     <View style={{ height: 8, backgroundColor: '#FFF3EE', borderRadius: 4, overflow: 'hidden' }}>
                          <LinearGradient 
                             colors={[THEME.orange, '#FF8A00']} 
                             start={{x:0, y:0}} end={{x:1, y:0}} 
                             style={{ height: '100%', width: `${((plan.daysTotal - plan.daysLeft) / plan.daysTotal) * 100}%`, borderRadius: 4 }} 
                          />
                     </View>
                     <Text style={{ fontSize: 11, color: THEME.gray, marginTop: 6, fontWeight: '600' }}>🔥 {plan.daysLeft} days remaining on subscription</Text>
                </View>

                <View style={{ height: 1, backgroundColor: '#F5F5F5', marginVertical: 18 }} />

                {/* Details Footer */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                         <Clock size={14} color={THEME.gray} />
                         <Text style={{ fontSize: 12, color: THEME.gray, marginLeft: 6 }}>{plan.timing}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                         <Coffee size={14} color={THEME.gray} />
                         <Text style={{ fontSize: 12, color: THEME.gray, marginLeft: 6 }}>{plan.nextDelivery}</Text>
                    </View>
                </View>

                {/* Action Row */}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
                     <TouchableOpacity onPress={() => triggerHaptic('light')} style={{ flex: 1, height: 40, borderRadius: 10, borderWidth: 1, borderColor: THEME.orange, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
                         <PauseCircle size={15} color={THEME.orange} />
                         <Text style={{ marginLeft: 6, fontSize: 13, fontWeight: '700', color: THEME.orange }}>Pause Plan</Text>
                     </TouchableOpacity>
                     <TouchableOpacity onPress={() => triggerHaptic('light')} style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: THEME.orange, alignItems: 'center', justifyContent: 'center' }}>
                         <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>View Menu</Text>
                     </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: THEME.bg }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: THEME.border }}>
               <TouchableOpacity onPress={() => router.back()} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={20} color={THEME.navy} strokeWidth={2.5} />
               </TouchableOpacity>
               <Text style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '800', color: THEME.navy, marginRight: 36 }}>My Active Plans</Text>
            </View>

            <ScrollView contentContainerStyle={{ padding: 24 }}>
                {subscriptions && subscriptions.length > 0 ? (
                    subscriptions.map(plan => <ActiveCard key={plan.id} plan={plan} />)
                ) : (
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
                        <Text style={{ fontSize: 16, color: THEME.gray, fontWeight: '600' }}>
                            {loading ? 'Loading your plans...' : 'No active tiffin plans found'}
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
