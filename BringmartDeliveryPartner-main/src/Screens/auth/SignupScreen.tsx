import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';
import { locationAPI } from '../../Api/api';
import {
  LocationStep,
  AreaStep,
  PersonalInfoStep,
  VehicleStep,
  DocumentUploadStep,
  JobTypeStep,
  ShiftStep,
  AccountDetailsStep,
} from '../../Components/Auth';
import { ChevronLeft, MessageCircle, Moon, Sun } from 'react-native-feather';
import { useToast } from '../../Contexts/ToastContext';
import { PageLoader } from '../../Components/Common';
import ProtectedRoute from '../../Components/Auth/ProtectedRoute';
import RegistrationService from '../../Services/RegistrationService';
import FormStorageService from '../../Services/FormStorageService';
import DocumentStorageService from '../../Services/DocumentStorageService';
import { useTheme } from '../../Contexts/ThemeContext';

type RootStackParamList = {
  Introduction: undefined;
  Login: undefined;
  OtpVerification: {
    mobileNumber: string;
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
  Main: undefined;
  RegistrationSuccess: undefined;
  Dashboard: undefined;
};

type SignupScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Signup'>;

interface FormData {
  // Step 1: Location
  city: string;
  cityId: number;
  // Step 2: Area
  area: string;

  // Step 2: Personal Info
  name: string;
  dateOfBirth: string;
  mobileNumber: string;
  email: string;
  fatherName: string;
  gender: string;

  // Step 3: Vehicle
  vehicle: string;

  // Step 4: Document Upload
  uploadedDocuments: {
    profile: boolean;
    aadhar: boolean;
    pan: boolean;
    drivingLicense: boolean;
    vehicleRC: boolean;
  };

  // Step 5: Job Type
  jobType: string;

  // Step 6: Shift
  shift: string;

  // Step 7: Account Details
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
}

const SignupScreen: React.FC = () => {
  const navigation = useNavigation<SignupScreenNavigationProp>();
  const route = useRoute();
  const { top, bottom } = useSafeAreaInsets();
  const { theme, isDark, toggleTheme } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    city: '',
    cityId: 1, // Default city ID
    area: '',
    name: '',
    dateOfBirth: '',
    mobileNumber: '',
    email: '',
    fatherName: '',
    gender: '',
    vehicle: '',
    uploadedDocuments: {
      profile: false,
      aadhar: false,
      pan: false,
      drivingLicense: false,
      vehicleRC: false,
    },
    jobType: '',
    shift: '',
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
  });
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [isAreaLoading, setIsAreaLoading] = useState(false);
  const [isPersonalInfoValid, setIsPersonalInfoValid] = useState(false);
  const [isVehicleValid, setIsVehicleValid] = useState(false);
  const [isDocumentValid, setIsDocumentValid] = useState(false);
  const [isJobTypeValid, setIsJobTypeValid] = useState(false);
  const [isShiftValid, setIsShiftValid] = useState(false);
  const [isAccountValid, setIsAccountValid] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { showToast } = useToast(); 

  // Memoize validation callbacks to prevent infinite re-renders
  const handleVehicleValidation = useCallback((isValid: boolean) => {
    setIsVehicleValid(isValid);
  }, []);

  const handleDocumentValidation = useCallback((isValid: boolean) => {
    setIsDocumentValid(isValid);
  }, []);

  const handleJobTypeValidation = useCallback((isValid: boolean) => {
    setIsJobTypeValid(isValid);
  }, []);

  const handleShiftValidation = useCallback((isValid: boolean) => {
    setIsShiftValid(isValid);
  }, []);

  const handleAccountValidation = useCallback((isValid: boolean) => { 
    setIsAccountValid(isValid);

  }, []);

  useEffect(() => {
    // Load saved data on component mount
    loadSavedData();
    // Auto-detect location on component mount
    detectLocation();
  }, []);

  // Load saved data from local storage
  const loadSavedData = async () => {
    try {
      const savedData = await FormStorageService.loadAllData();
      if (savedData) {
        // Merge formData with separately stored fields
        const mergedFormData = {
          ...savedData.formData,
        };
        
        // Merge job type if stored separately
        if (savedData.jobType) {
          mergedFormData.jobType = savedData.jobType || mergedFormData.jobType || '';
        }
        
        // Merge shift if stored separately
        if (savedData.shift) {
          mergedFormData.shift = savedData.shift || mergedFormData.shift || '';
        }
        
        // Merge account details if they exist
        if (savedData.accountDetails) {
          mergedFormData.bankName = savedData.accountDetails.bankName || mergedFormData.bankName || '';
          mergedFormData.accountHolderName = savedData.accountDetails.accountHolderName || mergedFormData.accountHolderName || '';
          mergedFormData.accountNumber = savedData.accountDetails.accountNumber || mergedFormData.accountNumber || '';
          mergedFormData.ifscCode = savedData.accountDetails.ifscCode || mergedFormData.ifscCode || '';
        }
        
        setFormData(mergedFormData);
       
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
  };

  useEffect(() => {
    // Handle navigation parameters from camera capture and Aadhar verification
    const params = route.params as {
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



    if (params?.profileUploaded) {

      // Update profile document status to uploaded
      setFormData(prev => {
        const updated = {
          ...prev,
          uploadedDocuments: {
            ...prev.uploadedDocuments,
            profile: true,
          }
        };

        return updated;
      });
      // Navigate to document upload step (step 5)
      setCurrentStep(5);
    }

    if (params?.aadharVerified) {

      // Update Aadhar document status to verified
      setFormData(prev => {
        const updated = {
          ...prev,
          uploadedDocuments: {
            ...prev.uploadedDocuments,
            aadhar: true,
          }
        };

        return updated;
      });
      // Navigate to document upload step (step 5)
      setCurrentStep(5);
    }

    if (params?.panVerified) {

      // Update PAN document status to verified
      setFormData(prev => {
        const updated = {
          ...prev,
          uploadedDocuments: {
            ...prev.uploadedDocuments,
            pan: true,
          }
        };
        return updated;
      });
      // Navigate to document upload step (step 5)
      setCurrentStep(5);
    }

    if (params?.drivingLicenseVerified) {
      // Update Driving License document status to verified
      setFormData(prev => {
        const updated = {
          ...prev,
          uploadedDocuments: {
            ...prev.uploadedDocuments,
            drivingLicense: true,
          }
        };
        return updated;
      });
      // Navigate to document upload step (step 5)
      setCurrentStep(5);
    }

    if (params?.vehicleRCVerified) {
      // Update Vehicle RC document status to verified
      setFormData(prev => {
        const updated = {
          ...prev,
          uploadedDocuments: {
            ...prev.uploadedDocuments,
            vehicleRC: true,
          }
        };
        return updated;
      });
      // Navigate to document upload step (step 5)
      setCurrentStep(5);
    }

    if (params?.showDocumentUpload) {
      // Navigate to document upload step (step 5) for manual uploads
      setCurrentStep(5);
    }
  }, [route.params]);

  const detectLocation = async (selectedLocation?: string, coordinates?: { latitude: number; longitude: number }) => {
    try {
      setIsLocationLoading(true);

      // If location is selected from modal
      if (selectedLocation && coordinates) {
        setFormData(prev => ({ ...prev, city: selectedLocation }));
        setIsLocationLoading(false);
        return;
      }

      // Auto-detect location
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location to detect your city.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          // Get current position
          Geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              try {
                const cityData = await locationAPI.getCityFromCoordinates(latitude, longitude);
                setFormData(prev => ({ ...prev, city: cityData.location }));
              } catch (error) {
                console.error('Error getting city from coordinates:', error);
                const coordString = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
                setFormData(prev => ({ ...prev, city: coordString }));
              } finally {
                setIsLocationLoading(false);
              }
            },
            (error) => {
              setIsLocationLoading(false);
              showToast('Unable to get your location. Please try again.', 'error');
            },
            {
              enableHighAccuracy: true,
              maximumAge: 10000,
            }
          );
        } else {
          setIsLocationLoading(false);
          showToast('Location permission is required to detect your city.', 'warning');
        }
      }
    } catch (err) {
      setIsLocationLoading(false);
    }
  };

  const detectArea = async (selectedArea?: string, coordinates?: { latitude: number; longitude: number }) => {
    try {
      setIsAreaLoading(true);
      if (selectedArea) {
        setFormData(prev => ({ ...prev, area: selectedArea }));
        return;
      }
      // If only coordinates provided, reverse geocode and extract sublocality as area
      if (coordinates) {
        try {
          const cityData = await locationAPI.getCityFromCoordinates(coordinates.latitude, coordinates.longitude);
          const details: any = cityData?.details || {};
          const combined = [details?.sublocality_level_2, details?.sublocality_level_1]
            .filter(Boolean)
            .join(', ');
          const areaFormatted = combined || details?.locality || '';
          if (areaFormatted) {
            setFormData(prev => ({ ...prev, area: areaFormatted }));
          }
        } catch (e) {
          // swallow and let auto-detect path handle
        }
        return;
      }
    } finally {
      setIsAreaLoading(false);
    }
  };

  // Auto-detect area when entering step 2 (AreaStep)
  useEffect(() => {
    const autoDetectArea = async () => {
      if (currentStep !== 2 || formData.area) return;
      try {
        setIsAreaLoading(true);
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: 'Location Permission',
              message: 'This app needs access to your location to detect your area.',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );

          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            Geolocation.getCurrentPosition(
              async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                  const cityData = await locationAPI.getCityFromCoordinates(latitude, longitude);
                  const details: any = cityData?.details || {};
                  const combined = [details?.sublocality_level_2, details?.sublocality_level_1]
                    .filter(Boolean)
                    .join(', ');
                  const areaFormatted = combined || details?.locality || '';
                  if (areaFormatted) {
                    setFormData(prev => ({ ...prev, area: areaFormatted }));
                  }
                } catch (error) {
                  // ignore; user can manually select
                } finally {
                  setIsAreaLoading(false);
                }
              },
              () => {
                setIsAreaLoading(false);
              },
              {
                enableHighAccuracy: true,
                maximumAge: 10000,
              }
            );
          } else {
            setIsAreaLoading(false);
          }
        } else {
          setIsAreaLoading(false);
        }
      } catch {
        setIsAreaLoading(false);
      }
    };

    autoDetectArea();
  }, [currentStep, formData.area]);



  const updateFormData = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      // If job type is changed from part_time to something else, reset shift selection
      if (field === 'jobType' && prev.jobType === 'part_time' && value !== 'part_time') {
        newData.shift = '';
      }

      // Save to local storage
      FormStorageService.saveFormData(newData);

      // Save individual step data
      if (field === 'name' || field === 'dateOfBirth' || field === 'mobileNumber' || 
          field === 'email' || field === 'fatherName' || field === 'gender') {
        FormStorageService.savePersonalInfo({
          name: newData.name,
          dateOfBirth: newData.dateOfBirth,
          mobileNumber: newData.mobileNumber,
          email: newData.email,
          fatherName: newData.fatherName,
          gender: newData.gender,
        });
      } else if (field === 'city' || field === 'cityId' || field === 'area') {
        FormStorageService.saveLocation({
          city: newData.city,
          cityId: newData.cityId,
          area: newData.area,
        });
      } else if (field === 'vehicle') {
        FormStorageService.saveVehicle(newData.vehicle);
      } else if (field === 'jobType') {
        FormStorageService.saveJobType(newData.jobType);
      } else if (field === 'shift') {
        FormStorageService.saveShift(newData.shift);
      } else if (field === 'bankName' || field === 'accountHolderName' || field === 'accountNumber' || field === 'ifscCode') {
        FormStorageService.saveAccountDetails({
          bankName: newData.bankName,
          accountHolderName: newData.accountHolderName,
          accountNumber: newData.accountNumber,
          ifscCode: newData.ifscCode,
        });
      }

      return newData;
    });
  }, []);

  const nextStep = () => {
    if (currentStep === 6) {
      // After JobType step (step 6): if not part_time, skip to AccountDetails (step 7)
      if (formData.jobType !== 'part_time') {
        setCurrentStep(7);
      } else {
        // If part_time, go to Shift step (step 7)
        setCurrentStep(7);
      }
    } else if (currentStep === 7) {
      // After Shift step (step 7) or if skipped Shift: go to AccountDetails (step 8)
      if (formData.jobType === 'part_time') {
        setCurrentStep(8);
      } else {
        // If already on AccountDetails (step 7 for non part_time), submit
        handleSubmit();
      }
    } else if (currentStep === 8) {
      // On AccountDetails step (step 8 for part_time), submit
      handleSubmit();
    } else if (currentStep < 8) {
      // For all other steps, just move to next step
      setCurrentStep(currentStep + 1);
    } else {
      // Submit form
      handleSubmit();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      // If we're on AccountDetails step (step 8 for part_time or step 7 for non part_time), go back appropriately
      if (currentStep === 8 && formData.jobType === 'part_time') {
        // From AccountDetails (step 8), go back to Shift (step 7)
        setCurrentStep(7);
      } else if (currentStep === 7 && formData.jobType !== 'part_time') {
        // From AccountDetails (step 7 for non part_time), go back to JobType (step 6)
        setCurrentStep(6);
      } else if (currentStep === 7 && formData.jobType === 'part_time') {
        // From Shift (step 7), go back to JobType (step 6)
        setCurrentStep(6);
      } else {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);     
   
      
      // Call registration API
      const response = await RegistrationService.registerDeliveryBoy(formData);
      
      if (response.status === 1) {
        // Clear all form data and documents from storage on successful registration
        await FormStorageService.clearAllData();
        await DocumentStorageService.clearAllDocuments();
        
        navigation.navigate('RegistrationSuccess');
      } else {
        setIsLoading(false);
        const message = typeof response.message === 'string' ? response.message : 'Registration failed. Please try again.';
        showToast(message, 'error');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setIsLoading(false);
      showToast('Registration failed. Please check your internet connection and try again.', 'error');
    }
  };

  const renderProgressBar = () => {
    // Insert Area step after Location
    const totalSteps = formData.jobType === 'part_time' ? 8 : 7;
    const steps = formData.jobType === 'part_time' ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7];

    return (
      <View style={styles.progressContainer}>
        {steps.map((step) => (
          <View
            key={step}
            style={[
              styles.progressBar,
              step <= currentStep 
                ? [styles.progressBarActive, { backgroundColor: theme.colors.primary }]
                : [styles.progressBarInactive, { backgroundColor: theme.colors.outline }]
            ]}
          />
        ))}
      </View>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <LocationStep
            city={formData.city}
            isLocationLoading={isLocationLoading}
            onDetectLocation={detectLocation}
          />
        );
      case 2:
        return (
          <AreaStep
            city={formData.city}
            area={formData.area}
            isAreaLoading={isAreaLoading}
            onDetectArea={detectArea}
          />
        );
      case 3:
        return (
          <PersonalInfoStep
            formData={{
              name: formData.name,
              dateOfBirth: formData.dateOfBirth,
              mobileNumber: formData.mobileNumber,
              email: formData.email,
              fatherName: formData.fatherName,
              gender: formData.gender,
            }}
            updateFormData={updateFormData}
            onValidationChange={setIsPersonalInfoValid}
          />
        );
      case 4:
        return (
          <VehicleStep
            selectedVehicle={formData.vehicle}
            updateFormData={updateFormData}
            onValidationChange={handleVehicleValidation}
          />
        );
      case 5:
        return (
          <DocumentUploadStep
            selectedVehicle={formData.vehicle}
            updateFormData={updateFormData}
            onValidationChange={handleDocumentValidation}
          />
        );
      case 6:
        return (
          <JobTypeStep
            selectedJobType={formData.jobType}
            updateFormData={updateFormData}
            onValidationChange={handleJobTypeValidation}
          />
        );
      case 7:
        // Only show shift step if job type is part_time
        if (formData.jobType === 'part_time') {
          return (
            <ShiftStep
              selectedShift={formData.shift}
              updateFormData={updateFormData}
              onValidationChange={handleShiftValidation}
            />
          );
        } else {
          // If not part_time, this shouldn't happen due to navigation logic, but fallback to AccountDetails
          return (
            <AccountDetailsStep
              formData={{
                bankName: formData.bankName,
                accountHolderName: formData.accountHolderName,
                accountNumber: formData.accountNumber,
                ifscCode: formData.ifscCode,
              }}
              updateFormData={updateFormData}
              onValidationChange={handleAccountValidation}
            />
          );
        }
      case 8:
        return (
          <AccountDetailsStep
            formData={{
              bankName: formData.bankName,
              accountHolderName: formData.accountHolderName,
              accountNumber: formData.accountNumber,
              ifscCode: formData.ifscCode,
            }}
            updateFormData={updateFormData}
            onValidationChange={handleAccountValidation}
          />
        );
      default:
        return (
          <LocationStep
            city={formData.city}
            isLocationLoading={isLocationLoading}
            onDetectLocation={detectLocation}
          />
        );
    }
  };

  return (
    <ProtectedRoute requireAuth={false}>
      <View style={[styles.container, { backgroundColor: isDark ? theme.colors.background : theme.colors.surface }]}>
      <StatusBar 
        barStyle={isDark ? "light-content" : "dark-content"} 
        backgroundColor={theme.colors.background} 
      />

      {/* Header */}
      <View style={[styles.header, { paddingTop: top, backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => currentStep === 1 ? navigation.goBack() : prevStep()}
          activeOpacity={0.8}
        >
          <ChevronLeft width={16} height={16} stroke={theme.colors.onSurface} />
        </TouchableOpacity>

        {renderProgressBar()}

        <View style={styles.headerRightButtons}>
          <TouchableOpacity
            style={[styles.themeToggleButton, { backgroundColor: theme.colors.surfaceVariant }]}
            onPress={() => toggleTheme(isDark ? 'light' : 'dark')}
            activeOpacity={0.8}
          >
            {isDark ? (
              <Sun width={16} height={16} stroke={theme.colors.onSurface} />
            ) : (
              <Moon width={16} height={16} stroke={theme.colors.onSurface} />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.helpButton}>
            <MessageCircle width={16} height={16} stroke={COLORS.white} />
            <Text style={styles.helpText}>Help</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {renderCurrentStep()}
      </View>

      {/* Continue Button */}
      <View style={[styles.footer, { paddingBottom: bottom, backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            { backgroundColor: theme.colors.primary },
            ((!formData.city || isLocationLoading) && currentStep === 1) && styles.continueButtonDisabled,
            ((!formData.area || isAreaLoading) && currentStep === 2) && styles.continueButtonDisabled,
            (currentStep === 3 && !isPersonalInfoValid) && styles.continueButtonDisabled,
            (currentStep === 4 && !isVehicleValid) && styles.continueButtonDisabled,
            (currentStep === 5 && !isDocumentValid) && styles.continueButtonDisabled,
            (currentStep === 6 && !isJobTypeValid) && styles.continueButtonDisabled,
            (currentStep === 7 && formData.jobType === 'part_time' && !isShiftValid) && styles.continueButtonDisabled,
            (currentStep === 7 && formData.jobType !== 'part_time' && !isAccountValid) && styles.continueButtonDisabled,
            (currentStep === 8 && formData.jobType === 'part_time' && !isAccountValid) && styles.continueButtonDisabled
          ]}
          onPress={nextStep}
          disabled={
            ((!formData.city || isLocationLoading) && currentStep === 1) ||
            ((!formData.area || isAreaLoading) && currentStep === 2) ||
            (currentStep === 3 && !isPersonalInfoValid) ||
            (currentStep === 4 && !isVehicleValid) ||
            (currentStep === 5 && !isDocumentValid) ||
            (currentStep === 6 && !isJobTypeValid) ||
            (currentStep === 7 && formData.jobType === 'part_time' && !isShiftValid) ||
            (currentStep === 7 && formData.jobType !== 'part_time' && !isAccountValid) ||
            (currentStep === 8 && formData.jobType === 'part_time' && !isAccountValid)
          }
          activeOpacity={0.8}
        >
          <Text style={[styles.continueButtonText, { color: theme.colors.onPrimary }]}>
            {(currentStep === 8 || (currentStep === 7 && formData.jobType !== 'part_time')) ? 'Create Account' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Page Loader */}
      <PageLoader
        visible={isLoading}
        title="Creating Account"
        subtitle="Please wait while we process your registration..."
      />

      </View>
    </ProtectedRoute>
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
    paddingBottom: hp('2%'),
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  themeToggleButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: moderateScale(20),
    color: COLORS.gray700,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: wp('4%'),
  },
  progressBar: {
    flex: 1,
    height: moderateScale(4),
    borderRadius: moderateScale(2),
    marginHorizontal: scale(2),
  },
  progressBarActive: {
    // backgroundColor will be set dynamically
  },
  progressBarInactive: {
    // backgroundColor will be set dynamically
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(SPACING.sm),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.md,
  },
  helpIcon: {
    fontSize: moderateScale(16),
    marginRight: scale(4),
  },
  helpText: {
    fontSize: moderateScale(12),
    color: COLORS.white,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: wp('4%'),
  },

  footer: {
    paddingHorizontal: wp('4%'),
    marginBottom: verticalScale(SPACING.sm),
  },
  continueButton: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: verticalScale(SPACING.sm),
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.gray300,
  },
  continueButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '600',
  },
});

export default SignupScreen;
