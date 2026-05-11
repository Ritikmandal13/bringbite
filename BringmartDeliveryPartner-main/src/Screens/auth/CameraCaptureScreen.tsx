import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { Camera, useCameraDevices, PhotoFile } from 'react-native-vision-camera';
import { request, check, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { ChevronLeft } from 'react-native-feather';
import { useToast } from '../../Contexts/ToastContext';
import DocumentStorageService from '../../Services/DocumentStorageService';

const { width, height } = Dimensions.get('window');

const CameraCaptureScreen = () => {
  const navigation = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const frontDevice = devices.find(device => device.position === 'front');

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  const { showToast } = useToast();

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

  const takePicture = async () => {
    if (cameraRef.current && isCameraReady) {
      try {
        const photo: PhotoFile = await cameraRef.current.takePhoto({});
        setCapturedImage(`file://${photo.path}`);
      } catch (error) {        
        showToast('Failed to take picture', 'error');
        return error;
      }
    }
  };

  const retakePicture = () => {
    setCapturedImage(null);
  };

  const confirmPicture = async () => {
    if (capturedImage) {
      try {
        // Save profile photo to local storage
        await DocumentStorageService.saveDocumentStatus('profile', true);
        await DocumentStorageService.saveDocumentData('profile', {
          uri: capturedImage,
          uploadedAt: new Date().toISOString(),
          documentType: 'profile',
        });       

        // Navigate back to Signup screen with profile image and mark as uploaded
        (navigation as any).navigate('Signup', {
          profileImage: capturedImage,
          profileUploaded: true
        });
      } catch (error) {       
        showToast('Error saving profile picture: ' + error, 'error');
        return error;
      }
    }
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  // Permission loading state
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Requesting camera permission...</Text>
        </View>
      </View>
    );
  }

  // Permission denied state
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>No access to camera</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={checkCameraPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show preview if image is captured
  if (capturedImage) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <Image source={{ uri: capturedImage }} style={styles.croppedPreview} />
        <View style={[styles.previewControls, { paddingBottom: bottom + 20 }]}>
          <TouchableOpacity style={styles.previewButton} onPress={retakePicture}>
            <Text style={styles.previewButtonText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.previewButton, styles.confirmButton]} onPress={confirmPicture}>
            <Text style={styles.previewButtonText}>Use Photo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Camera not available state
  if (frontDevice == null) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading camera...</Text>
        </View>
      </View>
    );
  }

  // Main camera UI with circular camera view
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      {/* Black background */}
      <View style={styles.blackBackground} />

      {/* Circular Camera Preview */}
      <View style={styles.circularCameraContainer}>
        <Camera
          ref={cameraRef}
          style={styles.circularCamera}
          device={frontDevice}
          isActive={true}
          photo={true}
          onInitialized={() => setIsCameraReady(true)}
          onError={(error: any) => console.error('Camera error:', error)}
        />
      </View>

      {/* Camera overlay UI */}
      <View style={styles.overlay}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: top }]}>
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
            <ChevronLeft width={20} height={20} stroke="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>Position your face in the circle</Text>
        </View>

        {/* Instructions overlay */}
        <View style={styles.circleGuideContainer}>
          <Text style={styles.guideText}>Look directly at the camera and capture</Text>
        </View>

        {/* Capture button */}
        <View style={[styles.captureButtonContainer, { paddingBottom: bottom + 20 }]}>
          <TouchableOpacity
            style={styles.captureButton}
            onPress={takePicture}
            disabled={!isCameraReady}
          >
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>
        </View>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  blackBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  circularCameraContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: wp('60%'),
    height: wp('60%'),
    marginTop: -wp('40%'),
    marginLeft: -wp('30%'),
    borderRadius: wp('30%'),
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  circularCamera: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingBottom: hp('2%'),
    paddingTop: hp('2%'),
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionsContainer: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    marginTop: -wp('45%'), // Position it above the circle
    marginLeft: -wp('30%'), // Center it horizontally
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  instructionsText: {
    fontSize: moderateScale(18),
    color: '#FFF',
    fontWeight: '600',
    textAlign: 'center',
  },
  circleGuideContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: wp('35%'), // Position it just below the circle
    marginLeft: -wp('30%'), // Center it horizontally
    alignItems: 'center',
  },
  guideText: {
    fontSize: moderateScale(14),
    color: '#FFF',
    textAlign: 'center',
    opacity: 0.8,
  },
  captureButtonContainer: {
    alignItems: 'center',
  },
  captureButton: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  captureButtonInner: {
    width: moderateScale(70),
    height: moderateScale(70),
    borderRadius: moderateScale(35),
    backgroundColor: '#FFF',
  },
  croppedPreview: {
    width: wp('70%'),
    height: wp('70%'),
    borderRadius: wp('35%'),
    alignSelf: 'center',
    marginTop: hp('10%'),
  },
  previewControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: wp('5%'),
    marginTop: hp('5%'),
  },
  previewButton: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1%'),
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: moderateScale(5),
  },
  confirmButton: {
    backgroundColor: "#F9610D",
  },
  previewButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: moderateScale(14),
  },
  // Loading and permission states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
  },
  loadingText: {
    fontSize: moderateScale(16),
    color: '#FFF',
    textAlign: 'center',
    marginBottom: hp('2%'),
  },
  permissionButton: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('1.5%'),
    backgroundColor: '#007AFF',
    borderRadius: moderateScale(10),
  },
  permissionButtonText: {
    fontSize: moderateScale(16),
    color: '#FFF',
    fontWeight: '600',
  },
});

export default CameraCaptureScreen;