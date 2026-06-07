import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, FlatList, ScrollView, StyleSheet } from "react-native";
import { ShoppingBag, ChevronLeft, Package, UtensilsCrossed } from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "~/src/store/store";
import { fetchOrdersThunk } from "~/src/store/slices/userSlice";
import triggerHaptic from "~/src/utils/haptics";

const OrderCard = ({ order, onPress }: { order: any, onPress: () => void }) => {
    // Generate truncated preview text e.g., "Dal Makhani x1, Naan..."
    const preview = order.itemDetails?.map((i: any) => `${i.name} x${i.quantity}`).join(', ') || '';
    const truncatedPreview = preview.length > 35 ? preview.substring(0, 35) + '...' : preview;

    // Status configuration
    const isDelivered = order.status === 'Delivered';
    const isCancelled = order.status === 'Cancelled';
    const isActive = order.status === 'Active';

    return (
        <TouchableOpacity 
          onPress={() => { triggerHaptic('light'); onPress(); }} 
          activeOpacity={0.9} 
          style={styles.cardContainer}
        >
            <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                    <View style={styles.imageContainer}>
                        {order.image ? (
                            <Image source={{ uri: order.image }} style={styles.image} resizeMode="cover" />
                        ) : (
                            <Text style={styles.imageFallback}>{order.restaurant.charAt(0)}</Text>
                        )}
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={styles.restaurantName} numberOfLines={1}>{order.restaurant}</Text>
                        
                        <View style={styles.metaRow}>
                            <Text style={styles.metaText}>#{order.id}</Text>
                            <View style={styles.metaDot} />
                            <Text style={styles.metaText}>{order.date}</Text>
                        </View>
                        
                        {truncatedPreview ? (
                            <Text style={styles.previewText} numberOfLines={1}>{truncatedPreview}</Text>
                        ) : null}
                    </View>
                </View>
                
                <View style={[styles.statusBadge, isDelivered ? styles.statusBadgeDelivered : isCancelled ? styles.statusBadgeCancelled : styles.statusBadgeActive]}>
                    <View style={[styles.statusDot, isDelivered ? styles.statusDotDelivered : isCancelled ? styles.statusDotCancelled : styles.statusDotActive]} />
                    <Text style={[styles.statusText, isDelivered ? styles.statusTextDelivered : isCancelled ? styles.statusTextCancelled : styles.statusTextActive]}>
                        {order.status}
                    </Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <View style={styles.footerInfo}>
                    <Text style={styles.itemsCount}>{order.items} Items</Text>
                    <View style={styles.metaDot} />
                    <Text style={styles.totalPrice}>₹{order.total}</Text>
                </View>
                
                {isDelivered && (
                    <TouchableOpacity 
                      style={styles.reorderButton} 
                      onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}
                    >
                        <Text style={styles.reorderButtonText}>Reorder</Text>
                    </TouchableOpacity>
                )}
                {isCancelled && (
                    <TouchableOpacity 
                      style={styles.reorderButtonOutline} 
                      onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}
                    >
                        <Text style={styles.reorderButtonOutlineText}>Reorder</Text>
                    </TouchableOpacity>
                )}
                {isActive && (
                    <TouchableOpacity onPress={(e) => { e.stopPropagation(); triggerHaptic('light'); }}>
                         <Text style={styles.trackOrderText}>Track Order →</Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default function OrdersScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { orders, loading } = useSelector((state: RootState) => state.user);
    const { subscribed } = useLocalSearchParams();
    
    useEffect(() => {
        dispatch(fetchOrdersThunk() as any);
    }, [dispatch]);

    const [activeFilter, setActiveFilter] = useState('All');
    const filters = ['All', 'Active', 'Delivered', 'Cancelled'];

    const filteredOrders = orders.filter(order => {
        if (activeFilter === 'All') return true;
        return order.status === activeFilter;
    });

    const activeTiffin = subscribed ? {
         provider: "Mom's Kitchen Tiffin",
         plan: "15 Days Basic",
         remaining: 14,
         nextMeal: "Lunch (1:00 PM)",
         nextMenu: "Aloo Gobi, Dal Tadka, 4 Roti, Salad"
    } : null;

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            {/* Header Lock */}
            <View style={styles.screenHeader}>
                <TouchableOpacity onPress={() => { triggerHaptic('light'); router.back(); }} style={styles.backButton}>
                   <ChevronLeft size={24} color="#03081F" />
                </TouchableOpacity>
                <Text style={styles.screenTitle}>My Orders</Text>
            </View>

            {/* Scrolling Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
                {filters.map(filter => (
                   <TouchableOpacity 
                     key={filter} 
                     onPress={() => {
                       triggerHaptic('light');
                       setActiveFilter(filter);
                     }}
                     style={[styles.filterPill, activeFilter === filter ? styles.filterPillActive : styles.filterPillInactive]}
                   >
                     <Text style={[styles.filterPillText, activeFilter === filter ? styles.filterPillTextActive : styles.filterPillTextInactive]}>
                        {filter}
                     </Text>
                   </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Active Tiffins Block */}
            {activeTiffin && activeFilter === 'All' && (
               <View style={styles.tiffinBlock}>
                  <Text style={styles.sectionTitle}>Subscriptions</Text>
                  <View style={styles.tiffinContainer}>
                     <View style={styles.tiffinHeader}>
                        <View>
                           <Text style={styles.tiffinProvider}>{activeTiffin.provider}</Text>
                           <Text style={styles.tiffinPlan}>{activeTiffin.plan}</Text>
                        </View>
                        <View style={styles.tiffinBadge}>
                           <Text style={styles.tiffinBadgeText}>{activeTiffin.remaining} Days Left</Text>
                        </View>
                     </View>
                     
                     <View style={styles.tiffinContent}>
                        <View style={styles.tiffinIconContainer}>
                           <UtensilsCrossed size={18} color="#E8500A" />
                        </View>
                        <View style={styles.tiffinDetails}>
                           <Text style={styles.tiffinMeal}>Upcoming • {activeTiffin.nextMeal}</Text>
                           <Text style={styles.tiffinMenu}>{activeTiffin.nextMenu}</Text>
                           <View style={styles.tiffinActions}>
                               <TouchableOpacity onPress={() => triggerHaptic('medium')} style={styles.skipButton}>
                                  <Text style={styles.skipButtonText}>Skip Meal</Text>
                               </TouchableOpacity>
                               <TouchableOpacity onPress={() => triggerHaptic('light')} style={styles.manageButton}>
                                  <Text style={styles.manageButtonText}>Manage</Text>
                               </TouchableOpacity>
                           </View>
                        </View>
                     </View>
                  </View>
               </View>
            )}
        </View>
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
                <Package size={36} color="#9CA3AF" />
            </View>
            <Text style={styles.emptyTitle}>{loading ? 'Fetching orders...' : 'No orders yet'}</Text>
            <Text style={styles.emptyDescription}>{loading ? 'Please wait a moment' : 'Your past orders will appear here'}</Text>

            <TouchableOpacity 
                style={styles.browseButton}
                onPress={() => { triggerHaptic('selection'); router.push('/(tabs)' as any); }}
            >
                <Text style={styles.browseButtonText}>Browse Restaurants</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <StatusBar style="dark" />
            <FlatList
                data={filteredOrders}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <OrderCard 
                        order={item} 
                        onPress={() => router.push(`/orders/${item.id}` as any)} 
                    />
                )}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 16 },
    listContent: { paddingBottom: 80 },
    
    // Order Card
    cardContainer: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1, borderWidth: 1, borderColor: '#F3F4F6' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    cardInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 },
    imageContainer: { width: 60, height: 60, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#F3F4F6', backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
    image: { width: '100%', height: '100%' },
    imageFallback: { fontWeight: '900', fontSize: 24, color: '#9CA3AF', textTransform: 'uppercase' },
    textContainer: { marginLeft: 14, flex: 1 },
    restaurantName: { color: '#03081F', fontWeight: '900', fontSize: 16, textTransform: 'uppercase', letterSpacing: -0.5 },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginBottom: 6 },
    metaText: { color: '#6B7280', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
    metaDot: { width: 4, height: 4, backgroundColor: '#D1D5DB', borderRadius: 2, marginHorizontal: 6 },
    previewText: { color: '#6B7280', fontSize: 12, fontWeight: '600' },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center' },
    statusBadgeDelivered: { backgroundColor: '#E8F5E9' },
    statusBadgeCancelled: { backgroundColor: '#FFEBEE' },
    statusBadgeActive: { backgroundColor: '#FFF3E0' },
    statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
    statusDotDelivered: { backgroundColor: '#2E7D32' },
    statusDotCancelled: { backgroundColor: '#C62828' },
    statusDotActive: { backgroundColor: '#FF6B00' },
    statusText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
    statusTextDelivered: { color: '#2E7D32' },
    statusTextCancelled: { color: '#C62828' },
    statusTextActive: { color: '#FF6B00' },
    cardFooter: { backgroundColor: 'rgba(249, 250, 251, 0.7)', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#F3F4F6', marginTop: 4 },
    footerInfo: { flexDirection: 'row', alignItems: 'center' },
    itemsCount: { color: '#6B7280', fontWeight: 'bold', fontSize: 12 },
    totalPrice: { color: '#03081F', fontWeight: '900', fontSize: 15 },
    reorderButton: { backgroundColor: '#FF6B00', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
    reorderButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    reorderButtonOutline: { backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#FF6B00' },
    reorderButtonOutlineText: { color: '#FF6B00', fontWeight: '900', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    trackOrderText: { color: '#FF6B00', fontWeight: 'bold', fontSize: 12, paddingRight: 8 },
    
    // Header
    headerContainer: { marginBottom: 16 },
    screenHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    backButton: { marginRight: 12, padding: 8, backgroundColor: '#FFFFFF', borderRadius: 9999, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, borderWidth: 1, borderColor: '#F3F4F6' },
    screenTitle: { color: '#03081F', fontWeight: '900', fontSize: 24, textTransform: 'uppercase', letterSpacing: -1 },
    filtersScroll: { marginBottom: 16 },
    filterPill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 9999, marginRight: 10 },
    filterPillActive: { backgroundColor: '#FF6B00' },
    filterPillInactive: { backgroundColor: '#F3F4F6' },
    filterPillText: { fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 },
    filterPillTextActive: { color: '#FFFFFF' },
    filterPillTextInactive: { color: '#6B7280' },
    
    // Tiffin Block
    tiffinBlock: { marginBottom: 24, marginTop: 8 },
    sectionTitle: { color: '#9CA3AF', fontWeight: '900', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginLeft: 4 },
    tiffinContainer: { backgroundColor: '#FFF4ED', borderWidth: 1, borderColor: '#FFD8C4', borderRadius: 24, padding: 20 },
    tiffinHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#FFD8C4', marginBottom: 16 },
    tiffinProvider: { color: '#03081F', fontWeight: '900', fontSize: 13, textTransform: 'uppercase' },
    tiffinPlan: { color: '#E8500A', fontWeight: 'bold', fontSize: 12, marginTop: 2 },
    tiffinBadge: { backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 9999, borderWidth: 1, borderColor: '#FFD8C4' },
    tiffinBadgeText: { color: '#03081F', fontWeight: '900', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 },
    tiffinContent: { flexDirection: 'row', alignItems: 'flex-start' },
    tiffinIconContainer: { width: 40, height: 40, backgroundColor: '#FFFFFF', borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1 },
    tiffinDetails: { flex: 1 },
    tiffinMeal: { color: '#6B7280', fontWeight: 'bold', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
    tiffinMenu: { color: '#03081F', fontWeight: '900', fontSize: 13, lineHeight: 18, marginBottom: 16 },
    tiffinActions: { flexDirection: 'row', gap: 8 },
    skipButton: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FFD8C4', paddingVertical: 10, borderRadius: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1 },
    skipButtonText: { color: '#03081F', fontWeight: '900', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 },
    manageButton: { flex: 1, backgroundColor: '#E8500A', paddingVertical: 10, borderRadius: 12, alignItems: 'center', shadowColor: '#E8500A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, elevation: 2 },
    manageButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 },
    
    // Empty State
    emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 96, paddingHorizontal: 40 },
    emptyIconContainer: { width: 80, height: 80, backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#F3F4F6', borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, elevation: 1 },
    emptyTitle: { color: '#03081F', fontWeight: '900', fontSize: 20, marginBottom: 8, textAlign: 'center', letterSpacing: -0.5 },
    emptyDescription: { color: '#9CA3AF', fontWeight: 'bold', fontSize: 13, textAlign: 'center', marginBottom: 32, paddingHorizontal: 16 },
    browseButton: { backgroundColor: '#FF6B00', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, elevation: 4 },
    browseButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1, textAlign: 'center' }
});
