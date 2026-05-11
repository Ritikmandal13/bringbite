import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { Platform, Alert } from 'react-native';

type ImagePickerOptions = {
  mediaType: MediaType;
  includeBase64?: boolean;
  maxHeight?: number;
  maxWidth?: number;
  quality?: any;
  cameraType?: 'front' | 'back';
  selectionLimit?: number;
  presentationStyle?: 'pageSheet' | 'fullScreen' | 'formSheet' | 'overFullScreen';
};

export interface ImagePickerResult {
  uri: string;
  fileName?: string;
  type?: string;
  fileSize?: number;
}

class ImagePickerService {
  /**
   * Show image picker with Android Photo Picker compliance
   * This method uses the system photo picker which doesn't require broad media permissions
   */
  static showImagePicker(
    onImageSelected: (result: ImagePickerResult) => void,
    onError?: (error: string) => void
  ): void {
   
  }

  /**
   * Open camera for taking photos
   */
  private static openCamera(
    onImageSelected: (result: ImagePickerResult) => void,
    onError?: (error: string) => void
  ): void {
    const options: ImagePickerOptions = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8,
      cameraType: 'front',
    };

    launchCamera(options, (response: ImagePickerResponse) => {
      this.handleImagePickerResponse(response, onImageSelected, onError);
    });
  }

  /**
   * Open photo library using Android Photo Picker
   * This method uses the system photo picker which complies with Google Play policy
   */
  private static openPhotoLibrary(
    onImageSelected: (result: ImagePickerResult) => void,
    onError?: (error: string) => void
  ): void {
    const options: ImagePickerOptions = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8,
      selectionLimit: 1,
      // These options ensure we use the Android Photo Picker
      presentationStyle: 'pageSheet',
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      this.handleImagePickerResponse(response, onImageSelected, onError);
    });
  }

  /**
   * Handle image picker response
   */
  private static handleImagePickerResponse(
    response: ImagePickerResponse,
    onImageSelected: (result: ImagePickerResult) => void,
    onError?: (error: string) => void
  ): void {
    if (response.didCancel) {    
      return;
    }

    if (response.errorMessage) {    
      onError?.(response.errorMessage);
      return;
    }

    if (response.assets && response.assets[0]) {
      const asset = response.assets[0];
      const result: ImagePickerResult = {
        uri: asset.uri || '',
        fileName: asset.fileName,
        type: asset.type,
        fileSize: asset.fileSize,
      };
      onImageSelected(result);
    } else {
      onError?.('No image selected');
    }
  }

  /**
   * Show document picker for document uploads
   * This is specifically for document verification screens
   */
  static showDocumentPicker(
    documentType: 'aadhar' | 'pan' | 'drivingLicense' | 'vehicleRC',
    onImageSelected: (result: ImagePickerResult) => void,
    onError?: (error: string) => void
  ): void {
    const documentNames = {
      aadhar: 'Aadhar Card',
      pan: 'PAN Card',
      drivingLicense: 'Driving License',
      vehicleRC: 'Vehicle RC',
    };

    Alert.alert(
      `Upload ${documentNames[documentType]}`,
      'Choose how you want to upload your document',
      [
        {
          text: 'Camera',
          onPress: () => this.openCamera(onImageSelected, onError),
        },
        {
          text: 'Photo Library',
          onPress: () => this.openPhotoLibrary(onImageSelected, onError),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  }

  /**
   * Validate image file
   */
  static validateImage(result: ImagePickerResult): { isValid: boolean; error?: string } {
    if (!result.uri) {
      return { isValid: false, error: 'No image selected' };
    }

    // Check file size (max 10MB)
    if (result.fileSize && result.fileSize > 10 * 1024 * 1024) {
      return { isValid: false, error: 'Image size too large. Please select an image under 10MB.' };
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (result.type && !allowedTypes.includes(result.type.toLowerCase())) {
      return { isValid: false, error: 'Invalid file type. Please select a JPEG or PNG image.' };
    }

    return { isValid: true };
  }
}

export default ImagePickerService;
