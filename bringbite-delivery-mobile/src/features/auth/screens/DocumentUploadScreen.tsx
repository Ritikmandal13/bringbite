import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  SafeAreaView,
  ScrollView,
  Platform,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAppDispatch } from '../../../store/hooks';
import { login } from '../../../store/slices/authSlice';
import { useAlert } from '../../../context/AlertContext';

const DocumentUploadScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const formData = (route.params as any)?.formData;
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

  const handleCompleteSignup = async () => {
    if (!isAllUploaded) return;

    // Simulate Server API Call for uploading all image URIs and formData
    showAlert({
      title: "Success",
      message: "Documents & Profile sent for verification!",
      type: "success",
      onConfirm: async () => {
        // Log in as our newly registered unverified Dummy User
        const result = await dispatch(login({ 
          ...route.params?.formData,
          isTest: true,
          avatar: documents.profilePhoto,
        }));
        if (login.fulfilled.match(result)) {
          navigation.navigate('Home' as never);
        }
      }
    });
  };

  const UploadBox = ({ title, docKey }: { title: string, docKey: keyof typeof documents }) => {
    const isUploaded = documents[docKey];

    return (
      <View style={styles.uploadSection}>
        <Text style={styles.label}>{title} <Text style={styles.required}>*</Text></Text>
        <TouchableOpacity 
          style={[styles.uploadBox, isUploaded ? styles.uploadBoxSuccess : {}]} 
          onPress={() => handleDocumentUpload(docKey)}
          activeOpacity={0.7}
        >
          {isUploaded ? (
             <View style={styles.uploadedContent}>
               <Image source={{ uri: isUploaded }} style={styles.previewThumbnail} />
               <View style={styles.uploadedTextContainer}>
                 <Text style={styles.uploadedText}>Document Uploaded</Text>
                 <Text style={styles.reuploadText}>Click to upload another replacing current</Text>
               </View>
               <Ionicons name="checkmark-circle" size={30} color="#059669" style={{ marginLeft: 'auto' }} />
             </View>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={40} color="#94A3B8" />
              <Text style={styles.uploadMainText}>Click to upload</Text>
              <Text style={styles.uploadSubText}>PNG, JPG up to 5MB</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Upload Documents</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Document Verification</Text>
          <Text style={styles.sectionSubtitle}>Please upload clear photos of your documents</Text>
        </View>

        <UploadBox title="Profile Photo" docKey="profilePhoto" />
        <UploadBox title="PAN Card Photo" docKey="panCard" />
        <UploadBox title="Aadhar Card Photo" docKey="aadharCard" />
        <UploadBox title="Driving License Photo" docKey="drivingLicense" />

      </ScrollView>

      {/* Footer Complete Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.completeButton, !isAllUploaded && styles.completeButtonDisabled]} 
          onPress={handleCompleteSignup}
          disabled={!isAllUploaded}
        >
          <Text style={styles.completeText}>Complete Signup</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  uploadSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 12,
  },
  required: {
    color: '#EF4444',
  },
  uploadBox: {
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 35,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  uploadBoxSuccess: {
    borderColor: '#34D399',
    backgroundColor: '#ECFDF5',
    borderStyle: 'solid',
    paddingVertical: 15, // Reduce padding for horizontal layout
  },
  uploadedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  previewThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: '#e2e8f0',
  },
  uploadedTextContainer: {
    flex: 1,
  },
  uploadMainText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 10,
    fontWeight: '500',
  },
  uploadSubText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 5,
  },
  uploadedText: {
    fontSize: 16,
    color: '#059669',
    fontWeight: 'bold',
  },
  reuploadText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  completeButton: {
    backgroundColor: '#059669', 
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  completeButtonDisabled: {
    backgroundColor: '#94A3B8', 
  },
  completeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});

export default DocumentUploadScreen;
