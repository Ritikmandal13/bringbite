import { deliveryAPI } from '../Api/api';
import DocumentStorageService from './DocumentStorageService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ToastService } from '../Utils/ToastService';

class RegistrationService {
  // Transform form data to API format
  transformFormDataToAPI = async (formData) => {
    const apiData = {
      // Required fields
      name: formData.name,
      email: formData.email,
      mobile: formData.mobileNumber,
      dob: this.formatDateForAPI(formData.dateOfBirth),
      city_id: 8, // Fixed to 8 as per requirement

      // Optional fields
      father_name: formData.fatherName || '',
      gender: formData.gender || '',
      job_type: this.mapJobType(formData.jobType),
      vehicle_type: this.mapVehicleType(formData.vehicle),
      shift: formData.jobType === 'part_time' ? this.mapShift(formData.shift) : '',
      account_name: formData.accountHolderName || '',
      account_number: formData.accountNumber || '',
      ifsc_code: formData.ifscCode || '',
      bank_name: formData.bankName || '',
      bonus_type: 1, // Default to 1 as per requirement
    };

    // Load verification details from AsyncStorage
    try {
      // PAN Verification Details
      const panVerificationResponse = await AsyncStorage.getItem('pan_verification_response');
      if (panVerificationResponse) {
        const panData = JSON.parse(panVerificationResponse);
        apiData.pan_card_verified_details = JSON.stringify(panData);
      }

      // DL Verification Details
      const dlVerificationResponse = await AsyncStorage.getItem('dl_verification_response');
      if (dlVerificationResponse) {
        const dlData = JSON.parse(dlVerificationResponse);
        apiData.dl_verified_details = JSON.stringify(dlData);
      }

      // RC Verification Details
      const rcVerificationResponse = await AsyncStorage.getItem('rc_verification_response');
      if (rcVerificationResponse) {
        const rcData = JSON.parse(rcVerificationResponse);
        apiData.rc_verified_details = JSON.stringify(rcData);
      }

      // Bank/Aadhar Verification Details (if stored separately)
      const bankVerificationResponse = await AsyncStorage.getItem('bank_verification_response');
      if (bankVerificationResponse) {
        const bankData = JSON.parse(bankVerificationResponse);
        // Store as aadhar_verified_details if available
        apiData.aadhar_verified_details = JSON.stringify(bankData);
      }

      // Also check for aadhar verification if stored separately
      const aadharVerificationResponse = await AsyncStorage.getItem('aadhar_verification_response');
      if (aadharVerificationResponse && !apiData.aadhar_verified_details) {
        const aadharData = JSON.parse(aadharVerificationResponse);
        apiData.aadhar_verified_details = JSON.stringify(aadharData);
      }
    } catch (error) {
      ToastService.showError('Error loading verification details from storage');
    }

    // Remove empty strings
    Object.keys(apiData).forEach(key => {
      if (apiData[key] === '') {
        delete apiData[key];
      }
    });

    return apiData;
  };

  // Get files from local storage
  getFilesFromStorage = async () => {
    const files = {};

    try {
      // Get all document data from storage
      const documentTypes = ['profile', 'aadhar', 'pan', 'drivingLicense', 'vehicleRC'];

      for (const docType of documentTypes) {
        const documentData = await DocumentStorageService.getDocumentData(docType);
        if (documentData && documentData.uri) {
          // Map document types to API field names
          const apiFieldName = this.mapDocumentTypeToAPI(docType);
          if (apiFieldName) {
            files[apiFieldName] = {
              uri: documentData.uri,
              type: this.getFileType(documentData.uri),
              name: `${apiFieldName}.${this.getFileExtension(documentData.uri)}`,
            };
          }
        }
      }
    } catch (error) {
      ToastService.showError('Error getting files from storage');
    }

    return files;
  };

  // Map document types to API field names
  mapDocumentTypeToAPI = (docType) => {
    const mapping = {
      'profile': 'selfie',
      'aadhar': 'national_identity_card',
      'pan': 'pan_card',
      'drivingLicense': 'driving_license',
      'vehicleRC': 'vehicle_rc',
    };
    return mapping[docType] || null;
  };

  // Map job type to API format
  mapJobType = (jobType) => {
    const mapping = {
      'full_time': 'Full time (8 hours)',
      'part_time': 'Part time (4 hours)',
      'sunday_only': 'Weekend only (8/4 hours)',
    };
    return mapping[jobType] || '';
  };

  // Map vehicle type to API format
  mapVehicleType = (vehicle) => {
    const mapping = {
      'cycle': 'Electric cycle',
      'bike': 'Bike',
      'electric_bike': 'Electric bike',
      'electric_cycle': 'Electric cycle',
    };
    return mapping[vehicle] || '';
  };

  // Map shift to API format
  mapShift = (shift) => {
    const mapping = {
      'morning_7_11': 'Morning 7AM to Evening 11AM',
      'afternoon_11_3': 'Evening 11AM to Afternoon 3PM',
      'evening_4_8': 'Evening 4PM to Evening 8PM',
      'evening_8_12': 'Evening 8PM to Evening 12AM',
    };
    return mapping[shift] || '';
  };

  // Format date for API (YYYY-MM-DD)
  formatDateForAPI = (dateString) => {
    if (!dateString) return '';

    // If date is in DD/MM/YYYY format, convert to YYYY-MM-DD
    if (dateString.includes('/')) {
      const [day, month, year] = dateString.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    return dateString;
  };

  // Get file type from URI
  getFileType = (uri) => {
    const extension = this.getFileExtension(uri).toLowerCase();
    const typeMapping = {
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'pdf': 'application/pdf',
    };
    return typeMapping[extension] || 'image/jpeg';
  };

  // Get file extension from URI
  getFileExtension = (uri) => {
    return uri.split('.').pop() || 'jpg';
  };

  // Register delivery boy
  registerDeliveryBoy = async (formData) => {
    try {
      // Transform form data to API format (now async to load from storage)
      const apiData = await this.transformFormDataToAPI(formData);

      // Get files from storage
      const files = await this.getFilesFromStorage();
      // Call API
      const response = await deliveryAPI.registerDeliveryBoy(apiData, files);

      return response;
    } catch (error) {
      ToastService.showError('Registration error');
      throw error;
    }
  };
}

export default new RegistrationService();
