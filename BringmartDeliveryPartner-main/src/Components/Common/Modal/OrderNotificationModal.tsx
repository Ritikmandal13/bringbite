import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    Animated,
    Dimensions,
    Image,
    ScrollView,
    ImageBackground,
    ActivityIndicator,
} from 'react-native';
import SwipeButton from 'rn-swipe-button';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../../Constants/constants';
import { GoogleMapsUtils } from '../../../Config/config';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../../Contexts/ThemeContext';
import { useToast } from '../../../Contexts/ToastContext';
import { useLiveTracking } from '../../../Contexts/LiveTrackingContext';
import { deliveryAPI } from '../../../Api/api';
import { useAppSelector } from '../../../store/hooks';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfirmationModal from './ConfirmationModal';
import soundService from '../../../Services/SoundService';
import Geolocation from 'react-native-geolocation-service';
import { useNavigationWithLoading } from '../../../Hooks';
import OrderStorageService from '../../../Services/OrderStorageService';
import StorageUtilityService from '../../../Services/StorageUtilityService';
import SettingsService from '../../../Services/SettingsService';
import { Vibration } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface OrderData {
    id: number;
    order_id: number;
    status: string;
    expires_at: string;
    distance_to_user: number;
    distance_to_seller: number;
    delivery_boy_earning?: number;
    seller_info: {
        id: number;
        name: string;
        store_name: string;
        mobile: string;
        address: string;
        latitude: string;
        longitude: string;
    };
    order: {
        id: number;
        orders_id: string;
        final_total: number;
        delivery_charge: number;
        address: string;
        latitude: string;
        longitude: string;
        delivery_time: string;
        order_note?: string;
        user: {
            id: number;
            name: string;
            mobile: string;
            country_code: string;
        };
        items_count: number;
        items: Array<{
            product_name: string;
            variant_name: string;
            quantity: number;
            price: number;
            sub_total: number;
        }>;
    };
}

interface OrderNotificationModalProps {
    visible: boolean;
    orderData: OrderData | null;
    onAccept: (orderId: number) => void;
    onReject: (orderId: number, reason?: string) => void;
    onClose: () => void;
}

const OrderNotificationModal: React.FC<OrderNotificationModalProps> = ({
    visible,
    orderData,
    onAccept,
    onReject,
    onClose,
}) => {
    const navigation = useNavigationWithLoading();
    const { theme, isDark } = useTheme();
    const { showToast } = useToast();
    const { startTracking } = useLiveTracking();
    const { token } = useAppSelector((state) => state.auth);
    const { bottom } = useSafeAreaInsets();

    const [slideAnim] = useState(new Animated.Value(screenHeight));
    const [fadeAnim] = useState(new Animated.Value(0));
    const [isProcessing, setIsProcessing] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectConfirmation, setShowRejectConfirmation] = useState(false);
    const [hasBeenProcessed, setHasBeenProcessed] = useState(false);
    const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [staticMapUrl, setStaticMapUrl] = useState<string>('');
    const [mapZoom, setMapZoom] = useState<number>(13);

    // Accept button states - removed custom slider states, using rn-swipe-button instead
    const buttonWidth = screenWidth - wp('10%');
    const vibrationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null); // Store vibration interval
    const orderCheckIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null); // Store order check interval
    const isVibratingRef = useRef<boolean>(false); // Track vibration state

    // Poll orderRequest API every 45 seconds to check if order still exists
    useEffect(() => {
        if (visible && orderData && token && !hasBeenProcessed) {
            const currentOrderId = orderData.order?.orders_id || orderData.order?.id || orderData.id;
            
            if (!currentOrderId) {
                return;
            }

            // Clear any existing interval
            if (orderCheckIntervalRef.current) {
                clearInterval(orderCheckIntervalRef.current);
            }

            // Function to check if order still exists
            const checkOrderExists = async () => {
                try {
                    const response = await deliveryAPI.orderRequest(token);
                   
                    // Extract orders from response
                    const orders = Array.isArray(response?.data) 
                        ? response.data 
                        : Array.isArray(response?.message) 
                        ? response.message 
                        : [];

                    // Check if current order exists in the response
                    const orderExists = orders.some((order: any) => {
                        const orderId = order.order?.orders_id || order.order?.id || order.id;
                        return orderId === currentOrderId;
                    });

                    // If order doesn't exist, it means it was accepted by someone else
                    if (!orderExists) {
                       
                        
                        // Stop vibration and sound
                        if (vibrationIntervalRef.current) {
                            clearInterval(vibrationIntervalRef.current);
                            vibrationIntervalRef.current = null;
                        }
                        Vibration.cancel();
                        isVibratingRef.current = false;
                        soundService.stopOrderNotification();
                        
                        // Clear order check interval
                        if (orderCheckIntervalRef.current) {
                            clearInterval(orderCheckIntervalRef.current);
                            orderCheckIntervalRef.current = null;
                        }
                        
                        // Close modal
                        onClose();
                    }
                } catch (error) {
                    console.error('Error checking order existence:', error);
                    // Continue polling even on error
                }
            };

            // Start polling every 45 seconds (45000 ms)
            orderCheckIntervalRef.current = setInterval(checkOrderExists, 45000);
            
            // Also check immediately after a short delay (to avoid immediate check)
            setTimeout(checkOrderExists, 3000); // Check after 3 seconds first time

            // Cleanup on unmount or when modal closes
            return () => {
                if (orderCheckIntervalRef.current) {
                    clearInterval(orderCheckIntervalRef.current);
                    orderCheckIntervalRef.current = null;
                }
            };
        } else {
            // Clear interval when modal is not visible or order is processed
            if (orderCheckIntervalRef.current) {
                clearInterval(orderCheckIntervalRef.current);
                orderCheckIntervalRef.current = null;
            }
        }
    }, [visible, orderData, token, hasBeenProcessed, onClose]);

    useEffect(() => {
        if (visible) {
            // Reset states
            setHasBeenProcessed(false);

            // Store order request data in local storage when order arrives
            if (orderData) {
                const orderId = orderData.order?.orders_id || orderData.order?.id || orderData.id;
                if (orderId) {
                    const orderIdNumber = typeof orderId === 'string' ? parseInt(orderId, 10) : orderId;
                    OrderStorageService.saveOrderRequestData(orderIdNumber, orderData)
                        .then(async () => {
                            // Verify data was stored
                            const allStorageData = await StorageUtilityService.getAllStorageData();

                        })
                        .catch((error) => {
                            console.error('Error saving order request data:', error);
                        });
                }
            }


            soundService.initializeOrderNotificationSound();
            setTimeout(() => {
                soundService.playOrderNotification();
            }, 100);

            // Clear any existing vibration interval
            if (vibrationIntervalRef.current) {
                clearInterval(vibrationIntervalRef.current);
                vibrationIntervalRef.current = null;
            }
            Vibration.cancel();
            isVibratingRef.current = false;

            // Start vibration sync with sound - check sound state periodically
            const startVibrationSync = () => {
                // Check every 100ms to sync vibration with sound
            vibrationIntervalRef.current = setInterval(() => {
                    const isSoundPlaying = soundService.isPlaying();
                    const isVibrating = isVibratingRef.current;

                    if (isSoundPlaying && !isVibrating) {
                        // Sound is playing but vibration is not - start vibration
                        Vibration.vibrate([5000, 500], -1 as any); // Continuous pattern, infinite repeat
                        isVibratingRef.current = true;
                    } else if (!isSoundPlaying && isVibrating) {
                        // Sound stopped but vibration is still active - stop vibration
                        Vibration.cancel();
                        isVibratingRef.current = false;
                    }
                }, 100); // Check every 100ms for smooth sync
            };

            // Start sync after a small delay to ensure sound has started
            setTimeout(() => {
                startVibrationSync();
            }, 200);


            // Check settings and adjust accordingly
            const checkAndPlayNotifications = async () => {
                try {
                    // Ensure settings are initialized first
                    await SettingsService.initializeDefaults();

                    const soundEnabled = await SettingsService.isSoundEnabled();
                    const vibrationEnabled = await SettingsService.isVibrationEnabled();



                    // Default to true (play sound/vibration) unless explicitly disabled
                    // This ensures notifications always work by default
                    const shouldPlaySound = soundEnabled !== false; // Play unless explicitly false
                    const shouldVibrate = vibrationEnabled !== false; // Vibrate unless explicitly false                   

                    // Stop sound if disabled in settings
                    if (!shouldPlaySound) {                       
                        soundService.stopOrderNotification();
                    } 

                    // Stop vibration if disabled in settings
                    if (!shouldVibrate) {                       
                        if (vibrationIntervalRef.current) {
                            clearInterval(vibrationIntervalRef.current);
                            vibrationIntervalRef.current = null;
                        }
                        Vibration.cancel();
                        isVibratingRef.current = false;
                    } 
                } catch (error) {                   
                    soundService.initializeOrderNotificationSound();
                setTimeout(() => {
                        soundService.playOrderNotification();
            }, 100);
                    // Clear any existing vibration interval
                    if (vibrationIntervalRef.current) {
                        clearInterval(vibrationIntervalRef.current);
                        vibrationIntervalRef.current = null;
                    }
                    Vibration.cancel();
                    isVibratingRef.current = false;

                    // Start vibration sync with sound as fallback
                    const startVibrationSync = () => {
                    vibrationIntervalRef.current = setInterval(() => {
                            const isSoundPlaying = soundService.isPlaying();
                            const isVibrating = isVibratingRef.current;

                            if (isSoundPlaying && !isVibrating) {
                                Vibration.vibrate([5000, 500], -1 as any); // Continuous pattern, infinite repeat
                                isVibratingRef.current = true;
                            } else if (!isSoundPlaying && isVibrating) {
                                Vibration.cancel();
                                isVibratingRef.current = false;
                            }
                        }, 100);
                    };

                    setTimeout(() => {
                        startVibrationSync();
                    }, 200);
                }
            };

            // Call immediately and ensure it executes
            checkAndPlayNotifications().catch((error) => {                
                soundService.initializeOrderNotificationSound();
                setTimeout(() => {
                    soundService.playOrderNotification();
                }, 100);
                // Clear any existing vibration interval
                if (vibrationIntervalRef.current) {
                    clearInterval(vibrationIntervalRef.current);
                    vibrationIntervalRef.current = null;
                }
                Vibration.cancel();
                isVibratingRef.current = false;

                // Start vibration sync with sound as fallback
                const startVibrationSync = () => {
                vibrationIntervalRef.current = setInterval(() => {
                        const isSoundPlaying = soundService.isPlaying();
                        const isVibrating = isVibratingRef.current;

                        if (isSoundPlaying && !isVibrating) {
                            Vibration.vibrate([5000, 500], -1 as any); // Continuous pattern, infinite repeat
                            isVibratingRef.current = true;
                        } else if (!isSoundPlaying && isVibrating) {
                            Vibration.cancel();
                            isVibratingRef.current = false;
                        }
                    }, 100);
                };

                setTimeout(() => {
                    startVibrationSync();
                }, 200);
            });

            // Animate modal in
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
            // Reset states
        } else {

            // Stop notification sound when modal closes
            soundService.stopOrderNotification();

            // Stop continuous vibration when modal closes
            if (vibrationIntervalRef.current) {
                clearInterval(vibrationIntervalRef.current);
                vibrationIntervalRef.current = null;
            }
            Vibration.cancel();
            isVibratingRef.current = false;

            // Animate modal out
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: screenHeight,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();

            // Reset all states when modal closes
            setHasBeenProcessed(false);
            setIsProcessing(false);
            setRejectionReason('');
            setShowRejectConfirmation(false);
        }
    }, [visible]);

    // Cleanup effect to release sound resources when component unmounts
    useEffect(() => {
        return () => {
            soundService.stopOrderNotification();
            soundService.release();
            // Stop vibration interval on unmount
            if (vibrationIntervalRef.current) {
                clearInterval(vibrationIntervalRef.current);
                vibrationIntervalRef.current = null;
            }
            Vibration.cancel();
            isVibratingRef.current = false;
            // Stop order check interval on unmount
            if (orderCheckIntervalRef.current) {
                clearInterval(orderCheckIntervalRef.current);
                orderCheckIntervalRef.current = null;
            }
        };
    }, []);

    // Get current location when modal opens
    useEffect(() => {
        if (visible && orderData) {
            Geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setCurrentLocation({ latitude, longitude });

                    // Generate static map URL with route
                    const shopLat = parseFloat(orderData.seller_info.latitude);
                    const shopLng = parseFloat(orderData.seller_info.longitude);

                    // Use reusable Google Maps utility function
                    const mapUrl = GoogleMapsUtils.generateDeliveryMapUrl({
                        deliveryBoyLocation: { lat: latitude, lng: longitude },
                        shopLocation: { lat: shopLat, lng: shopLng },
                        zoom: mapZoom, // Use manual zoom if set, otherwise auto-calculated
                        deliveryBoyIconSize: 'small', // Use default blue pin
                        shopMarkerSize: 'small',
                        showRoute: true,
                        mapSize: { width: 600, height: 400 }
                    });
                    
                    setStaticMapUrl(mapUrl);
                },
                (error) => {
                    showToast('Error getting location', 'error');
                },
                {
                    enableHighAccuracy: false,
                    timeout: 5000,
                    maximumAge: 10000
                }
            );
        }
    }, [visible, orderData, mapZoom]);

    const handleAccept = async () => {
        if (!orderData || isProcessing || hasBeenProcessed) return;

        // Mark as processed to prevent duplicate calls
        setHasBeenProcessed(true);

        // Stop notification sound when order is accepted
        soundService.stopOrderNotification();

        // Stop continuous vibration when order is accepted
        if (vibrationIntervalRef.current) {
            clearInterval(vibrationIntervalRef.current);
            vibrationIntervalRef.current = null;
        }
        Vibration.cancel();
        isVibratingRef.current = false;

        // Stop order check interval when order is accepted
        if (orderCheckIntervalRef.current) {
            clearInterval(orderCheckIntervalRef.current);
            orderCheckIntervalRef.current = null;
        }

        setIsProcessing(true);

        try {
            const response = await deliveryAPI.acceptOrder(token, orderData.id);

            if (response.status === 1 || response.status === true) {
                const message = typeof response.message === 'string' ? response.message : 'Order accepted successfully!';
                showToast(message, 'success');

                // Get order ID - try from response first, then fallback to orderData
                let orderId: number;
                if (response.message && response.message.order_id) {
                    orderId = typeof response.message.order_id === 'string' ? parseInt(response.message.order_id, 10) : response.message.order_id;
                } else {
                    const orderIdFromData = orderData.order?.orders_id || orderData.order?.id || orderData.id;
                    orderId = typeof orderIdFromData === 'string' ? parseInt(orderIdFromData, 10) : orderIdFromData;
                }

                // Extract all data from response
                const sellerInfo = response.data?.seller || null;
                const deliveryStatus = response.data?.delivery_status || null;
                const sellerPickupOtp = response.data?.seller_pickup_otp || null;
                const customerAddress = response.data?.customer_address || null;

                // Save order to local storage with order_status: "accepted"
                // Store response.data directly
                if (orderId && response.message) {
                    try {
                        await OrderStorageService.saveAcceptedOrder(orderId, response.message);
                        // Verify data was stored
                        const allStorageData = await StorageUtilityService.getAllStorageData();
                        
                    } catch (error) {
                        showToast('Error saving order to storage', 'error');
                    }
                }

                // Start tracking with store location (use seller from response if available, otherwise from orderData)
                const activeSellerInfo = sellerInfo || orderData.seller_info;
                if (activeSellerInfo?.latitude && activeSellerInfo?.longitude) {
                    const storeLat = parseFloat(activeSellerInfo.latitude);
                    const storeLng = parseFloat(activeSellerInfo.longitude);
                    if (!isNaN(storeLat) && !isNaN(storeLng)) {
                        startTracking(orderId, '5', storeLat, storeLng);
                    }
                }

                // Call onAccept callback
                onAccept(orderData.id);

                // Navigate to StoreDetailsScreen (data will be fetched from localStorage)
                navigation.navigate('StoreDetails', { orderId });

                // Close modal after navigation for smooth experience
                setTimeout(() => {
                    onClose();
                }, 100);

            } else {
                // Check if order request not found (already accepted by someone else)
                const responseMessage = typeof response.message === 'string' ? response.message : '';
                if (response.status === 0 && responseMessage.toLowerCase().includes('order request not found')) {
                    // Order already accepted by someone else
                    showToast('Order already accepted, wait for another order', 'warning');
                    
                    // Stop vibration and sound
                    if (vibrationIntervalRef.current) {
                        clearInterval(vibrationIntervalRef.current);
                        vibrationIntervalRef.current = null;
                    }
                    Vibration.cancel();
                    isVibratingRef.current = false;
                    soundService.stopOrderNotification();
                    
                    // Stop order check interval
                    if (orderCheckIntervalRef.current) {
                        clearInterval(orderCheckIntervalRef.current);
                        orderCheckIntervalRef.current = null;
                    }
                    
                    // Close modal automatically
                    onClose();
                } else {
                    const message = responseMessage || 'Failed to accept order';
                showToast(message, 'error');
                // Reset state on failure
                setHasBeenProcessed(false); // Reset processed state on failure
                }
            }
        } catch (error) {
            showToast('Error accepting order', 'error');
            showToast('Failed to accept order', 'error');
            // Reset state on error
            setHasBeenProcessed(false); // Reset processed state on error
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!orderData || isProcessing || hasBeenProcessed) return;

        // Mark as processed to prevent duplicate calls
        setHasBeenProcessed(true);

        // Stop notification sound when order is rejected
        soundService.stopOrderNotification();

        // Stop continuous vibration when order is rejected
        if (vibrationIntervalRef.current) {
            clearInterval(vibrationIntervalRef.current);
            vibrationIntervalRef.current = null;
        }
        Vibration.cancel();
        isVibratingRef.current = false;

        // Stop order check interval when order is rejected
        if (orderCheckIntervalRef.current) {
            clearInterval(orderCheckIntervalRef.current);
            orderCheckIntervalRef.current = null;
        }

        setIsProcessing(true);
        try {
            const response = await deliveryAPI.rejectOrder(token, orderData.id, rejectionReason);

            if (response.status === 1 || response.status === true) {
                const message = typeof response.message === 'string' ? response.message : 'Order rejected';
                showToast(message, 'warning');

                // Call onReject and close modals immediately
                onReject(orderData.id, rejectionReason);

                // Close confirmation modal
                setShowRejectConfirmation(false);

                // Close main modal immediately for smooth experience
                onClose();

            } else {
                const message = typeof response.message === 'string' ? response.message : 'Failed to reject order';
                showToast(message, 'error');
                // Reset state on failure
                setHasBeenProcessed(false); // Reset processed state on failure
            }
        } catch (error) {
            showToast('Error rejecting order', 'error');
            showToast('Failed to reject order', 'error');
            // Reset state on error
            setHasBeenProcessed(false); // Reset processed state on error
        } finally {
            setIsProcessing(false);
        }
    };

    const showRejectConfirmationModal = () => {
        setShowRejectConfirmation(true);
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Swipe button handler - using rn-swipe-button library

    if (!orderData) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
        >
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
                    {/* Map Background in top area */}
                    {staticMapUrl ? (
                        <ImageBackground
                            source={{ uri: staticMapUrl }}
                            style={styles.mapBackground}
                            resizeMode="cover"
                        >
                            <View style={styles.mapOverlay}>
                                {/* Zoom Controls */}
                                <View style={styles.zoomControls}>
                                    <TouchableOpacity
                                        style={styles.zoomButton}
                                        onPress={() => setMapZoom(prev => Math.min(prev + 1, 20))}
                                    >
                                        <Ionicons name="add" size={moderateScale(20)} color={COLORS.white} />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.zoomButton}
                                        onPress={() => setMapZoom(prev => Math.max(prev - 1, 1))}
                                    >
                                        <Ionicons name="remove" size={moderateScale(20)} color={COLORS.white} />
                                    </TouchableOpacity>
                                </View>

                                {/* Reject Button */}
                                <TouchableOpacity
                                    style={styles.rejectButton}
                                    onPress={showRejectConfirmationModal}
                                >
                                    <Text style={styles.rejectButtonText}>Reject</Text>
                                </TouchableOpacity>
                            </View>
                        </ImageBackground>
                    ) : (
                        <View style={[styles.mapBackground, { backgroundColor: COLORS.gray300 }]}>
                            <View style={styles.mapLoadingContainer}>
                                <Ionicons
                                    name="map-outline"
                                    size={moderateScale(40)}
                                    color={COLORS.gray500}
                                />
                                <Text style={styles.mapLoadingText}>Loading map...</Text>
                            </View>
                        </View>
                    )}

                    <Animated.View
                        style={[
                            styles.modalContainer,
                            {
                                backgroundColor: theme.colors.surface,
                                transform: [{ translateY: slideAnim }],
                                paddingBottom: bottom,
                            },
                        ]}
                    >
                        <SafeAreaView style={styles.safeArea} edges={['top']}>
                            {/* Header */}
                            <View style={[styles.header, { backgroundColor: theme.colors.primary }]}>
                                <View style={styles.headerContent}>
                                    <View style={styles.orderInfo}>
                                        <Ionicons
                                            name="cube"
                                            size={moderateScale(20)}
                                            color={COLORS.white}
                                        />
                                        <Text style={styles.orderTitle}>New Order Available</Text>
                                    </View>
                                    <Text style={styles.orderId}>#{orderData.order.orders_id}</Text>
                                </View>
                            </View>

                            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

                                {/* Store Info */}
                                <View style={[styles.section, { backgroundColor: theme.colors.surfaceVariant }]}>
                                    {/* Earning Info */}
                                    {orderData.delivery_boy_earning !== undefined && orderData.delivery_boy_earning !== null && (
                                        <View style={styles.earningInfo}>
                                            <Text style={[styles.earningAmount, { color: theme.colors.onSurface }]}>
                                                ₹{(orderData.delivery_boy_earning || 0).toFixed(2)}
                                            </Text>
                                            <Text style={[styles.earningTitle, { color: theme.colors.onSurfaceVariant }]}>
                                                Estimated earnings
                                            </Text>
                                        </View>
                                    )}
                                    <View style={styles.sectionHeader}>
                                        <Ionicons
                                            name="storefront"
                                            size={moderateScale(18)}
                                            color={theme.colors.primary}
                                        />
                                        <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                                            Store Details
                                        </Text>
                                    </View>
                                    <View style={styles.storeInfo}>

                                        <Text style={[styles.storeName, { color: theme.colors.onSurface }]}>
                                            {orderData.seller_info.store_name}
                                        </Text>
                                        <Text style={[styles.storeAddress, { color: theme.colors.onSurfaceVariant }]}>
                                            {orderData.seller_info.address}
                                        </Text>

                                        {/* Distance Information */}
                                        <View style={styles.distanceInfoWrapper}>
                                            {/* Pickup Distance */}
                                            {orderData.distance_to_seller !== null && orderData.distance_to_seller !== undefined && (
                                                <View style={styles.distanceContainer}>
                                                    <Ionicons
                                                        name="location"
                                                        size={moderateScale(14)}
                                                        color={COLORS.blue}
                                                    />
                                                    <Text style={[styles.distanceLabel, { color: theme.colors.onSurface }]}>
                                                        Pickup: <Text style={{ color: COLORS.blue, fontWeight: FONTS.weight.bold }}>{(orderData.distance_to_seller || 0).toFixed(2)} km</Text>
                                                    </Text>
                                                </View>
                                            )}

                                            {/* Drop Distance */}
                                            {orderData.distance_to_user !== null && orderData.distance_to_user !== undefined && (
                                                <View style={styles.distanceContainer}>
                                                    <Ionicons
                                                        name="navigate"
                                                        size={moderateScale(14)}
                                                        color={COLORS.green}
                                                    />
                                                    <Text style={[styles.distanceLabel, { color: theme.colors.onSurface }]}>
                                                        Drop: <Text style={{ color: COLORS.green, fontWeight: FONTS.weight.bold }}>{(orderData.distance_to_user || 0).toFixed(2)} km</Text>
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                </View>

                            </ScrollView>

                            {/* Accept Button */}
                            <View style={[styles.acceptButtonContainer, { backgroundColor: theme.colors.surface }]}>
                                <SwipeButton
                                    disabled={isProcessing || hasBeenProcessed}
                                    swipeSuccessThreshold={100}
                                    height={moderateScale(60)}
                                    width={buttonWidth}
                                    title="Slide to accept"
                                    titleStyles={{
                                        fontSize: moderateScale(14),
                                        fontWeight: FONTS.weight.bold,
                                        color: COLORS.white,
                                    }}
                                    thumbIconBackgroundColor={COLORS.white}
                                    thumbIconBorderColor={COLORS.primary}
                                    thumbIconComponent={() => (
                                        isProcessing ? (
                                                <ActivityIndicator size="small" color={COLORS.primary} />
                                        ) : (
                                            <Ionicons name="arrow-forward" size={moderateScale(24)} color={COLORS.primary} />
                                        )
                                    )}
                                    railBackgroundColor={COLORS.green}
                                    railBorderColor={COLORS.gray300}
                                    railFillBackgroundColor={COLORS.green}
                                    railFillBorderColor={COLORS.green}
                                    onSwipeSuccess={handleAccept}
                                    shouldResetAfterSuccess={false}
                                />
                            </View>
                        </SafeAreaView>
                    </Animated.View>
                </Animated.View>

                {/* Rejection Confirmation Modal */}
                <ConfirmationModal
                    visible={showRejectConfirmation}
                    onClose={() => setShowRejectConfirmation(false)}
                    onConfirm={handleReject}
                    title="Reject Order"
                    message={`Are you sure you want to reject order #${orderData?.order.orders_id}? This action cannot be undone.`}
                    confirmText="Yes, Reject"
                    cancelText="Cancel"
                    type="warning"
                    icon="AlertTriangle"
                    loading={isProcessing}
                    confirmButtonColor={COLORS.red500}
                />
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: COLORS.overlay,
        justifyContent: 'flex-end',
    },
    mapBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: screenHeight * 0.4,
        zIndex: 0,
    },
    mapOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.md,
    },
    mapLoadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: verticalScale(SPACING.sm),
    },
    mapLoadingText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        color: COLORS.gray500,
        fontWeight: FONTS.weight.medium,
    },
    zoomControls: {
        position: 'absolute',
        top: verticalScale(SPACING.md),
        right: scale(SPACING.md),
        flexDirection: 'column',
        gap: verticalScale(SPACING.xs),
    },
    zoomButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: BORDER_RADIUS.full,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.md,
    },
    rejectButton: {
        position: 'absolute',
        top: verticalScale(SPACING.md),
        left: scale(SPACING.md),
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        backgroundColor: 'rgba(220, 38, 38, 0.9)',
        borderRadius: BORDER_RADIUS.sm,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.md,
    },
    rejectButtonText: {
        fontSize: moderateScale(12),
        fontWeight: FONTS.weight.semibold,
        color: COLORS.white,
    },
   
    modalContainer: {
        height: screenHeight * 0.6,
        ...SHADOWS.sm,
        overflow: 'hidden',
    },
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: wp('4%'),
        paddingVertical: verticalScale(SPACING.md),
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    orderInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    orderTitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: TYPOGRAPHY.h6.fontWeight,
        color: COLORS.white,
        marginLeft: scale(SPACING.sm),
        flex: 1,
    },
    orderId: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        color: COLORS.white,
        opacity: 0.9,
        fontWeight: FONTS.weight.medium,
    },
    content: {
        flex: 1,
        paddingHorizontal: wp('0%'),
        paddingVertical: verticalScale(0),
    },
    section: {
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        ...SHADOWS.sm,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: verticalScale(SPACING.sm),
    },
    sectionTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: TYPOGRAPHY.h6.fontWeight,
        marginLeft: scale(SPACING.sm),
    },
    storeInfo: {
        flex: 1,
    },
    storeName: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: TYPOGRAPHY.bodyLarge.fontWeight,
        marginBottom: verticalScale(SPACING.sm),
    },
    storeAddress: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(20),
        color: COLORS.gray600,
        marginBottom: verticalScale(SPACING.sm),
    },
    distanceInfoWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: verticalScale(SPACING.sm),
        gap: scale(SPACING.md),
        flexWrap: 'wrap',
    },
    distanceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: scale(SPACING.sm),
    },
    distanceLabel: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
        marginLeft: scale(SPACING.xs),
    },
    earningInfo: {
        alignItems: 'center',
        marginVertical: verticalScale(SPACING.md),
        borderBottomWidth: 1,
        borderBottomColor: COLORS.gray200,
        paddingBottom: verticalScale(SPACING.sm),
    },
    earningTitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.medium,
        color: COLORS.gray600,
        marginTop: verticalScale(SPACING.xs),
        textAlign: 'center',
    },
    earningAmount: {
        fontSize: moderateScale(32),
        fontWeight: '800',
        color: COLORS.gray900,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    addressText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(22),
        color: COLORS.gray700,
        marginBottom: verticalScale(SPACING.sm),
    },
    noteText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        lineHeight: moderateScale(22),
        fontStyle: 'italic',
        color: COLORS.gray600,
    },
    expiryText: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: TYPOGRAPHY.h6.fontWeight,
        color: COLORS.orange,
    },
    acceptButtonContainer: {
        paddingHorizontal: wp('5%'),
        paddingTop: verticalScale(SPACING.md),
        paddingBottom: verticalScale(SPACING.lg),
        borderTopWidth: 1,
        borderTopColor: COLORS.gray200,
    },
    acceptButtonInstructions: {
        alignItems: 'center',
        marginBottom: verticalScale(SPACING.md),
    },
    acceptButtonInstructionText: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
        textAlign: 'center',
    },
    acceptButton: {
        height: moderateScale(60),
        borderRadius: moderateScale(30),
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',     
        borderWidth: 1,
        borderColor: COLORS.gray300,       
    },
    acceptButtonProgressContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    acceptButtonProgressText: {
        fontSize: moderateScale(14),
        fontWeight: FONTS.weight.bold,
        color: COLORS.white,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
        marginBottom: verticalScale(2),
    },
    acceptButtonProgressSubText: {
        fontSize: moderateScale(9),
        fontWeight: FONTS.weight.medium,
        color: COLORS.white,
        opacity: 0.9,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    acceptButtonThresholdIndicator: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    acceptButtonThresholdText: {
        position: 'absolute',
        top: moderateScale(-20),
        fontSize: moderateScale(9),
        fontWeight: FONTS.weight.bold,
        color: COLORS.orange,
        backgroundColor: COLORS.white,
        paddingHorizontal: moderateScale(3),
        paddingVertical: moderateScale(1),
        borderRadius: moderateScale(3),
        borderWidth: 1,
        borderColor: COLORS.orange,
    },
    acceptButtonThumb: {
        position: 'absolute',
        left: 0,
        top: '50%',
        marginTop: moderateScale(-25),
        width: moderateScale(50),
        height: moderateScale(50),
        borderRadius: moderateScale(25),
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.primary,
        ...SHADOWS.lg,
        elevation: 8,
        zIndex: 10,
    },
    acceptButtonIconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    acceptButtonProcessingIndicator: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    acceptButtonProcessingText: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.bold,
        color: COLORS.gray700,
    },
});

export default OrderNotificationModal;
