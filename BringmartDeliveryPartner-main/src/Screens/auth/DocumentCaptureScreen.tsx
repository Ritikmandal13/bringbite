import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Dimensions,
  Platform,
  Image,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, BORDER_RADIUS } from '../../Constants/constants';
import CustomButton from '../../Components/Buttons/CustomButton';
import { useToast } from '../../Components';
import { ChevronLeft, RotateCcw, Check } from 'react-native-feather';
import { Camera, useCameraDevices, PhotoFile } from 'react-native-vision-camera';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import DocumentStorageService from '../../Services/DocumentStorageService';
import { useTheme } from '../../Contexts/ThemeContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

type RootStackParamList = {
  DocumentCapture: {
    documentType: 'aadhar' | 'pan' | 'drivingLicense' | 'vehicleRC';
    documentTitle: string;
  };
  DocumentUpload: undefined;
  ImagePreview: {
    imageUri: string;
    title: string;
    subtitle?: string;
    onConfirm: (imageUri: string) => void;
    confirmButtonText?: string;
    changeImageText?: string;
  };
  Signup: {
    profileImage?: string;
    profileUploaded?: boolean;
    aadharVerified?: boolean;
    aadharNumber?: string;
    panVerified?: boolean;
    panNumber?: string;
    drivingLicenseVerified?: boolean;
    drivingLicenseNumber?: string;
    vehicleRCVerified?: boolean;
    vehicleRCNumber?: string;
    showDocumentUpload?: boolean;
  } | undefined;
};

type DocumentCaptureRouteProp = RouteProp<RootStackParamList, 'DocumentCapture'>;
type DocumentCaptureNavigationProp = NativeStackNavigationProp<RootStackParamList, 'DocumentCapture'>;

const DocumentCaptureScreen: React.FC = () => {
  const navigation = useNavigation<DocumentCaptureNavigationProp>();
  const route = useRoute<DocumentCaptureRouteProp>();
  const insets = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const camera = useRef<Camera>(null);
  
  const { documentType, documentTitle } = route.params;
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCameraInitializing, setIsCameraInitializing] = useState(true);

  const devices = useCameraDevices();
  const device = devices.find(device => device.position === 'back') || devices.find(device => device.position === 'front');

   useEffect(() => {
    const initializeCamera = async () => {
      try {
        await checkCameraPermission();
        setTimeout(() => setIsCameraInitializing(false), 500);
      } catch (error) {        
        setIsCameraInitializing(false);
        return error;
      }
    };
    
    initializeCamera();
  }, []);

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    try {
      const cameraPermission = Platform.select({
        android: PERMISSIONS.ANDROID.CAMERA,
        ios: PERMISSIONS.IOS.CAMERA,
      });

      const status = await check(cameraPermission!);

      if (status === RESULTS.GRANTED) {
        setHasPermission(true);
      } else {
        const result = await request(cameraPermission!);
        setHasPermission(result === RESULTS.GRANTED);
      }
    } catch (error) {      
      setHasPermission(false);
      return error;
    }
  };

  const captureDocument = async () => {
    if (camera.current && isCameraReady) {
      try {
        setLoading(true);
        const photo: PhotoFile = await camera.current.takePhoto({});
        setCapturedImage(`file://${photo.path}`);        
      } catch (error) {      
        showToast('Error capturing document', 'error');
        return error;
      } finally {
        setLoading(false);
      }
    }
  };

  const retakePhoto = () => {
    setCapturedImage(null);
  };

  const confirmDocument = async () => {
    if (!capturedImage) return;

    try {
      setLoading(true);
      
      // Save document to local storage
      await DocumentStorageService.saveDocumentStatus(documentType, true);
      await DocumentStorageService.saveDocumentData(documentType, {
        uri: capturedImage,
        uploadedAt: new Date().toISOString(),
        documentType: documentType,
      });    
      
      // Navigate directly to DocumentUploadStep
      navigation.navigate('Signup', { 
        showDocumentUpload: true 
      });
    } catch (error) {     
      showToast('Error saving document', 'error');
      return error;
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (capturedImage) {
      Alert.alert(
        'Discard Photo',
        'Are you sure you want to discard this photo?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() }
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  if (isCameraInitializing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>Initializing camera...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Camera permission denied. Please enable it in settings.
          </Text>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => {
              Alert.alert('Open Settings', 'Please enable camera permissions in your device settings');
            }}
          >
            <Text style={styles.settingsButtonText}>Open Settings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Camera not available on this device
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ChevronLeft width={20} height={20} stroke={theme.colors.onSurface} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>Capture {documentTitle}</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        {!capturedImage ? (
          <Camera
            ref={camera}
            style={styles.camera}
            device={device}
            isActive={isActive}
            photo={true}
            onInitialized={() => setIsCameraReady(true)}
          />
        ) : (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: capturedImage }}
              style={styles.capturedImage}
              resizeMode="contain"
            />
          </View>
        )}

        {/* Document Frame Overlay */}
        {!capturedImage && (
          <View style={styles.overlay}>
            <View style={styles.documentFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Text style={[styles.instructionText, { color: theme.colors.onSurface }]}>
              Position your {documentTitle.toLowerCase()} within the frame
            </Text>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={[styles.actionContainer, { paddingBottom: insets.bottom + hp('2%')}]}>
        {!capturedImage ? (
          <View style={styles.captureButtons}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={captureDocument}
              disabled={loading}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.confirmButtons}>
            <CustomButton
              title="Retake"
              onPress={retakePhoto}
              variant="outline"
              style={styles.retakeConfirmButton}
            />
            <CustomButton
              title="Use Document"
              onPress={confirmDocument}
              loading={loading}
              style={styles.useDocumentButton}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black, // Keep black for camera interface
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
  },
  permissionText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.white,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    // justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingBottom: hp('1%'),
    backgroundColor: COLORS.black,
  },
  backButton: {
    padding: moderateScale(8),
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
  },
  placeholder: {
    width: moderateScale(36),
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.gray900,
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  previewText: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    color: COLORS.white,
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentFrame: {
    width: wp('80%'),
    height: hp('50%'),
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: moderateScale(20),
    height: moderateScale(20),
    borderColor: COLORS.primary,
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  instructionText: {
    position: 'absolute',
    bottom: hp('15%'),
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    paddingHorizontal: wp('4%'),
  },
  actionContainer: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
    backgroundColor: COLORS.black,
  },
  captureButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retakeButton: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(24),
  },
  retakeButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.white,
    fontWeight: '600',
  },
  captureButton: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.gray300,
  },
  captureButtonInner: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: COLORS.primary,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  retakeConfirmButton: {
    flex: 0.45,
  },
  useDocumentButton: {
    flex: 0.45,
  },
  settingsButton: {
    marginTop: hp('2%'),
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(24),
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
  },
  settingsButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.white,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default DocumentCaptureScreen;
