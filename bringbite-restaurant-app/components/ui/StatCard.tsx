import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/colors';

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  bg?: string;
}

export default function StatCard({ label, value, sub, color = Colors.text, bg = Colors.card }: StatCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: bg }]}>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  value: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  label: { fontSize: 10, color: Colors.textMuted, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  sub: { fontSize: 10, color: Colors.textSecondary, marginTop: 2 },
});
