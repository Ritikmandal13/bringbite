import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  SafeAreaView,
  Modal,
  TouchableWithoutFeedback,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import { useAppDispatch } from '../../../store/hooks';
import { login } from '../../../store/slices/authSlice';
import axios from 'axios';
import { useAlert } from '../../../context/AlertContext';

const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

const RegistrationScreen = ({ route }: any) => {
  const phone = route?.params?.phone || '';
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { showAlert } = useAlert();

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    vehicleType: 'Bike',
    vehicleModel: '',
    vehicleNumber: '',
    panNumber: '',
    aadharNumber: ''
  });

  const [showVehicleDropdown, setShowVehicleDropdown] = useState(false);
  const [showCitySearch, setShowCitySearch] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const [predictions, setPredictions] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const vehicleTypes = ['Bike', 'Scooter', 'EV (Electric Vehicle)', 'Cycle'];

  const updateForm = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleCitySearch = async (query: string) => {
    setCitySearchQuery(query);
    if (query.trim().length < 2) {
      setPredictions([]);
      return;
    }

    setSearchLoading(true);
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&types=(cities)&key=${GOOGLE_MAPS_API_KEY}&components=country:in`
      );
      if (response.data.status === 'OK') {
        setPredictions(response.data.predictions);
      }
    } catch (error) {
      console.error('Google Maps Error:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  const selectCity = async (prediction: any) => {
    const mainText = prediction.structured_formatting.main_text; // e.g. "Mumbai"
    const secondaryText = prediction.structured_formatting.secondary_text; // e.g. "Maharashtra, India"
    
    // Extract State from secondary text (it's usually the part before "India")
    const statePart = secondaryText.split(',')[0].trim();
    
    updateForm('city', mainText);
    updateForm('state', statePart);
    
    setShowCitySearch(false);
    setPredictions([]);
    setCitySearchQuery('');
  };

  const handleRegister = async () => {
    const { fullName, email, address, city, state, vehicleNumber, panNumber, aadharNumber } = formData;

    // Full Name Validation
    if (fullName.trim().length < 3) {
      showAlert({ title: "Validation Error", message: "Please enter your full name (minimum 3 characters).", type: "error" });
      return;
    }

    // Email Validation (Optional but must be valid if provided)
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email)) {
      showAlert({ title: "Validation Error", message: "Please enter a valid email address.", type: "error" });
      return;
    }

    // Address Validation
    if (address.trim().length < 10) {
      showAlert({ title: "Validation Error", message: "Please enter your complete address (minimum 10 characters).", type: "error" });
      return;
    }

    // City & State Validation
    if (city.trim().length < 2 || state.trim().length < 2) {
      showAlert({ title: "Validation Error", message: "Please enter a valid city and state.", type: "error" });
      return;
    }

    // Vehicle Number Validation (Remove spaces, check length > 6)
    const vNum = vehicleNumber.replace(/\s/g, '');
    if (vNum.length < 6) {
      showAlert({ title: "Validation Error", message: "Please enter a valid vehicle number (e.g. MH12AB1234).", type: "error" });
      return;
    }

    // PAN Card Validation (5 Letters, 4 Numbers, 1 Letter)
    const pan = panNumber.trim().toUpperCase();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
      showAlert({ title: "Validation Error", message: "Please enter a valid 10-character PAN number.", type: "error" });
      return;
    }

    // Aadhar Card Validation (Exactly 12 Digits)
    const aadhar = aadharNumber.replace(/\s/g, '');
    if (!/^\d{12}$/.test(aadhar)) {
      showAlert({ title: "Validation Error", message: "Please enter a valid 12-digit Aadhar number.", type: "error" });
      return;
    }

    // Validation Passed! Navigate to Document Upload
    (navigation as any).navigate('DocumentUpload', { formData });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Complete Your Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
          
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Basic Details</Text>
            <Text style={styles.sectionSubtitle}>Please provide your information to continue</Text>
          </View>
          
          <View style={styles.form}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name <Text style={styles.required}>*</Text></Text>
              <TextInput 
                placeholder="Enter your full name" 
                style={styles.input} 
                value={formData.fullName}
                onChangeText={(text) => updateForm('fullName', text)}
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email (Optional)</Text>
              <TextInput 
                placeholder="Enter your email" 
                style={styles.input} 
                keyboardType="email-address"
                autoCapitalize="none"
                value={formData.email}
                onChangeText={(text) => updateForm('email', text)}
              />
            </View>

            {/* Address */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address <Text style={styles.required}>*</Text></Text>
              <TextInput 
                placeholder="Enter your address" 
                style={[styles.input, styles.textArea]} 
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={formData.address}
                onChangeText={(text) => updateForm('address', text)}
              />
            </View>

            {/* City & State (Row) */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>City <Text style={styles.required}>*</Text></Text>
                <TouchableOpacity 
                  style={styles.dropdownInput} 
                  onPress={() => setShowCitySearch(true)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dropdownText, !formData.city && { color: '#999' }]}>
                    {formData.city || 'City'}
                  </Text>
                  <Ionicons name="search" size={18} color="#666" />
                </TouchableOpacity>
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={styles.label}>State <Text style={styles.required}>*</Text></Text>
                <View style={[styles.input, { backgroundColor: '#F8FAFC', justifyContent: 'center' }]}>
                  <Text style={[styles.dropdownText, !formData.state && { color: '#999' }]}>
                    {formData.state || 'State'}
                  </Text>
                </View>
              </View>
            </View>

            {/* City Search Modal */}
            <Modal visible={showCitySearch} animationType="slide">
              <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
                <View style={styles.searchHeader}>
                  <TouchableOpacity onPress={() => setShowCitySearch(false)} style={styles.closeBtn}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                  </TouchableOpacity>
                  <TextInput
                    autoFocus
                    placeholder="Search for your city..."
                    style={styles.searchInput}
                    value={citySearchQuery}
                    onChangeText={handleCitySearch}
                  />
                  {searchLoading && <ActivityIndicator size="small" color={Colors.light.primary} />}
                </View>

                <ScrollView style={styles.predictionList} keyboardShouldPersistTaps="always">
                  {predictions.map((item, index) => (
                    <TouchableOpacity 
                      key={index} 
                      style={styles.predictionItem}
                      onPress={() => selectCity(item)}
                    >
                      <Ionicons name="location-sharp" size={20} color={Colors.light.primary} style={{ marginRight: 12 }} />
                      <View>
                        <Text style={styles.mainPredictionText}>{item.structured_formatting.main_text}</Text>
                        <Text style={styles.subPredictionText}>{item.structured_formatting.secondary_text}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                  {!searchLoading && citySearchQuery.length > 1 && predictions.length === 0 && (
                    <Text style={styles.noResultsText}>No cities found. Try typing another name.</Text>
                  )}
                </ScrollView>
              </SafeAreaView>
            </Modal>

            {/* Vehicle Type (Custom Dropdown) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Vehicle Type <Text style={styles.required}>*</Text></Text>
              <TouchableOpacity style={styles.dropdownInput} onPress={() => setShowVehicleDropdown(true)} activeOpacity={0.8}>
                <Text style={styles.dropdownText}>{formData.vehicleType}</Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Dropdown Modal */}
            <Modal visible={showVehicleDropdown} transparent animationType="fade">
              <TouchableOpacity 
                 style={styles.modalOverlay} 
                 activeOpacity={1} 
                 onPressOut={() => setShowVehicleDropdown(false)}
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Select Vehicle Type</Text>
                  {vehicleTypes.map((type) => (
                     <TouchableOpacity 
                       key={type} 
                       style={styles.modalItem}
                       onPress={() => {
                         updateForm('vehicleType', type);
                         setShowVehicleDropdown(false);
                       }}
                     >
                       <Text style={[styles.modalItemText, formData.vehicleType === type && styles.modalItemTextActive]}>
                         {type}
                       </Text>
                       {formData.vehicleType === type && (
                         <Ionicons name="checkmark-circle" size={20} color="#059669" />
                       )}
                     </TouchableOpacity>
                  ))}
                </View>
              </TouchableOpacity>
            </Modal>

            {/* Vehicle Model */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Vehicle Name/Model (Optional)</Text>
              <TextInput 
                placeholder="e.g., Honda Activa" 
                style={styles.input} 
                value={formData.vehicleModel}
                onChangeText={(text) => updateForm('vehicleModel', text)}
              />
            </View>

            {/* Vehicle Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Vehicle Number <Text style={styles.required}>*</Text></Text>
              <TextInput 
                placeholder="e.g., MH12AB1234" 
                style={styles.input} 
                autoCapitalize="characters"
                value={formData.vehicleNumber}
                onChangeText={(text) => updateForm('vehicleNumber', text)}
              />
            </View>

            {/* PAN Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>PAN Number <Text style={styles.required}>*</Text></Text>
              <TextInput 
                placeholder="ABCDE1234F" 
                style={styles.input} 
                autoCapitalize="characters"
                value={formData.panNumber}
                onChangeText={(text) => updateForm('panNumber', text)}
              />
            </View>

            {/* Aadhar Number */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Aadhar Number <Text style={styles.required}>*</Text></Text>
              <TextInput 
                placeholder="1234 5678 9012" 
                style={styles.input} 
                keyboardType="number-pad"
                maxLength={12}
                value={formData.aadharNumber}
                onChangeText={(text) => updateForm('aadharNumber', text)}
              />
            </View>

          </View>
        </ScrollView>
      
      {/* Footer Continue Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.continueButton} onPress={handleRegister}>
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingBottom: 120, // Increased to clear the fixed footer at the bottom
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
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 55,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 15,
    height: 'auto',
  },
  dropdownInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 55,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  continueButton: {
    backgroundColor: '#059669', // Match the green button from sketch
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalItemText: {
    fontSize: 16,
    color: '#444',
  },
  modalItemTextActive: {
    color: '#059669',
    fontWeight: 'bold',
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    backgroundColor: '#fff',
  },
  closeBtn: {
    padding: 5,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 10,
  },
  predictionList: {
    padding: 10,
  },
  predictionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mainPredictionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  subPredictionText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  noResultsText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#94A3B8',
    fontSize: 15,
  }
});

export default RegistrationScreen;
