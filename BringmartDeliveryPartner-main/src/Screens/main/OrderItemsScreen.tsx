import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  Modal,
  Animated,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useRoute } from '@react-navigation/native';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { useToast, CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';

type RootStackParamList = {
  OrderItems: {
    items: any[];
    sellerInfo?: any;
    orderData?: any;
    paymentMethod?: string | null;
    orderTotals?: any;
  };
};

type OrderItemsRouteProp = RouteProp<RootStackParamList, 'OrderItems'>;

const { width } = Dimensions.get('window');

const OrderItemsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const route = useRoute<OrderItemsRouteProp>();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();

  const [items, setItems] = useState<any[]>([]);
  const [sellerInfo, setSellerInfo] = useState<any>({});
  const [orderData, setOrderData] = useState<any>({});
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [orderTotals, setOrderTotals] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [imageAnimation] = useState(new Animated.Value(0));

  // Get data from route params
  useEffect(() => {
    if (route.params?.items) {
      setItems(route.params.items);
    }
    if (route.params?.sellerInfo) {
      setSellerInfo(route.params.sellerInfo);     
    }
    if (route.params?.orderData) {
      setOrderData(route.params.orderData);
    }
    if (route.params?.paymentMethod !== undefined) {
      setPaymentMethod(route.params.paymentMethod);
    }
    if (route.params?.orderTotals) {
      setOrderTotals(route.params.orderTotals);
    }
  }, [route.params]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate refresh - in real app, you might want to refetch data
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleSupportPress = useCallback(() => {
    Linking.openURL(`tel:${COMPANY.phone}`);
  }, []);

  const handleHelpPress = useCallback(() => {
    navigation.navigate('HelpCenter' as never);
  }, [navigation]);

  const handleCallStore = useCallback((mobile: string) => {
    try {     
      // Clean the mobile number (remove spaces, dashes, etc.)
      const cleanNumber = mobile.replace(/[\s\-\(\)]/g, '');
      const phoneNumber = cleanNumber.startsWith('+') ? cleanNumber : `+91${cleanNumber}`;   
      
      Linking.openURL(`tel:${phoneNumber}`);
      showToast('Calling store...', 'success');
    } catch (error) {
      console.error('Error making phone call:', error);
      showToast('Unable to make phone call', 'error');
    }
  }, [showToast]);

  const handleImagePress = useCallback((imageUri: string) => {
    setSelectedImage(imageUri);
    setShowImageModal(true);
    
    // Start zoom in animation
    Animated.timing(imageAnimation, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [imageAnimation]);

  const handleCloseImageModal = useCallback(() => {
    // Start zoom out animation
    Animated.timing(imageAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowImageModal(false);
      setSelectedImage('');
    });
  }, [imageAnimation]);

  const renderProductItem = (item: any, index: number) => (
    <View key={index} style={[styles.productCard, { backgroundColor: theme.colors.surface }]}>
      <TouchableOpacity 
        style={styles.productImageContainer}
        onPress={() => handleImagePress(item.image)}
        activeOpacity={0.8}
      >
        <Image 
          source={{ uri: item.image }} 
          style={styles.productImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
      
      <View style={styles.productDetails}>
        <Text style={[styles.productName, { color: theme.colors.onSurface }]}>
          {item.product_name || 'Product Name'}
        </Text>
        
        <View style={styles.productMetaRow}>
          {item.variant_name && (
            <Text style={[styles.variantName, { color: theme.colors.onSurfaceVariant }]} numberOfLines={1}>
              {item.variant_name}
            </Text>
          )}
          
          <View style={styles.quantityContainer}>
            <Ionicons name="cube-outline" size={moderateScale(12)} color={COLORS.primary} />
            <Text style={[styles.quantityText, { color: theme.colors.onSurface }]}>
              Qty:
            </Text>
            <Text style={[styles.quantityText, { color: theme.colors.onSurface }]}>
              {item.quantity || 1}
            </Text>
          </View>
          
          {paymentMethod === 'COD' && (
          <View style={styles.priceContainer}>
            <Ionicons name="cash-outline" size={moderateScale(12)} color={COLORS.green} />
              <Text style={[styles.priceText, { color: COLORS.green }]}>
                ₹{item.sub_total?.toFixed(2) || item.price?.toFixed(2) || '0.00'}
            </Text>
          </View>
          )}
        </View>
        
        {item.total_amount && (
          <View style={styles.totalAmountContainer}>
            <Text style={[styles.totalAmountLabel, { color: theme.colors.onSurfaceVariant }]}>
              Total:
            </Text>
            <Text style={[styles.totalAmountValue, { color: theme.colors.onSurface }]}>
              ₹{item.total_amount}
            </Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={theme.colors.primary} />
      
      {/* Header */}
      <CommonHeader
        title="Order Items"
        onBackPress={handleBackPress}
        showBackButton={true}
        rightComponent={
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleHelpPress}>
              <Ionicons name="help-circle-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleSupportPress}>
              <Ionicons name="call-outline" size={moderateScale(22)} color={isDark ? COLORS.white : COLORS.black} />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: verticalScale(SPACING.xl) }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Store Information */}
        {sellerInfo && Object.keys(sellerInfo).length > 0 && (
          <View style={[styles.storeCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.storeHeader}>
              <View style={styles.storeInfo}>
                <View style={[styles.storeIconContainer, { backgroundColor: COLORS.orange }]}>
                  {sellerInfo.logo ? (
                    <Image source={{ uri: sellerInfo.logo }} style={styles.storeLogo} />
                  ) : (
                    <Ionicons name="storefront" size={moderateScale(20)} color={COLORS.white} />
                  )}
                </View>
                <View style={styles.storeDetails}>
                  <View style={styles.storeNameRow}>
                    <Text style={[styles.storeName, { color: theme.colors.onSurface }]}>
                      {sellerInfo.store_name || sellerInfo.name || 'Store'}
                    </Text>
                    {sellerInfo.mobile && (
                      <TouchableOpacity 
                        style={styles.callButton}
                        onPress={() => handleCallStore(sellerInfo.mobile)}
                      >
                        <Ionicons name="call" size={moderateScale(18)} color={COLORS.green} />
                      </TouchableOpacity>
                    )}
                  </View>
                   {sellerInfo.address && (
                     <Text style={[styles.storeAddress, { color: theme.colors.onSurfaceVariant }]} numberOfLines={2}>
                       <Ionicons name="location-outline" size={moderateScale(14)} color={COLORS.primary} /> {sellerInfo.address}
                     </Text>
                   )}                  
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Products Count */}
        <View style={[styles.countCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.countInfo}>
            <Ionicons name="cube" size={moderateScale(20)} color={COLORS.primary} />
            <Text style={[styles.countText, { color: theme.colors.onSurface }]}>
              {items.length} {items.length === 1 ? 'Item' : 'Items'} in this order
            </Text>
          </View>
        </View>

        {/* Products List */}
        <View style={styles.productsList}>
          {items.map((item, index) => renderProductItem(item, index))}
        </View>

        {/* COD Total Amount Card */}
        {paymentMethod === 'COD' && orderTotals && orderTotals.total && (
          <View style={[styles.codTotalCard, { backgroundColor: COLORS.green + '15' }]}>
            <View style={styles.codTotalHeader}>
              <Ionicons name="cash" size={moderateScale(24)} color={COLORS.green} />
              <Text style={[styles.codTotalLabel, { color: theme.colors.onSurface }]}>
                Amount to Collect (COD)
              </Text>
            </View>
            <Text style={[styles.codTotalAmount, { color: COLORS.green }]}>
              ₹{orderTotals.total.toFixed(2)}
            </Text>
            <Text style={[styles.codTotalNote, { color: theme.colors.onSurfaceVariant }]}>
              Collect this amount from customer at delivery
            </Text>
          </View>
        )}

        {/* Empty State */}
        {items.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={moderateScale(60)} color={COLORS.gray400} />
            <Text style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
              No Items Found
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.colors.onSurfaceVariant }]}>
              There are no items in this order.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Image Zoom Modal */}
      <Modal
        visible={showImageModal}
        transparent={true}
        animationType="none"
        onRequestClose={handleCloseImageModal}
      >
        <View style={styles.imageModalOverlay}>
          <TouchableOpacity 
            style={styles.imageModalBackdrop}
            onPress={handleCloseImageModal}
            activeOpacity={1}
          />
          <Animated.View 
            style={[
              styles.imageModalContainer,
              {
                transform: [
                  {
                    scale: imageAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 1],
                    }),
                  },
                ],
                opacity: imageAnimation,
              },
            ]}
          >
            <TouchableOpacity 
              style={styles.closeImageButton}
              onPress={handleCloseImageModal}
            >
              <Ionicons name="close" size={moderateScale(24)} color={COLORS.white} />
            </TouchableOpacity>
            
            <Image 
              source={{ uri: selectedImage }} 
              style={styles.zoomedImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
});

OrderItemsScreen.displayName = 'OrderItemsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  
  countCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.md),
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  countInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  countText: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,   
  },
  storeCard: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),   
    marginBottom: verticalScale(SPACING.xs),
    ...SHADOWS.sm,
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  storeIconContainer: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  storeLogo: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
  },
  storeDetails: {
    flex: 1,
  },
  storeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(SPACING.xs),
  },
  storeName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.semibold,
    flex: 1,
    marginRight: scale(SPACING.sm),
  },
  callButton: {
    padding: moderateScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.green + '10',
  },
  storeAddress: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize), 
  },
  storeMobile: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginTop: verticalScale(SPACING.xs),
  },
  productsList: {
    gap: verticalScale(SPACING.sm),
  },
  productCard: {
    flexDirection: 'row',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),     
    ...SHADOWS.sm,
  },
  productImageContainer: {
    marginRight: scale(SPACING.md),
  },
  productImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: BORDER_RADIUS.md,
  },
  productDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,    
    marginBottom: verticalScale(SPACING.xs),
  },
  variantName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    flex: 1,
    marginRight: scale(SPACING.sm),
  },
  productMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
  },
  quantityText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
    color: COLORS.primary,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.xs),
    backgroundColor: COLORS.green + '10',
    paddingHorizontal: scale(SPACING.xs),
    paddingVertical: verticalScale(SPACING.xs),
    borderRadius: BORDER_RADIUS.sm,
  },
  priceText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.green,
  },
  totalAmountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: verticalScale(SPACING.xs),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
  totalAmountLabel: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  totalAmountValue: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.bold,  
    color: COLORS.primary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(SPACING.xl * 2),
    paddingHorizontal: wp('8%'),
  },
  emptyTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold, 
    marginTop: verticalScale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize), 
    textAlign: 'center',
  },
  // Image Modal Styles
  imageModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageModalContainer: {
    width: wp('90%'),
    height: hp('70%'),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  closeImageButton: {
    position: 'absolute',
    top: verticalScale(SPACING.md),
    right: scale(SPACING.md),
    zIndex: 1,
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomedImage: {
    width: '100%',
    height: '100%',
    borderRadius: BORDER_RADIUS.lg,
  },
  codTotalCard: {
    marginHorizontal: moderateScale(SPACING.md),
    marginTop: verticalScale(SPACING.md),
    padding: moderateScale(SPACING.lg),
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.green + '40', 
  },
  codTotalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
    marginBottom: verticalScale(SPACING.sm),
  },
  codTotalLabel: {
    fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
    fontWeight: FONTS.weight.semibold,
  },
  codTotalAmount: {
    fontSize: moderateScale(TYPOGRAPHY.h3.fontSize),
    fontWeight: FONTS.weight.bold,
    marginTop: verticalScale(SPACING.xs),
    marginBottom: verticalScale(SPACING.sm),
  },
  codTotalNote: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontStyle: 'italic',
    lineHeight: moderateScale(18),
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(SPACING.sm),
  },
  headerActionButton: {
    padding: moderateScale(SPACING.xs),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default OrderItemsScreen;
