import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface Props {
  status: string;
}

export default function Badge({ status }: Props) {
  const s = status.toLowerCase();
  let bg = Colors.slate100;
  let text = Colors.slate600;

  if (s === 'pending') { bg = '#FFF7ED'; text = '#C2410C'; }
  else if (s === 'preparing') { bg = '#EFF6FF'; text = '#1E40AF'; }
  else if (s === 'ready') { bg = Colors.primaryFaint; text = Colors.primary; }
  else if (s === 'completed' || s === 'delivered') { bg = Colors.successLight; text = Colors.success; }
  else if (s === 'cancelled' || s === 'rejected') { bg = Colors.errorLight; text = Colors.error; }

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
