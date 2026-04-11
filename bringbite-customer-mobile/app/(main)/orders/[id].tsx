import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, StyleSheet } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { mockOrders } from '~/src/data/mockOrders';
import triggerHaptic from '~/src/utils/haptics';

export default function OrderDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    
    // TODO: Fetch from /orders/:id API
    const order = mockOrders.find(o => o.id === id) || mockOrders[0];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity 
                    onPress={() => {
                        triggerHaptic('light');
                        router.back();
                    }} 
                    style={styles.backButton}
                >
                    <ChevronLeft size={24} color="#03081F" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order {order.id}</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Restaurant Info */}
                <View style={styles.restaurantContainer}>
                    <View style={styles.restaurantImageContainer}>
                        {order.image ? (
                            <Image source={{ uri: order.image }} style={styles.restaurantImage} resizeMode="cover" />
                        ) : (
                            <Text style={styles.restaurantImageFallback}>{order.restaurant.charAt(0)}</Text>
                        )}
                    </View>
                    <Text style={styles.restaurantName}>{order.restaurant}</Text>
                    <Text style={styles.statusText}>
                        Status: <Text style={
                            order.status === 'Delivered' ? styles.statusDelivered : 
                            order.status === 'Cancelled' ? styles.statusCancelled : 
                            styles.statusActive
                        }>{order.status}</Text> • {order.date}
                    </Text>
                </View>

                {/* Items */}
                <Text style={styles.sectionTitle}>Items Ordered</Text>
                <View style={styles.itemsContainer}>
                    {order.itemDetails?.map((item, idx) => (
                        <View key={idx} style={styles.itemRow}>
                            <Text style={styles.itemName}>
                                • {item.name} <Text style={styles.itemQuantity}>x{item.quantity}</Text>
                            </Text>
                            <Text style={styles.itemPrice}>₹{item.price}</Text>
                        </View>
                    ))}
                </View>

                {/* Bill Details */}
                <View style={styles.billContainer}>
                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Subtotal</Text>
                        <Text style={styles.billValue}>₹{order.billing?.subtotal}</Text>
                    </View>
                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Delivery fee</Text>
                        <Text style={styles.billValue}>₹{order.billing?.delivery}</Text>
                    </View>
                    <View style={[styles.billRow, { marginBottom: 20 }]}>
                        <Text style={styles.billLabel}>Taxes</Text>
                        <Text style={styles.billValue}>₹{order.billing?.taxes}</Text>
                    </View>
                    
                    <View style={styles.divider} />
                    
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>₹{order.billing?.total}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            {order.status !== 'Active' && (
                <View style={styles.bottomBar}>
                    <TouchableOpacity 
                        style={styles.reorderButton}
                        onPress={() => triggerHaptic('success')}
                    >
                        <Text style={styles.reorderText}>Reorder Items</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF', paddingTop: 56, paddingHorizontal: 16 },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 32 },
    backButton: { marginRight: 12, padding: 8, backgroundColor: '#FFFFFF', borderRadius: 9999, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1, borderWidth: 1, borderColor: '#F3F4F6' },
    headerTitle: { color: '#03081F', fontWeight: '900', fontSize: 20, letterSpacing: -0.5 },
    scrollContent: { paddingBottom: 100 },
    restaurantContainer: { alignItems: 'center', marginBottom: 32 },
    restaurantImageContainer: { width: 80, height: 80, borderRadius: 16, overflow: 'hidden', marginBottom: 16, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
    restaurantImage: { width: '100%', height: '100%' },
    restaurantImageFallback: { fontSize: 24, fontWeight: '900', color: '#9CA3AF' },
    restaurantName: { color: '#03081F', fontWeight: '900', fontSize: 24, textTransform: 'uppercase', letterSpacing: -0.5, marginBottom: 4 },
    statusText: { color: '#6B7280', fontWeight: 'bold', fontSize: 14 },
    statusDelivered: { color: '#16A34A' },
    statusCancelled: { color: '#EF4444' },
    statusActive: { color: '#F97316' },
    sectionTitle: { color: '#9CA3AF', fontWeight: '900', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, marginLeft: 4 },
    itemsContainer: { backgroundColor: '#F9FAFB', borderRadius: 24, padding: 20, marginBottom: 32, borderWidth: 1, borderColor: '#F3F4F6' },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    itemName: { color: '#03081F', fontWeight: '900', fontSize: 14, flex: 1, marginRight: 16 },
    itemQuantity: { color: '#9CA3AF' },
    itemPrice: { color: '#03081F', fontWeight: '900', fontSize: 14 },
    billContainer: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F3F4F6', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1 },
    billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    billLabel: { color: '#6B7280', fontWeight: 'bold', fontSize: 14 },
    billValue: { color: '#03081F', fontWeight: '900', fontSize: 14 },
    divider: { height: 1, backgroundColor: '#E5E7EB', marginBottom: 20, width: '100%' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { color: '#03081F', fontWeight: '900', fontSize: 18 },
    totalValue: { color: '#03081F', fontWeight: '900', fontSize: 24 },
    bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#F3F4F6' },
    reorderButton: { backgroundColor: '#FF6B00', height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, elevation: 4 },
    reorderText: { color: '#FFFFFF', fontWeight: '900', fontSize: 18 }
});
