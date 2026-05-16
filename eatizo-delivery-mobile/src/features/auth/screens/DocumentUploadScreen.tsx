import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView,
  Platform,
  Image,
  StatusBar,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAppDispatch } from '../../../store/hooks';
import { login } from '../../../store/slices/authSlice';
import { useAlert } from '../../../context/AlertContext';

const BRAND = '#E8500A';

const STEPS = ['Profile Info', 'Bank Details', 'Documents'];

// ─── Progress Indicator (3 steps) ─────────────────────────────────────────────

const StepIndicator = ({ current }: { current: 0 | 1 | 2 }) => (
  <View style={stepStyles.row}>
    {STEPS.map((label, i) => {
      const isCompleted = i < current;
      const isCurrent = i === current;
      return (
        <React.Fragment key={label}>
          <View style={stepStyles.item}>
            <View style={[stepStyles.circle, (isCompleted || isCurrent) && stepStyles.circleActive]}>
              {isCompleted ? (
                <Ionicons name="checkmark" size={13} color="#fff" />
              ) : (
                <Text style={[stepStyles.num, isCurrent && stepStyles.numActive]}>{i + 1}</Text>
              )}
            </View>
            <Text style={[stepStyles.label, isCurrent && stepStyles.labelActive, isCompleted && stepStyles.labelCompleted]}>{label}</Text>
          </View>
          {i < STEPS.length - 1 && (
            <View style={[stepStyles.line, i < current && stepStyles.lineActive]} />
          )}
        </React.Fragment>
      );
    })}
  </View>
);

const stepStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, paddingHorizontal: 16, backgroundColor: '#fff' },
  item: { alignItems: 'center', flexDirection: 'row' },
  circle: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
  circleActive: { backgroundColor: BRAND },
  num: { fontSize: 11, fontWeight: '800', color: '#94A3B8' },
  numActive: { color: '#fff' },
  label: { fontSize: 11, fontWeight: '600', color: '#94A3B8', marginLeft: 5 },
  labelActive: { color: BRAND, fontWeight: '700' },
  labelCompleted: { color: BRAND, fontWeight: '600' },
  line: { width: 24, height: 2.5, backgroundColor: '#E2E8F0', borderRadius: 2, marginHorizontal: 6 },
  lineActive: { backgroundColor: BRAND },
});

// ─── Main Component ───────────────────────────────────────────────────────────

const DocumentUploadScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const formData = (route.params as any)?.formData;
  const bankDetails = (route.params as any)?.bankDetails;
  const phone = (route.params as any)?.phone;
  const { showAlert } = useAlert();

  const [documents, setDocuments] = useState<{
    profilePhoto: string | null;
    aadharCard: string | null;
    panCard: string | null;
    drivingLicense: string | null;
  }>({
    profilePhoto: null,
    aadharCard: null,
    panCard: null,
    drivingLicense: null
  });

  const handleDocumentUpload = async (docKey: keyof typeof documents) => {
    // Request permission to access media library
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      showAlert({ title: "Permission Required", message: "You've refused to allow this app to access your photos!", type: "error" });
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      const asset = pickerResult.assets[0];
      
      // Calculate filesize in MB (approximate if fileSize is undefined on some older android versions)
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
        showAlert({ title: "File Too Large", message: "Please select an image smaller than 5MB.", type: "error" });
        return;
      }
      
      setDocuments(prev => ({
        ...prev,
        [docKey]: asset.uri
      }));
    }
  };

  const isAllUploaded = Object.values(documents).every(v => v !== null);
  const uploadCount = Object.values(documents).filter(v => v !== null).length;

  const handleCompleteSignup = async () => {
    if (!isAllUploaded) return;

    // Build the final registration payload including bank details
    const registrationPayload = {
      ...formData,
      bankDetails: bankDetails ? {
        accountHolderName: bankDetails.accountHolderName,
        bankName: bankDetails.bankName,
        accountNumber: bankDetails.accountNumber,
        ifscCode: bankDetails.ifscCode,
        accountType: bankDetails.accountType,
      } : undefined,
    };

    // Simulate Server API Call for uploading all image URIs and formData
    showAlert({
      title: "Success",
      message: "Documents & Profile sent for verification!",
      type: "success",
      onConfirm: async () => {
        // Log in as our newly registered unverified Dummy User
        const result = await dispatch(login({ 
          ...registrationPayload,
          phone,
          isTest: true,
          avatar: documents.profilePhoto,
        }));
        if (login.fulfilled.match(result)) {
          navigation.navigate('Main' as never);
        }
      }
    });
  };

  const docList = [
    { key: 'profilePhoto' as const, title: 'Profile Photo', icon: 'camera-outline' },
    { key: 'panCard' as const, title: 'PAN Card', icon: 'card-outline' },
    { key: 'aadharCard' as const, title: 'Aadhar Card', icon: 'finger-print-outline' },
    { key: 'drivingLicense' as const, title: 'Driving License', icon: 'car-outline' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
      <View style={{ flex: 1 }}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#1C1C2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Documents</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Progress — step 2 active (Documents) */}
      <StepIndicator current={2} />

      <KeyboardAwareScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={100}
      >
        {/* Upload counter */}
        <View style={styles.counterRow}>
          <Text style={styles.counterText}>{uploadCount} of 4 uploaded</Text>
          <View style={styles.counterBar}>
            <View style={[styles.counterFill, { width: `${(uploadCount / 4) * 100}%` }]} />
          </View>
        </View>

        {docList.map((doc) => {
          const isUploaded = documents[doc.key];
          return (
            <TouchableOpacity 
              key={doc.key}
              style={[styles.uploadCard, isUploaded && styles.uploadCardDone]} 
              onPress={() => handleDocumentUpload(doc.key)}
              activeOpacity={0.7}
            >
              {isUploaded ? (
                <View style={styles.uploadedRow}>
                  <Image source={{ uri: isUploaded }} style={styles.thumb} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.uploadedTitle}>{doc.title}</Text>
                    <Text style={styles.uploadedSub}>Tap to replace</Text>
                  </View>
                  <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                </View>
              ) : (
                <View style={styles.emptyRow}>
                  <View style={styles.emptyIcon}>
                    <Ionicons name={doc.icon as any} size={22} color="#94A3B8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.emptyTitle}>{doc.title} <Text style={{ color: '#EF4444' }}>*</Text></Text>
                    <Text style={styles.emptySub}>PNG, JPG up to 5MB</Text>
                  </View>
                  <Ionicons name="cloud-upload-outline" size={22} color={BRAND} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </KeyboardAwareScrollView>

      {/* Footer — fixed at bottom */}
      <View style={[styles.footer, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 28 }]}>
        <TouchableOpacity 
          style={[styles.completeBtn, !isAllUploaded && styles.completeBtnDisabled]} 
          onPress={handleCompleteSignup}
          disabled={!isAllUploaded}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.completeTxt}>Complete Signup</Text>
        </TouchableOpacity>
      </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#1C1C2E' },
  scrollContainer: { padding: 20, paddingBottom: 20 },

  // Counter
  counterRow: { marginBottom: 20 },
  counterText: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 },
  counterBar: { height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, overflow: 'hidden' },
  counterFill: { height: '100%', backgroundColor: BRAND, borderRadius: 2 },

  // Upload cards
  uploadCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed' as any,
  },
  uploadCardDone: {
    borderColor: '#A7F3D0',
    borderStyle: 'solid' as any,
    backgroundColor: '#F0FDF4',
  },
  uploadedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#E2E8F0' },
  uploadedTitle: { fontSize: 14, fontWeight: '700', color: '#1C1C2E' },
  uploadedSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emptyIcon: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center',
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#1C1C2E' },
  emptySub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },

  // Footer
  footer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  completeBtn: {
    backgroundColor: BRAND,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    paddingVertical: 15, borderRadius: 14,
    shadowColor: BRAND, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8,
    elevation: 4,
  },
  completeBtnDisabled: { backgroundColor: '#94A3B8', shadowOpacity: 0 },
  completeTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});

export default DocumentUploadScreen;
