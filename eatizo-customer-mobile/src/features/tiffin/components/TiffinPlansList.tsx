import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Check } from 'lucide-react-native';

interface TiffinPlansListProps {
    plans: any[];
    selectedPlan: string | null;
    onSelectPlan: (id: string) => void;
}

export const TiffinPlansList: React.FC<TiffinPlansListProps> = ({
    plans,
    selectedPlan,
    onSelectPlan
}) => {
    return (
        <View>
            {plans.map((plan: any) => (
                <TouchableOpacity 
                    key={plan.id}
                    onPress={() => onSelectPlan(plan.id)}
                    activeOpacity={0.9}
                    style={{ 
                        backgroundColor: selectedPlan === plan.id ? '#FFF3EE' : '#FFFFFF', 
                        borderRadius: 16, padding: 16, marginBottom: 16, 
                        marginTop: plan.popular ? 10 : 0, 
                        borderWidth: selectedPlan === plan.id ? 2 : 1, 
                        borderColor: selectedPlan === plan.id ? '#E8500A' : '#EEEEEE' 
                    }}
                >
                    {selectedPlan === plan.id && (
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#E8500A', borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
                    )}
                    {plan.popular && (
                        <View style={{ position: 'absolute', top: -10, left: 16, backgroundColor: '#E8500A', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: '#FFFFFF', textTransform: 'uppercase' }}>Most Popular</Text>
                        </View>
                    )}
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View style={{ flex: 1, paddingLeft: selectedPlan === plan.id ? 8 : 0 }}>
                            <Text style={{ fontSize: 16, fontWeight: '800', color: '#1C1C2E' }}>{plan.name}</Text>
                            <Text style={{ fontSize: 12, color: '#888888', marginTop: 4 }}>{plan.tagline}</Text>
                            
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 }}>
                                <Text style={{ fontSize: 11, color: '#888888' }}>All 7 days</Text>
                                <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CCCCCC' }} />
                                <Text style={{ fontSize: 11, color: '#888888' }}>Lunch + Dinner</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ alignItems: 'flex-end', marginRight: selectedPlan === plan.id ? 10 : 0 }}>
                                <Text style={{ fontSize: 18, fontWeight: '800', color: selectedPlan === plan.id ? '#E8500A' : '#1C1C2E' }}>₹{plan.pricePerMeal}</Text>
                                <Text style={{ fontSize: 11, color: '#888888' }}>/ meal</Text>
                            </View>
                            {selectedPlan === plan.id && (
                                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}>
                                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                                </View>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>
            ))}
        </View>
    );
};
