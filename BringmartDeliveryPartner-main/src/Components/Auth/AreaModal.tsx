import React, { useEffect, useRef, useState } from 'react';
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
import { BORDER_RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../Constants/constants';
import { APP_CONFIG } from '../../Config/config';
import { Search, X } from 'react-native-feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../Contexts/ThemeContext';

interface AreaModalProps {
  visible: boolean;
  onClose: () => void;
  onAreaSelect: (area: string, coordinates?: { latitude: number; longitude: number }) => void;
  city?: string;
}

interface PlacePrediction {
  place_id: string;
  description: string;
}

const AreaModal: React.FC<AreaModalProps> = ({ visible, onClose, onAreaSelect, city = '' }) => {
  const { theme } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchTimeoutRef = useRef<any>(null);

  const searchAreas = async (text: string) => {
    try {
      setIsLoading(true);
      const input = encodeURIComponent(`${city ? city + ' ' : ''}${text}`);
      const url = `${APP_CONFIG.googleMaps.apiPlacesAutocomplete}${input}&types=geocode&components=country:in`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.status === 'OK') {
        setPredictions(data.predictions || []);
      } else {
        setPredictions([]);
      }
    } catch (e) {
      setPredictions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getPlaceCoordinates = async (placeId: string, description: string) => {
    try {
      setIsLoading(true);
      const url = `${APP_CONFIG.googleMaps.apiGeoCodePlaceNameByPlaceId}${placeId}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.status === 'OK' && data.result && data.result.geometry) {
        const { lat, lng } = data.result.geometry.location;
        onAreaSelect(description, { latitude: lat, longitude: lng });
        onClose();
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!visible) {
      setQuery('');
      setPredictions([]);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    }
  }, [visible]);

  const handleChange = (text: string) => {
    setQuery(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      if (text.trim()) {
        searchAreas(text.trim());
      } else {
        setPredictions([]);
      }
    }, 300);
  };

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
          <View style={[styles.header, { borderBottomColor: theme.colors.outline }]}>            
            <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>Select Area</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X width={20} height={20} stroke={theme.colors.onSurface} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <View
              style={[
                styles.searchInputContainer,
                { backgroundColor: theme.colors.surfaceVariant, borderColor: theme.colors.outline },
              ]}
            >
              <View style={styles.searchIconContainer}>
                <Search width={20} height={20} stroke={theme.colors.onSurfaceVariant} />
              </View>
              <TextInput
                style={[styles.searchInput, { color: theme.colors.onSurface }]}
                placeholder={`Search your area`}
                placeholderTextColor={theme.colors.onSurfaceVariant}
                value={query}
                onChangeText={handleChange}
                returnKeyType="search"
              />
              {query.length > 0 && (
                <TouchableOpacity style={styles.clearIconContainer} onPress={() => handleChange('')}>
                  <X width={18} height={18} stroke={theme.colors.onSurfaceVariant} />
                </TouchableOpacity>
              )}
              {isLoading && <ActivityIndicator size="small" color={theme.colors.primary} />}
            </View>
          </View>

          <View style={[styles.contentArea, { paddingBottom: bottom }]}>            
            <FlatList
              data={predictions}
              keyExtractor={(item) => item.place_id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.resultItem, { borderBottomColor: theme.colors.outline }]}
                  onPress={() => getPlaceCoordinates(item.place_id, item.description)}
                >
                  <Text style={[styles.resultText, { color: theme.colors.onSurface }]}>{item.description}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                !isLoading && query.length > 0 ? (
                  <View style={styles.noResultsContainer}>
                    <Text style={[styles.noResultsText, { color: theme.colors.onSurfaceVariant }]}>No results</Text>
                  </View>
                ) : null
              }
              keyboardShouldPersistTaps="handled"
            />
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
  contentArea: {
    flex: 1,
    paddingBottom: verticalScale(0),
  },
  resultItem: {
    paddingVertical: verticalScale(SPACING.sm),
    paddingHorizontal: scale(SPACING.sm),
    borderBottomWidth: 1,
  },
  resultText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
  },
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.lg),
  },
  noResultsText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
  },
});

export default AreaModal;


