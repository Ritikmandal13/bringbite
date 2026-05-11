import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  ImageBackground,
  RefreshControl,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigationWithLoading } from '../../Hooks';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { useToast, CommonHeader, ContentLoader } from '../../Components';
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
  Gigs: undefined;
  GigsBooking: {
    gigsData?: any;
  };
};

type GigsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Gigs'>;

const GigsScreen: React.FC = React.memo(() => {
  const navigation = useNavigationWithLoading();
  const { top, bottom } = useSafeAreaInsets();
  const { showToast } = useToast();
  const { theme, isDark } = useTheme();
  const { user, token } = useAppSelector((state) => state.auth);


  const [refreshing, setRefreshing] = useState(false);
  const [gigsData, setGigsData] = useState<any>(null);
  const [isLoadingGigs, setIsLoadingGigs] = useState(false);
  const [hasInitialDataLoaded, setHasInitialDataLoaded] = useState(false);

  // Fetch available gigs data
  const fetchAvailableGigs = useCallback(async () => {
    if (!token) {
      return;
    }

    if (isLoadingGigs) {
      return;
    }

    setIsLoadingGigs(true);
    try {
      const response = await api.deliveryAPI.getAvailableGigs(token);

      if (response.status === true && response.data) {
        setGigsData(response.data);
      } else {
        showToast('Failed to load gigs data', 'error');
      }
    } catch (error) {
      console.error('Error fetching gigs data:', error);
      showToast('Failed to load gigs data', 'error');
    } finally {
      setIsLoadingGigs(false);
    }
  }, [token, showToast]);

  // Fetch data when component mounts - only once
  useEffect(() => {
    if (token && !hasInitialDataLoaded) {
      setHasInitialDataLoaded(true);
      fetchAvailableGigs();
    }
  }, [token, hasInitialDataLoaded, fetchAvailableGigs]); // Only depend on token and load flag



  // Get today's date from API response
  const todayDateInfo = React.useMemo(() => {
    if (!gigsData?.today_date) return null;

    const todayDate = new Date(gigsData.today_date.split('/').reverse().join('-'));
    const result = {
      date: todayDate.getDate().toString(),
      day: todayDate.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: todayDate.toLocaleDateString('en-GB'),
      formattedDate: todayDate.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        weekday: 'long'
      })
    };

    return result;
  }, [gigsData]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleHelpPress = useCallback(() => {
    navigation.navigate('HelpCenter');
  }, [navigation]);

  const handleGigPress = useCallback((gig: any) => {
    if (gig.isLocked) {
      showToast('This gig is locked. Improve your medal to unlock!', 'warning');
    } else {
      // Pass the gigs data to the booking screen
      navigation.navigate('GigsBooking', { gigsData: gigsData });
    }
  }, [navigation, showToast, gigsData]);

  const handleViewOffers = useCallback(() => {
    showToast('Viewing offers...', 'info');
  }, [showToast]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchAvailableGigs();
    } catch (error) {
      console.error('Error during refresh:', error);
      showToast('Failed to refresh data', 'error');
    } finally {
      setRefreshing(false);
    }
  }, [fetchAvailableGigs, showToast]);

  const getStatusColor = (status: string) => {
    return COLORS.gray800;
  };

  const getStatusBackgroundColor = (status: string) => {
    return COLORS.yellow;
  };

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom, backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "light-content"} backgroundColor={COLORS.primary} />

      {/* Common Header */}
      <CommonHeader
        title="Gigs"
        onBackPress={handleBackPress}
        showBackButton={true}
        rightComponent={
          <TouchableOpacity onPress={handleHelpPress} style={styles.helpButton}>
            <Ionicons
              name="help-circle-outline"
              size={moderateScale(24)}
              color={isDark ? COLORS.white : COLORS.black}
            />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[{ paddingBottom: bottom + verticalScale(20) }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Promotional Banner */}
        <View style={styles.bannerContainer}>
          <ImageBackground
            source={require('../../../assets/images/banners/gigs/offer2.png')}
            style={styles.bannerImage}
            imageStyle={styles.bannerImageStyle}
          >
            <View style={styles.bannerContent}>


            </View>
          </ImageBackground>
        </View>

        {/* Special Gigs Section */}
        <View style={styles.gigsSection}>
          <View style={[styles.sectionHeader, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
              AVAILABLE GIGS • {gigsData?.today_date || 'Loading...'}
            </Text>
          </View>

          {isLoadingGigs ? (
            <ContentLoader type="gig" count={2} />
          ) : todayDateInfo ? (
            <TouchableOpacity
              key={todayDateInfo.fullDate}
              style={[styles.gigCard, { backgroundColor: theme.colors.surface }]}
              onPress={() => {
                // Pass all gigs for today to booking screen
                const todayGigsData = {
                  ...gigsData,
                  gigs: gigsData?.gigs || []
                };
                navigation.navigate('GigsBooking', { gigsData: todayGigsData });
              }}
              activeOpacity={0.7}
            >
              <View style={styles.gigLeft}>
                <View style={[styles.dateContainer, { backgroundColor: getStatusBackgroundColor('open') }]}>
                  <Text style={[styles.dateNumber, { color: getStatusColor('open') }]}>{todayDateInfo.date}</Text>
                  <Text style={[styles.dayText, { color: getStatusColor('open') }]}>{todayDateInfo.day}</Text>
                </View>
                <View style={styles.gigInfo}>
                  <Text style={[styles.gigTitle, { color: theme.colors.onSurface }]}>Booking Open</Text>
                  <Text style={[styles.gigSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                    Book Star Gigs to improve your medal
                  </Text>
                </View>
              </View>
              <View style={styles.gigRight}>
                <Ionicons name="star" size={moderateScale(16)} color={COLORS.primary} />
              </View>
            </TouchableOpacity>
          ) : (
            <View style={[styles.gigCard, { backgroundColor: theme.colors.surface, alignItems: 'center', paddingVertical: verticalScale(SPACING.lg) }]}>
              <Text style={[styles.gigTitle, { color: theme.colors.onSurface }]}>No gigs available for today</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
});

GigsScreen.displayName = 'GigsScreen';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightBlue,
  },
  scrollView: {
    flex: 1,
  },
  bannerContainer: {
    paddingHorizontal: wp('4%'),
    paddingVertical: verticalScale(SPACING.sm),
    ...SHADOWS.sm,
  },
  bannerImage: {
    width: '100%',
    height: verticalScale(130),
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  bannerImageStyle: {
    borderRadius: BORDER_RADIUS.lg,
  },
  bannerContent: {
    flex: 1,
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.md),
    justifyContent: 'space-between',
  },
  gigsSection: {
    paddingHorizontal: wp('0%'),
  },
  sectionHeader: {
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.xs),
  },
  sectionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.bold,
    textTransform: 'uppercase',
  },
  gigCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(SPACING.md),
    paddingVertical: verticalScale(SPACING.sm),
    marginBottom: verticalScale(SPACING.xs),
    ...SHADOWS.sm,
  },
  gigLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateContainer: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  dateNumber: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.bold,
  },
  dayText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.medium,
  },
  gigInfo: {
    flex: 1,
  },
  gigTitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(SPACING.xs),
  },
  gigSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: FONTS.weight.normal,
  },
  gigRight: {
    padding: scale(SPACING.xs),
  },
  helpButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default GigsScreen;
