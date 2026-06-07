import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Bell, HelpCircle, Menu as MenuIcon } from 'lucide-react-native';

export function FeedbackHeader() {
  return (
    <View style={styles.header}>
      <View style={styles.infoContainer}>
        <Text style={styles.subTitle}>SHOWING DATA FOR</Text>
        <Text style={styles.title}>Arjun</Text>
      </View>
      <View style={styles.iconGroup}>
        <TouchableOpacity style={styles.iconBtn}>
          <Bell size={24} color="#0F172A" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <HelpCircle size={24} color="#0F172A" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn}>
          <MenuIcon size={24} color="#0F172A" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  infoContainer: { flex: 1 },
  subTitle: { 
    fontSize: 10, 
    fontWeight: '700', 
    color: '#94A3B8', 
    letterSpacing: 1,
    marginBottom: 2,
  },
  title: { 
    fontSize: 22, 
    fontWeight: '900', 
    color: '#0F172A',
  },
  iconGroup: { flexDirection: 'row', gap: 15 },
  iconBtn: { padding: 4 },
});
