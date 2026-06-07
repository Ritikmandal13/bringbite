import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { CheckCircle, Store, Clock } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export const RegistrationSuccess = () => {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <CheckCircle size={50} color={Colors.white} />
      </View>
      
      <Text style={styles.title}>APPLICATION SENT!</Text>
      <Text style={styles.subtitle}>Success! Your restaurant registration has been submitted for admin approval.</Text>
      
      <View style={styles.card}>
        <View style={styles.row}>
          <Clock size={20} color={Colors.primary} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.cardTitle}>Under Review</Text>
            <Text style={styles.cardText}>Our partnership team will verify your documents and reactivate your account within 24-48 hours.</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.btn} 
        onPress={() => router.replace('/(auth)/login')}
      >
        <Text style={styles.btnText}>BACK TO LOGIN</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 40 },
  iconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.success, alignItems: 'center', justifyContent: 'center', marginBottom: 24, shadowColor: Colors.success, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.slate900, letterSpacing: -0.5, marginBottom: 12 },
  subtitle: { fontSize: 14, color: Colors.slate500, textAlign: 'center', lineHeight: 22, marginBottom: 32, paddingHorizontal: 20 },
  card: { backgroundColor: Colors.slate50, borderRadius: 24, padding: 24, width: '100%', borderWidth: 1, borderColor: Colors.slate200, marginBottom: 40 },
  row: { flexDirection: 'row' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.slate900, marginBottom: 4 },
  cardText: { fontSize: 12, color: Colors.slate600, lineHeight: 18 },
  btn: { width: '100%', backgroundColor: Colors.slate900, borderRadius: 16, paddingVertical: 18, alignItems: 'center' },
  btnText: { color: Colors.white, fontWeight: '800', fontSize: 13, letterSpacing: 1 },
});
