import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    TextInput,
    Alert,
    Image,
    Modal,
    Animated,
    Dimensions,
    RefreshControl,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CustomInput, CustomButton } from '../../Components';
import ProtectedRoute from '../../Components/Auth/ProtectedRoute';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useAppSelector } from '../../store/hooks';
import api from '../../Api/api';

type RootStackParamList = {
    Introduction: undefined;
    Login: undefined;
    OtpVerification: {
        mobileNumber: string;
    };
    Signup: undefined;
    Main: undefined;
    RegistrationSuccess: undefined;
    Dashboard: undefined;
    Earnings: undefined;
    Orders: undefined;
    Profile: undefined;
    Settings: undefined;
    EditPersonalInfo: undefined;
};

type EditPersonalInfoNavigationProp = NativeStackNavigationProp<RootStackParamList, 'EditPersonalInfo'>;

const EditPersonalInfoScreen: React.FC = React.memo(() => {
    const navigation = useNavigationWithLoading();
    const { top, bottom } = useSafeAreaInsets();
    const { showToast } = useToast();
    const { theme, isDark } = useTheme();
    const { user, token } = useAppSelector((state) => state.auth);

    // Form state - Initialize with user data if available
    const [formData, setFormData] = useState({
        name: user?.delivery_boy_name || user?.name || 'Not available',
        partnerId: user?.delivery_boy_id?.toString() || 'Not available',
        zone: 'Central Jamshedpur 1', // This would need to be added to API response
        city: 'Jamshedpur', // This would need to be added to API response
        vehicleType: user?.delivery_boy_vehicle_type || 'Not specified',
        vehicleNumber: 'Not available', // This would need to be added to API response
        phone: user?.delivery_boy_mobile || 'Not available',
        alternatePhone: 'Not available', // This would need to be added to API response
        email: '', // This would need to be added to API response
        dlExpiry: '', // This would need to be added to API response
        rating: '4.8', // This would need to be added to API response
        extraCash: '0.0', // This would need to be added to API response
        appVersion: '15.8.2', // This would need to be added to API response
        bankName: 'Not available', // This would need to be added to API response
        accountNumber: 'Not available', // This would need to be added to API response
        ifscCode: 'Not available', // This would need to be added to API response
        panCardNumber: 'Not available', // This would need to be added to API response
        profileImage: user?.delivery_boy_selfie_url || null,
        // Additional fields from API response
        address: '',
        fatherName: '',
        gender: '',
        jobType: '',
        shift: '',
        dob: '',
        balance: 0,
        bankAccountNumber: '',
        accountName: '',
        otherPaymentInfo: '',
        drivingLicenseUrl: '',
        nationalIdentityCardUrl: '',
        panCardUrl: '',
        vehicleRcUrl: '',
        selfieUrl: '',
        pendingOrderCount: 0,
        status: 1,
        isAvailable: 1,
        city_id: null as number | null,
        createdAt: '',
        updatedAt: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingProfileData, setIsLoadingProfileData] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingField, setEditingField] = useState('');
    const [editValue, setEditValue] = useState('');
    const [modalAnimation] = useState(new Animated.Value(0));
    const [showImageZoomModal, setShowImageZoomModal] = useState(false);
    const [imageZoomAnimation] = useState(new Animated.Value(0));
    const hasFetchedData = useRef(false);

    // Function to fetch profile data from API
    const fetchProfileData = useCallback(async () => {
        if (!user?.delivery_boy_id || !token) {
            setIsLoadingProfileData(false);
            return;
        }

        try {
            setIsLoadingProfileData(true);
            const response = await api.deliveryAPI.getEditProfileData(user.delivery_boy_id, token);

            if (response.status === 1 && response.data) {
                const profileData = response.data;
                
                // Extract admin email from response
                const adminEmail = profileData.admin?.email || null;
                
                // Don't save to local storage - just update the form data
                setFormData(prev => ({
                    ...prev,
                    name: profileData.name || 'Not available',
                    partnerId: profileData.id?.toString() || 'Not available',
                    vehicleType: profileData.vehicle_type || 'Not specified',
                    vehicleNumber: profileData.vehicle_number || 'Not available',
                    phone: profileData.mobile || 'Not available',
                    alternatePhone: profileData.alternate_phone || 'Not available',
                    email: adminEmail || profileData.email || 'Not available',
                    profileImage: profileData.selfie_url || null,
                    address: profileData.address || 'Not available',
                    fatherName: profileData.father_name || 'Not available',
                    gender: profileData.gender || 'Not available',
                    jobType: profileData.job_type || 'Not available',
                    shift: profileData.shift || 'Not available',
                    dob: profileData.dob || 'Not available',
                    balance: profileData.balance || 0,
                    bankName: profileData.bank_name || 'Not available',
                    bankAccountNumber: profileData.bank_account_number || 'Not available',
                    accountName: profileData.account_name || 'Not available',
                    ifscCode: profileData.ifsc_code || 'Not available',
                    otherPaymentInfo: profileData.other_payment_information || 'Not available',
                    drivingLicenseUrl: profileData.driving_license_url || '',
                    nationalIdentityCardUrl: profileData.national_identity_card_url || '',
                    panCardUrl: profileData.pan_card_url || '',
                    vehicleRcUrl: profileData.vehicle_rc_url || '',
                    selfieUrl: profileData.selfie_url || '',
                    pendingOrderCount: profileData.pending_order_count || 0,
                    status: profileData.status || 1,
                    isAvailable: profileData.is_available || 1,
                    city_id: profileData.city_id || null,
                    createdAt: profileData.created_at || '',
                    updatedAt: profileData.updated_at || '',
                }));
            } else {
                showToast('Failed to fetch profile data', 'error');
            }
        } catch (error) {
            console.error('Error fetching profile data:', error);
            showToast('Error loading profile data', 'error');
        } finally {
            setIsLoadingProfileData(false);
        }
    }, [user?.delivery_boy_id, token, showToast]);

    // Fetch data only once when component mounts
    useEffect(() => {
        if (!hasFetchedData.current && user?.delivery_boy_id && token) {
            hasFetchedData.current = true;
            fetchProfileData();
        }
    }, [user?.delivery_boy_id, token, fetchProfileData]);

    const handleInputChange = useCallback((field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    }, []);

    // Validate vehicle number using Indian vehicle number format
    const validateVehicleNumber = useCallback((vehicleNumber: string): boolean => {
        // Indian vehicle number format: XX##XX#### or XX##X#### or XX####XX
        // Examples: MH12AB1234, MH-12-AB-1234, MH12A1234, DL12AB1234
        // Remove spaces and dashes for validation
        const cleanNumber = vehicleNumber.replace(/[\s-]/g, '').toUpperCase();
        
        // Regex pattern for Indian vehicle numbers:
        // 2 letters (state code), 1-2 digits (district), 0-2 letters (series), 4 digits (number)
        // Or: 2 letters, 4 digits, 2 letters (new format)
        const vehicleNumberRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,2}[0-9]{4}$|^[A-Z]{2}[0-9]{4}[A-Z]{2}$/;
        
        return vehicleNumberRegex.test(cleanNumber) && cleanNumber.length >= 10 && cleanNumber.length <= 13;
    }, []);

    // Handle text input with auto-uppercase for vehicle number
    const handleEditValueChange = useCallback((text: string) => {
        if (editingField === 'vehicleNumber') {
            // Auto-convert to uppercase and remove invalid characters
            const upperText = text.toUpperCase().replace(/[^A-Z0-9\s-]/g, '');
            setEditValue(upperText);
        } else {
            setEditValue(text);
        }
    }, [editingField]);

    const handleEditField = useCallback((field: string, currentValue: string) => {
        setEditingField(field);
        setEditValue(currentValue);
        setShowEditModal(true);
        Animated.timing(modalAnimation, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [modalAnimation]);

    const handleSaveEdit = useCallback(async () => {
        if (!editValue.trim()) {
            showToast('Please enter a value', 'warning');
            return;
        }

        if (!token || !user?.delivery_boy_id) {
            showToast('Authentication required', 'error');
            return;
        }

        // Validate vehicle number if editing vehicle number field
        if (editingField === 'vehicleNumber') {
            const trimmedValue = editValue.trim().toUpperCase();
            if (!validateVehicleNumber(trimmedValue)) {
                showToast('Please enter a valid vehicle number (e.g., MH12AB1234 or MH-12-AB-1234)', 'error');
                return;
            }
        }

        setIsLoading(true);
        try {
            // Prepare update payload - only include the field being edited
            const updatePayload: any = {};

            // Update only the field that is being edited
            if (editingField === 'vehicleNumber') {
                updatePayload.vehicle_number = editValue.trim().toUpperCase();
            } else if (editingField === 'alternatePhone') {
                updatePayload.alternate_phone = editValue.trim();
            }

            // Call updateProfile API
            const updateResponse = await api.deliveryAPI.updateProfile(token, updatePayload);

            if (updateResponse.status === 1 || updateResponse.status === true) {
                // Fetch updated profile data from API to refresh the screen
                await fetchProfileData();
                
                handleCloseModal();
                showToast(updateResponse.message || 'Profile updated successfully', 'success');
            } else {
                const errorMessage = updateResponse.message || 'Failed to update field. Please try again.';
                showToast(errorMessage, 'error');
            }
        } catch (error: any) {
            console.error('Error updating profile:', error);
            const errorMessage = error?.message || 'Failed to update field. Please try again.';
            showToast(errorMessage, 'error');
        } finally {
            setIsLoading(false);
        }
    }, [editValue, editingField, showToast, validateVehicleNumber, token, user, fetchProfileData]);

    const handleCloseModal = useCallback(() => {
        Animated.timing(modalAnimation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setShowEditModal(false);
            setEditingField('');
            setEditValue('');
        });
    }, [modalAnimation]);

    const handleImageZoom = useCallback(() => {
        setShowImageZoomModal(true);
        Animated.timing(imageZoomAnimation, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [imageZoomAnimation]);

    const handleCloseImageZoom = useCallback(() => {
        Animated.timing(imageZoomAnimation, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setShowImageZoomModal(false);
        });
    }, [imageZoomAnimation]);

    const handleBackPress = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        hasFetchedData.current = false; // Reset the flag to allow refresh
        await fetchProfileData();
        setRefreshing(false);
    }, [fetchProfileData]);

    return (
        <ProtectedRoute requireAuth={true}>
            <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
                <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />

                 {/* Custom Header */}
                 <View style={[styles.customHeader, { backgroundColor: theme.colors.surface }]}>
                     <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                         <Ionicons name="arrow-back" size={moderateScale(20)} color={theme.colors.onSurface} />
                     </TouchableOpacity>
                     <Text style={[styles.headerTitle, { color: theme.colors.onSurface }]}>Edit Personal Info</Text>
                     <View style={styles.headerSpacer} />
                 </View>

                {isLoadingProfileData ? (
                    <View style={styles.loadingContainer}>
                        <Text style={[styles.loadingText, { color: theme.colors.onSurface }]}>Loading profile data...</Text>
                    </View>
                ) : (
                     <ScrollView
                         style={styles.scrollView}
                         contentContainerStyle={[{ paddingBottom: bottom + verticalScale(100) }]}
                         showsVerticalScrollIndicator={false}
                         refreshControl={
                             <RefreshControl
                                 refreshing={refreshing}
                                 onRefresh={handleRefresh}
                                 tintColor={COLORS.primary}
                                 colors={[COLORS.primary]}
                             />
                         }
                     >
                        {/* Profile Section with Background */}
                        <View style={styles.profileSection}>
                            {formData.profileImage ? (
                                <TouchableOpacity 
                                    onPress={handleImageZoom}
                                    activeOpacity={0.8}
                                    style={styles.profileImageContainer}
                                >
                                    <Image
                                        source={{ uri: formData.profileImage }}
                                        style={styles.profileBackgroundImage}
                                    />                                    
                                </TouchableOpacity>
                            ) : (
                                <View style={[styles.profileBackgroundImage, { backgroundColor: 'rgba(255, 255, 255, 0.2)' }]}>
                                    <Image source={require('../../../assets/images/profiles/profile-bg.webp')} style={styles.profileBackgroundImage} />                                    
                                </View>
                            )}
                        </View>

                        {/* Rider Details Section */}
                        <View style={styles.section}>
                            <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
                                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Rider Details</Text>

                                <View style={styles.tableContainer}>
                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Name:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.name}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Zone:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.zone}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>City:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.city}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Vehicle Type:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.vehicleType}</Text>
                                    </View>

                                    <View style={[styles.tableRow, styles.tableRowLast]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Vehicle Number:</Text>
                                        <View style={styles.editableRow}>
                                            <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.vehicleNumber}</Text>
                                            <TouchableOpacity
                                                onPress={() => handleEditField('vehicleNumber', formData.vehicleNumber)}
                                                style={[styles.editButton, { backgroundColor: theme.colors.primary + '20' }]}
                                                activeOpacity={0.7}
                                            >
                                                <Ionicons name="create-outline" size={moderateScale(16)} color={theme.colors.primary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </View>

                        {/* Personal Details Section */}
                        <View style={styles.section}>
                            <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
                                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Personal Details</Text>

                                <View style={styles.tableContainer}>
                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Phone:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.phone}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Address:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.address}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Father's Name:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.fatherName}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Gender:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.gender}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Date of Birth:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.dob}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Job Type:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.jobType}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Shift:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.shift}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Alternate Phone:</Text>
                                        <View style={styles.editableRow}>
                                            <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.alternatePhone}</Text>
                                            <TouchableOpacity
                                                onPress={() => handleEditField('alternatePhone', formData.alternatePhone)}
                                                style={[styles.editButton, { backgroundColor: theme.colors.primary + '20' }]}
                                                activeOpacity={0.7}
                                            >
                                                <Ionicons name="create-outline" size={moderateScale(16)} color={theme.colors.primary} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>DL Expiry:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.dlExpiry || 'Not provided'}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Rating:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.rating}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Extra Cash:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.extraCash}</Text>
                                    </View>
                                    
                                </View>
                            </View>
                        </View>

                        {/* Bank Details Section */}
                        <View style={styles.section}>
                            <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface }]}>
                                <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Bank Details</Text>

                                <View style={styles.tableContainer}>
                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Bank Name:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.bankName}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Account No.:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.bankAccountNumber}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Account Name:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.accountName}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>IFSC Code:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.ifscCode}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Balance:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>₹{formData.balance}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Status:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.status === 1 ? 'Active' : 'Inactive'}</Text>
                                    </View>

                                    <View style={[styles.tableRow, { borderBottomColor: theme.colors.outline }]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Available:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.isAvailable === 1 ? 'Yes' : 'No'}</Text>
                                    </View>

                                    <View style={[styles.tableRow, styles.tableRowLast]}>
                                        <Text style={[styles.tableLabel, { color: theme.colors.onSurfaceVariant }]}>Pending Orders:</Text>
                                        <Text style={[styles.tableValue, { color: theme.colors.onSurface }]}>{formData.pendingOrderCount}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                )}

                {/* Edit Modal */}
                <Modal
                    visible={showEditModal}
                    transparent={true}
                    animationType="none"
                    onRequestClose={handleCloseModal}
                >
                    <View style={styles.modalOverlay}>
                        <Animated.View
                            style={[
                                styles.modalContainer,
                                { backgroundColor: theme.colors.surface },
                                {
                                    transform: [
                                        {
                                            translateY: modalAnimation.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [Dimensions.get('window').height, 0],
                                            }),
                                        },
                                    ],
                                    opacity: modalAnimation,
                                },
                            ]}
                        >
                            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.outline }]}>
                                <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
                                    Edit {editingField === 'vehicleNumber' ? 'Vehicle Number' : 'Alternate Phone'}
                                </Text>
                                <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
                                    <Ionicons name="close" size={moderateScale(24)} color={theme.colors.onSurface} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.modalContent}>
                                <CustomInput
                                    value={editValue}
                                    onChangeText={handleEditValueChange}
                                    placeholder={`Enter ${editingField === 'vehicleNumber' ? 'vehicle number (e.g., MH12AB1234)' : 'alternate phone'}`}
                                    keyboardType={editingField === 'alternatePhone' ? 'phone-pad' : 'default'}
                                    autoCapitalize={editingField === 'vehicleNumber' ? 'characters' : 'none'}
                                    containerStyle={styles.modalInput}
                                    autoFocus={true}
                                    maxLength={editingField === 'vehicleNumber' ? 15 : undefined}
                                />
                            </View>

                            <View style={[styles.modalActions, { borderTopColor: theme.colors.outline }]}>
                                <CustomButton
                                    title="Cancel"
                                    onPress={handleCloseModal}
                                    variant="outline"
                                    style={styles.modalCancelButton}
                                />
                                <CustomButton
                                    title="Save"
                                    onPress={handleSaveEdit}
                                    loading={isLoading}
                                    style={styles.modalSaveButton}
                                />
                            </View>
                        </Animated.View>
                    </View>
                </Modal>

                {/* Image Zoom Modal */}
                <Modal
                    visible={showImageZoomModal}
                    transparent={true}
                    animationType="none"
                    onRequestClose={handleCloseImageZoom}
                >
                    <View style={styles.imageZoomOverlay}>
                        <Animated.View
                            style={[
                                styles.imageZoomContainer,
                                {
                                    opacity: imageZoomAnimation,
                                    transform: [
                                        {
                                            scale: imageZoomAnimation.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.8, 1],
                                            }),
                                        },
                                    ],
                                },
                            ]}
                        >
                            <TouchableOpacity 
                                onPress={handleCloseImageZoom} 
                                style={[styles.imageZoomCloseButton, { top: top + moderateScale(20) }]}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="close" size={moderateScale(20)} color={COLORS.white} />
                            </TouchableOpacity>
                            
                            {formData.profileImage && (
                                <Image
                                    source={{ uri: formData.profileImage }}
                                    style={styles.zoomedImage}
                                    resizeMode="contain"
                                />
                            )}
                        </Animated.View>
                    </View>
                </Modal>
            </View>
        </ProtectedRoute>
    );
});

EditPersonalInfoScreen.displayName = 'EditPersonalInfoScreen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.lightBlue,
    },
    customHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
    },
    profileSection: {
        position: 'relative',
        paddingHorizontal: wp('0%'),
        // paddingVertical: verticalScale(SPACING.md),
        height: verticalScale(200),
    },
    profileBackgroundImage: {
        width: '100%',
        height: '100%',        
    },
    profileCard: {
        backgroundColor: 'transparent',        
        paddingVertical: moderateScale(SPACING['4xl']),
        alignItems: 'center',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,
    },
    profileImageContainer: {
        width: '100%',
        height: '100%',        
        overflow: 'hidden',
        position: 'relative',
    },
    profileImage: {
        width: moderateScale(80),
        height: moderateScale(80),        
    },
    profileImagePlaceholder: {
        width: moderateScale(80),
        height: moderateScale(80),
        borderRadius: moderateScale(40),
        justifyContent: 'center',
        alignItems: 'center',
    },
    editImageButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: moderateScale(28),
        height: moderateScale(28),
        borderRadius: moderateScale(14),
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileName: {
        fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
        fontWeight: FONTS.weight.bold,
        marginBottom: verticalScale(SPACING.xs),
    },
    profileId: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.medium,
    },
    backButton: {
        padding: scale(SPACING.xs),
        marginRight: scale(SPACING.sm),
    },
    headerTitle: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.normal,
        textTransform: 'uppercase',
        flex: 1,
        textAlign: 'left',
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    scrollView: {
        flex: 1,
    },
    section: {
        paddingHorizontal: wp('0%'),
        paddingVertical: verticalScale(SPACING.xs),
    },
    sectionCard: {
        backgroundColor: COLORS.white,
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: moderateScale(SPACING.sm),

        ...SHADOWS.sm,
    },
    sectionTitle: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
        textTransform: 'uppercase',
    },
    tableContainer: {
        marginTop: verticalScale(SPACING.sm),
    },
    tableRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: verticalScale(SPACING.sm),
        borderBottomWidth: 1,
    },
    tableLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
        flex: 1,
    },
    tableValue: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.normal,
        flex: 2,
        textAlign: 'right',
    },
    tableRowLast: {
        borderBottomWidth: 0,
    },
    editableRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 2,
        justifyContent: 'flex-end',
    },
    editButton: {
        marginLeft: scale(SPACING.sm),
        padding: scale(SPACING.sm),
        minWidth: moderateScale(32),
        minHeight: moderateScale(32),
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        maxHeight: '50%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        borderBottomWidth: 1,
    },
    modalTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.bold,
    },
    closeButton: {
        padding: scale(SPACING.xs),
    },
    modalContent: {
        paddingHorizontal: moderateScale(SPACING.lg),
        paddingVertical: verticalScale(SPACING.lg),
    },
    modalInput: {
        marginBottom: 0,
    },
    modalActions: {
        flexDirection: 'row',
        paddingHorizontal: moderateScale(SPACING.lg),
        paddingVertical: verticalScale(SPACING.md),
        borderTopWidth: 1,
        gap: scale(SPACING.md),
    },
    modalCancelButton: {
        flex: 1,
    },
    modalSaveButton: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: moderateScale(SPACING.lg),
    },
    loadingText: {
        fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
        fontWeight: FONTS.weight.medium,
        textAlign: 'center',
    },
    // Profile Image Zoom Styles
    
    imageZoomOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageZoomContainer: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    imageZoomCloseButton: {
        position: 'absolute',
        top: moderateScale(0),
        right: moderateScale(0),
        zIndex: 1,
        
    },
    zoomedImage: {
        width: '100%',
        height: '100%',       
    },
});

export default EditPersonalInfoScreen;
