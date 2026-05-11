import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';

type RootStackParamList = {
  Earnings: undefined;
  WithdrawSuccess: {
    amount: string;
  };
};

type WithdrawSuccessNavigationProp = NativeStackNavigationProp<RootStackParamList, 'WithdrawSuccess'>;

const WithdrawSuccessScreen: React.FC = () => {
  const navigation = useNavigation<WithdrawSuccessNavigationProp>();
  const route = useRoute();

  // Get amount from route params
  const amount = (route.params as any)?.amount || '0';

  const handleGoToPocket = () => {
    navigation.navigate('Earnings');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      <View style={styles.container}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons 
              name="checkmark-circle" 
              size={moderateScale(100)} 
              color={COLORS.green} 
            />
          </View>
        </View>

        {/* Success Message */}
        <View style={styles.messageContainer}>
          <Text style={styles.title}>Withdrawal Request Submitted</Text>
          <Text style={styles.subtitle}>
            Your withdrawal request of ₹{amount} has been submitted successfully
          </Text>
        </View>

      

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={moderateScale(20)} color={COLORS.gray600} />
            <Text style={styles.infoText}>
              Amount will be credited to your registered bank account within 1 hour
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleGoToPocket}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Go to Pocket</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: wp('6%'),
    paddingTop: hp('8%'),
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: verticalScale(SPACING.xl),
  },
  iconCircle: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(70),
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#DCFCE7',
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(SPACING.xl),
    paddingHorizontal: wp('4%'),
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.h4.fontSize),
    fontWeight: FONTS.weight.semibold,
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    color: COLORS.gray700,
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  amountCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(BORDER_RADIUS.xl),
    padding: moderateScale(SPACING.lg),
    marginBottom: verticalScale(SPACING.lg),
    ...SHADOWS.lg,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountIconWrapper: {
    width: moderateScale(50),
    height: moderateScale(50),
    borderRadius: moderateScale(25),
    backgroundColor: '#F0F4FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(SPACING.md),
  },
  amountInfo: {
    flex: 1,
  },
  amountLabel: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    color: COLORS.gray600,
    fontWeight: FONTS.weight.medium,
    marginBottom: verticalScale(4),
  },
  amountValue: {
    fontSize: moderateScale(TYPOGRAPHY.h2.fontSize),
    color: COLORS.primary,
    fontWeight: FONTS.weight.bold,
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: moderateScale(BORDER_RADIUS.lg),
    padding: moderateScale(SPACING.md),
    marginBottom: verticalScale(SPACING.xl),
    borderWidth: 1,
    borderColor: COLORS.gray200,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray700,
    marginLeft: scale(SPACING.sm),
    lineHeight: moderateScale(20),
  },
  button: {
    width: '100%',
    backgroundColor: COLORS.green,
    borderRadius: moderateScale(BORDER_RADIUS.lg),
    paddingVertical: verticalScale(SPACING.md),
    alignItems: 'center',
    justifyContent: 'center',   
    marginTop: 'auto',
    marginBottom: verticalScale(SPACING.lg),
  },
  buttonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
});

export default WithdrawSuccessScreen;
