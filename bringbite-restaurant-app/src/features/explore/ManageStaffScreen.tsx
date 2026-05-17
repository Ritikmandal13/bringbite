import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Edit, Plus } from 'lucide-react-native';
import { THEME } from '@/constants/theme';

export default function ManageStaffScreen() {
  const router = useRouter();

  const handleAddUser = () => {
    router.push('/add-user');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={THEME.colors.secondary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Owner Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Owner</Text>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.userCard}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitials}>RB</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Rushi Borkar</Text>
              <Text style={styles.userDetail}>9322546629</Text>
              <Text style={styles.userDetail}>rushiborkar2005@gmail.com</Text>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Edit size={20} color={THEME.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Manager Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Manager</Text>
        </View>
        <View style={styles.sectionContent}>
          <Text style={styles.emptyText}>
            No one added as manager yet. <Text style={styles.addText} onPress={handleAddUser}>Add someone</Text>
          </Text>
        </View>

        {/* Staff Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Staff</Text>
        </View>
        <View style={styles.sectionContent}>
          <Text style={styles.emptyText}>
            No one added as staff yet. <Text style={styles.addText} onPress={handleAddUser}>Add someone</Text>
          </Text>
        </View>
      </ScrollView>

      {/* Floating Add Button */}
      <View style={styles.floatingButtonContainer}>
        <TouchableOpacity style={styles.floatingButton} onPress={handleAddUser} activeOpacity={0.8}>
          <Plus size={20} color={THEME.colors.white} />
          <Text style={styles.floatingButtonText}>Add user</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: THEME.colors.secondary,
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  sectionHeader: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.text.main,
  },
  sectionContent: {
    padding: THEME.spacing.md,
    backgroundColor: '#FFFFFF',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: THEME.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    color: THEME.colors.white,
    fontWeight: '700',
    fontSize: 18,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.colors.secondary,
    marginBottom: 4,
  },
  userDetail: {
    fontSize: 14,
    color: THEME.colors.text.main,
    marginBottom: 2,
  },
  editButton: {
    padding: 8,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.colors.text.main,
  },
  addText: {
    color: THEME.colors.primary,
    fontWeight: '500',
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 30,
    right: 20,
  },
  floatingButton: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: THEME.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    color: THEME.colors.white,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
});
