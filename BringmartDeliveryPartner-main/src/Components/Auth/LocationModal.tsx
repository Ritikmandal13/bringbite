import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '../../Constants/constants';
import { APP_CONFIG } from '../../Config/config';
import { Search, X, MapPin, Globe, Map } from 'react-native-feather';
import { useToast } from '../../Contexts/ToastContext';
import { locationAPI } from '../../Api/api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../Contexts/ThemeContext';

interface LocationModalProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelect: (location: string, coordinates?: { latitude: number; longitude: number }) => void;
  availableCities?: any[];
}

interface PlacePrediction {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

const LocationModal: React.FC<LocationModalProps> = ({
  visible,
  onClose,
  onLocationSelect,
  availableCities: propAvailableCities = [],
}) => {
  const { theme, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [showAvailableCities, setShowAvailableCities] = useState(false);
  const [availableCities, setAvailableCities] = useState(propAvailableCities);
  const [allCities, setAllCities] = useState(propAvailableCities);
  const searchTimeoutRef = useRef<any>(null);
  const { top, bottom } = useSafeAreaInsets();

  const { showToast } = useToast();

  // Debounced search function
  const searchPlaces = async (query: string) => {
    if (!query.trim()) {
      setPredictions([]);
      return;
    }

    try {
      setIsLoading(true);
      const url = `${APP_CONFIG.googleMaps.apiPlacesAutocomplete}${encodeURIComponent(query)}&types=(cities)&components=country:in`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        setPredictions(data.predictions || []);
      } else {
        setPredictions([]);
      }
    } catch (error) {
      showToast('Error searching places', 'error');
      setPredictions([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search input changes with debouncing
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      if (text.trim()) {
        // Search within available cities instead of Google Places
        searchCities(text);
        setShowAvailableCities(true);
      } else {
        // When search is cleared, show all cities again
        setAvailableCities(allCities);
        setShowAvailableCities(true);
        setSelectedLocation('');
        setSelectedCity(null);
      }
    }, 300);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setAvailableCities(allCities);
    setShowAvailableCities(true);
    setSelectedLocation('');
    setSelectedCity(null);

    // Clear any pending search timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  };

  // Search within available cities
  const searchCities = (query: string) => {
    if (!query.trim()) {
      setAvailableCities(allCities);
      return;
    }

    const filteredCities = allCities.filter(city =>
      city.name.toLowerCase().includes(query.toLowerCase()) ||
      city.state.toLowerCase().includes(query.toLowerCase())
    );

    setAvailableCities(filteredCities);
  };

  // Handle available city selection
  const handleAvailableCitySelect = (city: any) => {
    const cityName = `${city.name}, ${city.state}`;
    setSelectedLocation(cityName);
    setSelectedCity(city);
  };

  // Handle continue button
  const handleContinue = () => {
    if (selectedCity) {
      const coordinates = {
        latitude: parseFloat(selectedCity.latitude),
        longitude: parseFloat(selectedCity.longitude)
      };
      onLocationSelect(selectedLocation, coordinates);
      onClose();
    }
  };

  // Get coordinates for selected place
  const getPlaceCoordinates = async (placeId: string, description: string) => {
    try {
      setIsLoading(true);
      const url = `${APP_CONFIG.googleMaps.apiGeoCodePlaceNameByPlaceId}${placeId}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.result && data.result.geometry) {
        const { lat, lng } = data.result.geometry.location;
        setSelectedLocation(description);
        onLocationSelect(description, { latitude: lat, longitude: lng });
        onClose();
      } else {
        showToast('Unable to get location coordinates', 'error');
      }
    } catch (error) {
      showToast('Error getting place coordinates', 'error');
      showToast('Unable to get location coordinates', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle place selection
  const handlePlaceSelect = (place: PlacePrediction) => {
    getPlaceCoordinates(place.place_id, place.description);
  };

  // Clear search when modal closes
  useEffect(() => {
    if (!visible) {
      setSearchQuery('');
      setPredictions([]);
      setSelectedLocation('');
      setSelectedCity(null);
      setShowAvailableCities(false);
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    } else {
      // Show available cities when modal opens
      setShowAvailableCities(true);
    }
  }, [visible]);

  // Update available cities when props change
  useEffect(() => {
    setAvailableCities(propAvailableCities);
    setAllCities(propAvailableCities);
  }, [propAvailableCities]);

  // Load available cities when modal opens
  useEffect(() => {
    if (visible) {
      // Always fetch cities when modal opens
      loadAvailableCities();
    }
  }, [visible]);

  // Load available cities from API
  const loadAvailableCities = async () => {
    try {
      setIsLoading(true);     
      const response = await locationAPI.getCities();    
           
      if (response.status === 1 && response.data) {
        setAvailableCities(response.data);
        setAllCities(response.data); // Store all cities for searching
      } else {
        showToast('No cities available', 'error');
      }
    } catch (error) {
      showToast('Error loading cities', 'error');
      showToast('Unable to load available cities. Tap retry to try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Manual retry function
  const handleRetry = async () => {
    await loadAvailableCities();
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      style={{ paddingTop: top, paddingBottom: bottom }}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={[styles.modalContainer, { paddingBottom: bottom, backgroundColor: theme.colors.surface }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.colors.outline }]}>
            <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>Select Location</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X width={20} height={20} stroke={theme.colors.onSurface} />
            </TouchableOpacity>
          </View>

          {/* Search Input */}
          <View style={styles.searchContainer}>
            <View style={[
              styles.searchInputContainer,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outline
              }
            ]}>
              <View style={styles.searchIconContainer}>
                <Search width={20} height={20} stroke={theme.colors.onSurfaceVariant} />
              </View>
              <TextInput
                style={[styles.searchInput, { color: theme.colors.onSurface }]}
                placeholder="Search your city..."
                placeholderTextColor={theme.colors.onSurfaceVariant}
                value={searchQuery}
                onChangeText={handleSearchChange}
                autoFocus={false}
                returnKeyType="search"
                blurOnSubmit={false}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity
                  style={styles.clearIconContainer}
                  onPress={handleClearSearch}
                >
                  <X width={18} height={18} stroke={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              )}
              {isLoading && (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              )}
            </View>
          </View>

          {/* Content Area */}
          <View style={[styles.contentArea, { paddingBottom: bottom }]}>
            {/* Available Cities List */}
            {showAvailableCities && (
              <View style={styles.availableCitiesContainer}>
                {isLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading cities...</Text>
                  </View>
                ) : availableCities.length > 0 ? (
                  <FlatList
                    data={availableCities}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item, index }) => {
                      const isSelected = selectedCity && selectedCity.id === item.id;
                      return (
                        <TouchableOpacity
                          style={[styles.cityItem, { borderBottomColor: theme.colors.outline }]}
                          onPress={() => handleAvailableCitySelect(item)}
                        >
                          <View style={styles.cityItemContent}>
                            <Text style={[styles.cityItemName, { color: theme.colors.onSurface }]}>{item.name.toUpperCase()}</Text>
                            <Text style={[styles.cityItemState, { color: theme.colors.onSurfaceVariant }]}>{item.state}</Text>
                          </View>
                          <View style={styles.radioButton}>
                            <View style={[
                              styles.radioButtonOuter,
                              { borderColor: theme.colors.outline },
                              isSelected && [
                                styles.radioButtonOuterSelected,
                                { borderColor: theme.colors.primary }
                              ]
                            ]}>
                              {isSelected && <View style={[styles.radioButtonInner, { backgroundColor: theme.colors.primary }]} />}
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    }}
                    showsVerticalScrollIndicator={false}
                  />
                ) : (
                  <View style={styles.noCitiesContainer}>
                    <Text style={[styles.noCitiesText, { color: theme.colors.onSurfaceVariant }]}>Unable to load cities</Text>
                    <TouchableOpacity
                      style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
                      onPress={handleRetry}
                      disabled={isLoading}
                    >
                      <Text style={[styles.retryButtonText, { color: theme.colors.onPrimary }]}>
                        {isLoading ? 'Retrying...' : 'Retry'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Continue Button - Always Fixed at Bottom */}
          <View style={[styles.continueButtonContainer, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.outline }]}>
            <TouchableOpacity
              style={[
                styles.continueButton,
                { backgroundColor: theme.colors.primary },
                !selectedLocation && [
                  styles.continueButtonDisabled,
                  { backgroundColor: theme.colors.surfaceVariant }
                ]
              ]}
              onPress={handleContinue}
              disabled={!selectedLocation}
            >
              <Text style={[
                styles.continueButtonText,
                { color: theme.colors.onPrimary },
                !selectedLocation && [
                  styles.continueButtonTextDisabled,
                  { color: theme.colors.onSurfaceVariant }
                ]
              ]}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    height: hp('100%'),
    flex: 1,
    ...SHADOWS.lg,
  },
  contentArea: {
    flex: 1,
    paddingBottom: verticalScale(0), // Add padding to account for fixed button
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.sm),
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: TYPOGRAPHY.h5.fontWeight,
  },
  closeButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchContainer: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.sm),
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: scale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    borderWidth: 1,
  },
  searchIconContainer: {
    marginRight: scale(SPACING.sm),
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    paddingVertical: verticalScale(0),
  },
  clearIconContainer: {
    marginLeft: scale(SPACING.sm),
    marginRight: scale(SPACING.xs),
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(0),
  },

  // Available Cities Styles
  availableCitiesContainer: {
    paddingHorizontal: wp('4%'),
    paddingBottom: verticalScale(SPACING.md),
  },
  availableCitiesTitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: 'bold',
    marginBottom: verticalScale(SPACING.xs),
    textAlign: 'center',
  },
  availableCitiesSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginBottom: verticalScale(SPACING.lg),
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    marginTop: verticalScale(SPACING.sm),
  },
  noCitiesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xl),
    paddingHorizontal: wp('4%'),
  },
  noCitiesText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.md),
  },
  retryButton: {
    paddingHorizontal: scale(SPACING.lg),
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    minWidth: scale(100),
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.button.fontSize),
    fontWeight: TYPOGRAPHY.button.fontWeight,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: scale(SPACING.sm),
    borderBottomWidth: 1,
  },
  cityItemContent: {
    flex: 1,
  },
  cityItemName: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: '500',
  },
  cityItemState: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(2),
  },
  radioButton: {
    marginLeft: scale(SPACING.sm),
  },
  radioButtonOuter: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonOuterSelected: {
    // borderColor will be set dynamically
  },
  radioButtonInner: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },

  // Continue Button Styles
  continueButtonContainer: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.sm),
    borderTopWidth: 1,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  continueButton: {
    paddingVertical: verticalScale(SPACING.sm),
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonDisabled: {
    // backgroundColor will be set dynamically
  },
  continueButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: '500',
  },
  continueButtonTextDisabled: {
    // color will be set dynamically
  },
});

export default LocationModal;