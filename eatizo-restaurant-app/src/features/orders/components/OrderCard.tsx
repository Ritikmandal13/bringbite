import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { THEME } from '@/constants/theme';
import { Clock, MapPin } from 'lucide-react-native';

const CountdownTimer = ({ prepEndsAt }: { prepEndsAt?: string }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!prepEndsAt) return;
    const target = new Date(prepEndsAt).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft('OVERDUE');
        return;
      }
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${minutes}m ${seconds}s left`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [prepEndsAt]);

  if (!prepEndsAt) return null;

  return (
    <View style={[styles.timerBadge, timeLeft === 'OVERDUE' && styles.timerOverdue]}>
      <Text style={[styles.timerText, timeLeft === 'OVERDUE' && styles.timerTextOverdue]}>
        {timeLeft}
      </Text>
    </View>
  );
};

interface OrderCardProps {
  item: any;
  onAccept: (order: any) => void;
  onReject: (orderId: string) => void;
  onReady: (orderId: string) => void;
  onHandover: (orderId: string) => void;
}

export function OrderCard({ item, onAccept, onReject, onReady, onHandover }: OrderCardProps) {
  const router = useRouter();

  return (
    <TouchableOpacity 
      style={[styles.orderCard, item.status === 'pending' && styles.pendingOrderCard]}
      activeOpacity={0.9}
      onPress={() => router.push({ pathname: '/order/[id]', params: { id: item.id } })}
    >
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.orderNumber}>#{item.orderNumber}</Text>
          <Text style={styles.customerName}>{item.customer?.name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.totalAmount}>₹{item.total}</Text>
          <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
        </View>
      </View>

      {/* Timer Countdown */}
      {item.status === 'preparing' && (
        <View style={styles.timerRow}>
          <Clock size={14} color="#D97706" />
          <Text style={styles.timerLabel}>Preparing:</Text>
          <CountdownTimer prepEndsAt={item.prepEndsAt} />
        </View>
      )}

      <View style={styles.itemsBox}>
        {item.items?.map((food: any, idx: number) => (
          <Text key={idx} style={styles.foodText}>
            {food.qty}x {food.name}
          </Text>
        ))}
      </View>

      <View style={styles.addressRow}>
        <MapPin size={12} color="#64748B" />
        <Text style={styles.addressText} numberOfLines={1}>
          {item.customer?.address}
        </Text>
      </View>

      {/* Rider details card */}
      {item.deliveryPartner && (
        <View style={styles.riderCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.riderTitle}>🛵 Delivery Partner Assigned</Text>
            <Text style={styles.riderName}>{item.deliveryPartner.fullName} ({item.deliveryPartner.vehicleNumber})</Text>
          </View>
          <Text style={styles.riderPhone}>{item.deliveryPartner.phone}</Text>
        </View>
      )}

      {/* Action buttons */}
      <View style={styles.actionRow}>
        {item.status === 'pending' && (
          <>
            <TouchableOpacity 
              style={[styles.btn, styles.btnReject]}
              onPress={() => onReject(item.id)}
            >
              <Text style={styles.btnRejectText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.btn, styles.btnAccept]}
              onPress={() => onAccept(item)}
            >
              <Text style={styles.btnAcceptText}>Accept</Text>
            </TouchableOpacity>
          </>
        )}
        {item.status === 'preparing' && (
          <TouchableOpacity 
            style={[styles.btn, styles.btnReady]}
            onPress={() => onReady(item.id)}
          >
            <Text style={styles.btnReadyText}>Mark Ready</Text>
          </TouchableOpacity>
        )}
        {item.status === 'ready' && (
          <TouchableOpacity 
            style={[styles.btn, styles.btnHandover]}
            onPress={() => onHandover(item.id)}
          >
            <Text style={styles.btnHandoverText}>Handover Partner</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  pendingOrderCard: {
    borderColor: '#EF4444',
    borderWidth: 2,
    backgroundColor: '#FFF5F5',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
  },
  customerName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  paymentMethod: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  timerLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#D97706',
  },
  timerBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  timerOverdue: {
    backgroundColor: '#FDE8E8',
  },
  timerText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#D97706',
  },
  timerTextOverdue: {
    color: '#EF4444',
  },
  itemsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    gap: 4,
    marginBottom: 12,
  },
  foodText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    flex: 1,
  },
  riderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  riderTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#059669',
  },
  riderName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
    marginTop: 2,
  },
  riderPhone: {
    fontSize: 12,
    fontWeight: '800',
    color: '#059669',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnReject: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
  },
  btnRejectText: {
    color: '#EF4444',
    fontWeight: '800',
    fontSize: 14,
  },
  btnAccept: {
    backgroundColor: THEME.colors.primary,
  },
  btnAcceptText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  btnReady: {
    backgroundColor: '#8B5CF6',
  },
  btnReadyText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  btnHandover: {
    backgroundColor: '#10B981',
  },
  btnHandoverText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
});
