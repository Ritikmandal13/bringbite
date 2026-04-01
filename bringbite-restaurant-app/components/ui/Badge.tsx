import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

const statusMap: Record<string, { bg: string; text: string; label: string }> = {
  pending:   { bg: '#FFF7ED', text: '#C2410C', label: 'New Order' },
  preparing: { bg: '#EFF6FF', text: '#1D4ED8', label: 'In Kitchen' },
  ready:     { bg: Colors.successLight, text: '#065F46', label: 'Ready' },
  completed: { bg: Colors.border, text: Colors.textSecondary, label: 'Completed' },
  cancelled: { bg: Colors.errorLight, text: Colors.error, label: 'Cancelled' },
  active:    { bg: Colors.successLight, text: '#065F46', label: 'Active' },
  paused:    { bg: Colors.warningLight, text: '#92400E', label: 'Paused' },
};

export default function Badge({ status }: { status: string }) {
  const cfg = statusMap[status.toLowerCase()] ?? { bg: Colors.border, text: Colors.textSecondary, label: status };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.text, { color: cfg.text }]}>{cfg.label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  text: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8 },
});
