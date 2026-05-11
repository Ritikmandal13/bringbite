import AsyncStorage from '@react-native-async-storage/async-storage';

class FormStorageService {
  // Storage keys
  STORAGE_KEYS = {
    FORM_DATA: 'form_data',
    PERSONAL_INFO: 'personal_info',
    LOCATION: 'location',
    VEHICLE: 'vehicle',
    JOB_TYPE: 'job_type',
    SHIFT: 'shift',
    ACCOUNT_DETAILS: 'account_details',
  };

  // Save complete form data
  saveFormData = async (formData) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.FORM_DATA, JSON.stringify(formData));
    } catch (error) {
      console.error('Error saving form data:', error);
    }
  };

  // Load complete form data
  loadFormData = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.FORM_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading form data:', error);
      return null;
    }
  };

  // Save personal info
  savePersonalInfo = async (personalInfo) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.PERSONAL_INFO, JSON.stringify(personalInfo));
    } catch (error) {
      console.error('Error saving personal info:', error);
    }
  };

  // Load personal info
  loadPersonalInfo = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.PERSONAL_INFO);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading personal info:', error);
      return null;
    }
  };

  // Save location data
  saveLocation = async (locationData) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.LOCATION, JSON.stringify(locationData));
    } catch (error) {
      console.error('Error saving location data:', error);
    }
  };

  // Load location data
  loadLocation = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.LOCATION);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading location data:', error);
      return null;
    }
  };

  // Save vehicle selection
  saveVehicle = async (vehicle) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.VEHICLE, JSON.stringify(vehicle));
    } catch (error) {
      console.error('Error saving vehicle data:', error);
    }
  };

  // Load vehicle selection
  loadVehicle = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.VEHICLE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading vehicle data:', error);
      return null;
    }
  };

  // Save job type
  saveJobType = async (jobType) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.JOB_TYPE, JSON.stringify(jobType));
    } catch (error) {
      console.error('Error saving job type:', error);
    }
  };

  // Load job type
  loadJobType = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.JOB_TYPE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading job type:', error);
      return null;
    }
  };

  // Save shift selection
  saveShift = async (shift) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.SHIFT, JSON.stringify(shift));
    } catch (error) {
      console.error('Error saving shift data:', error);
    }
  };

  // Load shift selection
  loadShift = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.SHIFT);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading shift data:', error);
      return null;
    }
  };

  // Save account details
  saveAccountDetails = async (accountDetails) => {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEYS.ACCOUNT_DETAILS, JSON.stringify(accountDetails));
    } catch (error) {
      console.error('Error saving account details:', error);
    }
  };

  // Load account details
  loadAccountDetails = async () => {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEYS.ACCOUNT_DETAILS);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading account details:', error);
      return null;
    }
  };

  // Clear all form data including verification responses
  clearAllData = async () => {
    try {
      // Clear form data keys
      await AsyncStorage.multiRemove([
        this.STORAGE_KEYS.FORM_DATA,
        this.STORAGE_KEYS.PERSONAL_INFO,
        this.STORAGE_KEYS.LOCATION,
        this.STORAGE_KEYS.VEHICLE,
        this.STORAGE_KEYS.JOB_TYPE,
        this.STORAGE_KEYS.SHIFT,
        this.STORAGE_KEYS.ACCOUNT_DETAILS,
        // Clear verification responses
        'pan_verification_response',
        'dl_verification_response',
        'rc_verification_response',
        'bank_verification_response',
        'aadhar_verification_response',
        // Clear additional verification details
        'pan_verification_details',
        'dl_verification_details',
        'rc_verification_details',
        'bank_verification_details',
        'aadhar_verification_details',
      ]);
     
    } catch (error) {
      console.error('Error clearing form data:', error);
    }
  };

  // Load all saved data
  loadAllData = async () => {
    try {
      const [
        formData,
        personalInfo,
        location,
        vehicle,
        jobType,
        shift,
        accountDetails,
      ] = await Promise.all([
        this.loadFormData(),
        this.loadPersonalInfo(),
        this.loadLocation(),
        this.loadVehicle(),
        this.loadJobType(),
        this.loadShift(),
        this.loadAccountDetails(),
      ]);

      return {
        formData,
        personalInfo,
        location,
        vehicle,
        jobType,
        shift,
        accountDetails,
      };
    } catch (error) {
      console.error('Error loading all data:', error);
      return null;
    }
  };
}

export default new FormStorageService();
