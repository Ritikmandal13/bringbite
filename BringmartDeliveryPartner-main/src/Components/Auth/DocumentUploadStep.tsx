import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { useToast } from '../../Components';
import { User, CreditCard, FileText, Truck, Camera } from 'react-native-feather';
import DocumentStorageService from '../../Services/DocumentStorageService';
import { useTheme } from '../../Contexts/ThemeContext';

type RootStackParamList = {
  Signup: undefined;
  ProfileCapture: undefined;
  CameraCapture: undefined;
  AadharVerification: undefined;
  PanVerification: undefined;
  DrivingLicenseVerification: undefined;
  VehicleRCVerification: undefined;
};

type DocumentUploadStepNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Signup'>;

interface DocumentUploadStepProps {
  selectedVehicle: string;
  updateFormData: (field: 'uploadedDocuments', value: any) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const DocumentUploadStep: React.FC<DocumentUploadStepProps> = ({
  selectedVehicle,
  updateFormData,
  onValidationChange,
}) => {
  const navigation = useNavigation<DocumentUploadStepNavigationProp>();
  const { theme, isDark } = useTheme();
  const { showToast } = useToast();
  const [uploadedDocuments, setUploadedDocuments] = useState({
    profile: false,
    aadhar: false,
    pan: false,
    drivingLicense: false,
    vehicleRC: false,
  });

  // Use ref to avoid dependency issues
  const updateFormDataRef = useRef(updateFormData);
  updateFormDataRef.current = updateFormData;

  // Load uploaded documents from local storage
  useEffect(() => {
    const loadUploadedDocuments = async () => {
      try {
        const documents = await DocumentStorageService.getUploadedDocuments();
        setUploadedDocuments(documents);
        // Also update the parent form data
        updateFormDataRef.current('uploadedDocuments', documents);
      } catch (error) {
        showToast('Error loading uploaded documents', 'error');
      }
    };

    loadUploadedDocuments();
  }, []);

  // Refresh documents when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      const loadUploadedDocuments = async () => {
        try {
          const documents = await DocumentStorageService.getUploadedDocuments();
          setUploadedDocuments(documents);
          updateFormDataRef.current('uploadedDocuments', documents);
        } catch (error) {
          showToast('Error loading uploaded documents', 'error');
        }
      };
      loadUploadedDocuments();
    });

    return unsubscribe;
  }, [navigation]);

  // Determine which documents are required based on vehicle type
  const getRequiredDocuments = () => {
    if (selectedVehicle === 'cycle' || selectedVehicle === 'electric_cycle') {
      return [
        { id: 'profile', name: 'Profile Picture (Selfie)', icon: User, required: true },
        { id: 'aadhar', name: 'Aadhar Card', icon: CreditCard, required: true },
        { id: 'pan', name: 'PAN Card', icon: FileText, required: true },
      ];
    } else {
      return [
        { id: 'profile', name: 'Profile Picture (Selfie)', icon: User, required: true },
        { id: 'aadhar', name: 'Aadhar Card', icon: CreditCard, required: true },
        { id: 'pan', name: 'PAN Card', icon: FileText, required: true },
                 { id: 'drivingLicense', name: 'Driving License', icon: 'DL', required: true },
         { id: 'vehicleRC', name: 'Vehicle RC', icon: 'RC', required: true },
      ];
    }
  };

  const requiredDocuments = getRequiredDocuments();

  const handleDocumentUpload = (documentId: string) => {
    if (documentId === 'profile') {
      // Navigate to profile capture screen
      navigation.navigate('ProfileCapture');
    } else if (documentId === 'aadhar') {
      // Navigate to Aadhar verification screen
      navigation.navigate('AadharVerification');
    } else if (documentId === 'pan') {
      // Navigate to PAN verification screen
      navigation.navigate('PanVerification');
    } else if (documentId === 'drivingLicense') {
      // Navigate to Driving License verification screen
      navigation.navigate('DrivingLicenseVerification');
    } else if (documentId === 'vehicleRC') {
      // Navigate to Vehicle RC verification screen
      navigation.navigate('VehicleRCVerification');
    } else {
      // Simulate document upload for other documents
      const documentName = requiredDocuments.find(doc => doc.id === documentId)?.name;
      showToast(`Uploading ${documentName}...`, 'info', 2000);
      
      // Simulate upload process
      setTimeout(async () => {
        try {
          // Save to local storage
          await DocumentStorageService.saveDocumentStatus(documentId, true);
          
          // Update local state
          const updatedDocuments = {
            ...uploadedDocuments,
            [documentId]: true,
          };
          setUploadedDocuments(updatedDocuments);
          updateFormDataRef.current('uploadedDocuments', updatedDocuments);        
        } catch (error) {
          showToast('Error saving document: ' + error, 'error');
        }
      }, 2000);
    }
  };

  const getDocumentStatus = (documentId: string) => {
    const status = uploadedDocuments[documentId as keyof typeof uploadedDocuments] ? 'UPLOADED' : 'PENDING';
  
    return status;
  };

  const getStatusColor = (status: string) => {
    return status === 'UPLOADED' ? COLORS.green : COLORS.primary;
  };

  const allRequiredDocumentsUploaded = () => {
    return requiredDocuments.every(doc => uploadedDocuments[doc.id as keyof typeof uploadedDocuments]);
  };

  // Use ref to avoid dependency issues
  const onValidationChangeRef = useRef(onValidationChange);
  onValidationChangeRef.current = onValidationChange;

  // Validation function
  const validateForm = () => {
    const isValid = allRequiredDocumentsUploaded();
    onValidationChangeRef.current?.(isValid);
    return isValid;
  };

  // Validate form whenever uploadedDocuments changes
  useEffect(() => {
    validateForm();
  }, [uploadedDocuments]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Upload Documents</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>
        Please submit the below documents for verification & upload originals to avoid rejection.
      </Text>     

             <View style={styles.documentsList}>
         {requiredDocuments.map((document) => {
           const status = getDocumentStatus(document.id);
           const IconComponent = document.icon;
           
           return (
             <TouchableOpacity
               key={document.id}
               style={[styles.documentItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
               onPress={() => handleDocumentUpload(document.id)}
               activeOpacity={0.7}
             >
               <View style={styles.documentIcon}>
                 {typeof IconComponent === 'string' ? (
                   <Text style={[styles.documentIconText, { color: status === 'UPLOADED' ? COLORS.green : COLORS.gray600 }]}>
                     {IconComponent}
                   </Text>
                 ) : (
                   <IconComponent 
                     width={20} 
                     height={20} 
                     stroke={status === 'UPLOADED' ? COLORS.green : COLORS.gray600} 
                   />
                 )}
               </View>
               
               <View style={styles.documentInfo}>
                 <Text style={[styles.documentName, { color: theme.colors.onSurface }]}>{document.name}</Text>
                 <Text style={[styles.documentStatus, { color: getStatusColor(status) }]}>
                   {status}
                 </Text>
               </View>
               
               <View style={styles.uploadIcon}>
                 <Camera 
                   width={16} 
                   height={16} 
                   stroke={status === 'UPLOADED' ? COLORS.green : COLORS.gray400} 
                 />
               </View>
             </TouchableOpacity>
           );
         })}
       </View>     
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,   
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  stepSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
    paddingHorizontal: scale(SPACING.md),
  }, 
  documentsList: {
    marginBottom: verticalScale(SPACING.xl),
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
  },
  documentIcon: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.gray50,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  documentIconText: {
    fontSize: moderateScale(10),
    fontWeight: '700',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '600',
    marginBottom: verticalScale(2),
  },
  documentStatus: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '500',
  },
  uploadIcon: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.gray50,
    justifyContent: 'center',
    alignItems: 'center',
  }, 
});

export default DocumentUploadStep;
