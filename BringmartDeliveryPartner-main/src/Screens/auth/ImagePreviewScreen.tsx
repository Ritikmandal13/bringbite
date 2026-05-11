import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, BORDER_RADIUS } from '../../Constants/constants';
import CustomButton from '../../Components/Buttons/CustomButton';
import { useToast } from '../../Components';
import { ChevronLeft, Upload } from 'react-native-feather';
import { launchImageLibrary, ImagePickerResponse, ImageLibraryOptions } from 'react-native-image-picker';
import DocumentStorageService from '../../Services/DocumentStorageService';
import { useTheme } from '../../Contexts/ThemeContext';

type RootStackParamList = {
  ImagePreview: {
    imageUri: string;
    title: string;
    subtitle?: string;
    onConfirm: (imageUri: string) => void;
    confirmButtonText?: string;
    changeImageText?: string;
  };
  AadharVerification: undefined;
  DocumentUpload: undefined;
  Signup: {
    profileImage?: string;
    profileUploaded?: boolean;
    aadharVerified?: boolean;
    aadharNumber?: string;
    panVerified?: boolean;
    panNumber?: string;
  } | undefined;
};

type ImagePreviewRouteProp = RouteProp<RootStackParamList, 'ImagePreview'>;
type ImagePreviewNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ImagePreview'>;

const ImagePreviewScreen: React.FC = () => {
  const navigation = useNavigation<ImagePreviewNavigationProp>();
  const route = useRoute<ImagePreviewRouteProp>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();

  const {
    imageUri,
    title,
    subtitle,
    onConfirm,
    confirmButtonText = 'Confirm',
    changeImageText = 'Change Image',
  } = route.params;

  const [currentImageUri, setCurrentImageUri] = useState(imageUri);
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleChangeImage = () => {
    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 0.8,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        showToast('Image selection cancelled', 'info');
      } else if (response.errorMessage) {
        showToast('Error selecting image: ' + response.errorMessage, 'error');
      } else if (response.assets && response.assets[0]) {
        const newImageUri = response.assets[0].uri;
        if (newImageUri) {
          setCurrentImageUri(newImageUri);        
        }
      } else {
        showToast('No image selected', 'error');
      }
    });
  };

  const handleConfirm = async () => {
    setLoading(true);
    
    try {
      // Determine document type based on title
      let documentType = 'aadhar';
      let navigationParams: any = { aadharVerified: true, aadharNumber: '123456789012' };
      
      if (title.toLowerCase().includes('profile')) {
        documentType = 'profile';
        navigationParams = { profileUploaded: true, profileImage: currentImageUri };
      } else if (title.toLowerCase().includes('pan')) {
        documentType = 'pan';
        navigationParams = { panVerified: true, panNumber: 'ABCDE1234F' };
      } else if (title.toLowerCase().includes('driving license') || title.toLowerCase().includes('license')) {
        documentType = 'drivingLicense';
        navigationParams = { drivingLicenseVerified: true, drivingLicenseNumber: 'DL1234567890123' };
      } else if (title.toLowerCase().includes('vehicle rc') || title.toLowerCase().includes('rc')) {
        documentType = 'vehicleRC';
        navigationParams = { vehicleRCVerified: true, vehicleRCNumber: 'RC1234567890123' };
      }
      
      // Save document to local storage
      await DocumentStorageService.saveDocumentStatus(documentType, true);
      await DocumentStorageService.saveDocumentData(documentType, {
        uri: currentImageUri,
        uploadedAt: new Date().toISOString(),
        documentType: documentType,
      });
      
      // Simulate processing time
      setTimeout(() => {
        setLoading(false);
        onConfirm(currentImageUri);       
        
        // Navigate based on document type
        if (documentType === 'drivingLicense' || documentType === 'vehicleRC') {
          // Navigate back to SignupScreen for DL and RC (which contains DocumentUploadStep)
          navigation.navigate('Signup', { 
            ...navigationParams,
            showDocumentUpload: true // Flag to show document upload step
          });
        } else {
          // Navigate to SignupScreen for other documents
          navigation.navigate('Signup', navigationParams);
        }
      }, 1000);
    } catch (error) {
      setLoading(false);
      showToast('Error saving document: ' + error, 'error');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top, borderBottomColor: theme.colors.outline }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ChevronLeft width={20} height={20} stroke={theme.colors.onSurface} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>{title}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <View style={styles.content}>      

        {/* Image Preview */}
        <View style={[styles.imageContainer, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Image
            source={{ uri: currentImageUri }}
            style={styles.previewImage}
            resizeMode="contain"
          />
        </View>

        {/* Change Image Button */}
        <TouchableOpacity
          style={styles.changeImageButton}
          onPress={handleChangeImage}
          activeOpacity={0.7}
        >
          <Upload width={20} height={20} stroke={theme.colors.primary} />
          <Text style={[styles.changeImageText, { color: theme.colors.primary }]}>{changeImageText}</Text>
        </TouchableOpacity>

        {/* Subtitle */}
        {subtitle && (
          <Text style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}>{subtitle}</Text>
        )}

        {/* Confirm Button */}
        <View style={[styles.confirmButtonContainer, { paddingBottom: insets.bottom + hp('2%') }]}>
          <CustomButton
            title={confirmButtonText}
            onPress={handleConfirm}
            loading={loading}
            fullWidth
            style={styles.confirmButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('1%'),
    borderBottomWidth: 1,
  },
  backButton: {
    padding: wp('2%'),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    flex: 1,
    textAlign: 'left',
  },
  placeholder: {
    width: wp('12%'),
  },
  content: {
    flex: 1,
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
  }, 
  imageContainer: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,  
    padding: wp('2%'),
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: BORDER_RADIUS.md,
  },
  changeImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('4%'),   
    marginBottom: hp('1%'),
  },
  changeImageText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.bodySmall.fontWeight,
    marginLeft: wp('2%'),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    lineHeight: moderateScale(20),
    marginBottom: hp('2%'),
  },
  confirmButtonContainer: {
    paddingBottom: hp('2%'),
  },
  confirmButton: {
    marginTop: hp('1%'),
  },
});

export default ImagePreviewScreen;
