import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { useTheme } from '../../Contexts/ThemeContext';
import CommonHeader from '../../Components/Header/CommonHeader';

type RootStackParamList = {
  Settings: undefined;
  TermsAndConditions: undefined;
};

type TermsAndConditionsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'TermsAndConditions'>;

const TermsAndConditionsScreen: React.FC = () => {
  const navigation = useNavigation<TermsAndConditionsScreenNavigationProp>();
  const { theme, isDark } = useTheme();

  const handleBackPress = () => {
    navigation.goBack();
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollView: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: wp('4%'),
    },
    content: {
      backgroundColor: theme.colors.surface,
      padding: moderateScale(SPACING.lg),
      borderRadius: BORDER_RADIUS.md,
      marginVertical: verticalScale(SPACING.sm),
      ...SHADOWS.sm,
    },
    lastUpdated: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      fontStyle: 'italic',
      color: theme.colors.onSurfaceVariant,
      marginBottom: verticalScale(SPACING.md),
      textAlign: 'center',
    },
    section: {
      marginBottom: verticalScale(SPACING.md),
    },
    sectionTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(SPACING.sm),
    },
    paragraph: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      lineHeight: moderateScale(20, 0.3),
      marginBottom: verticalScale(SPACING.sm),
    },
    bulletPoint: {
      flexDirection: 'row',
      marginBottom: verticalScale(SPACING.sm),
      paddingLeft: scale(SPACING.md),
    },
    bulletDot: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      color: theme.colors.primary,
      marginRight: scale(SPACING.sm),
      marginTop: verticalScale(-2),
    },
    bulletText: {
      flex: 1,
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      lineHeight: moderateScale(20, 0.3),
    },
    bold: {
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
    },
    contactInfo: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.medium,
      color: theme.colors.primary,
      lineHeight: moderateScale(22, 0.3),
      marginTop: verticalScale(SPACING.sm),
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />

      {/* Header */}
      <CommonHeader
        title="Terms and Conditions"
        onBackPress={handleBackPress}
        showBackButton={true}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.content, { backgroundColor: theme.colors.surface }]}>
          {/* Last Updated */}
          <Text style={[styles.lastUpdated, { color: theme.colors.onSurfaceVariant }]}>
            Last Updated: October 15, 2025
          </Text>

          {/* Introduction */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>Introduction</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Welcome to Bringmart Delivery Partner. These Terms and Conditions govern your use of the Bringmart Delivery Partner application and your relationship with Bringmart as a delivery partner. By registering and using our services, you agree to be bound by these terms.
            </Text>
          </View>

          {/* Acceptance of Terms */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>1. Acceptance of Terms</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              By accessing or using the Bringmart Delivery Partner app, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our services.
            </Text>
          </View>

          {/* Eligibility Requirements */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>2. Eligibility Requirements</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              To become a Bringmart delivery partner, you must:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Be at least 18 years of age
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Possess a valid government-issued identification (Aadhaar, PAN)
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Hold a valid driving license and vehicle registration (for vehicle-based delivery)
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Have a valid bank account for receiving payments
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Own a smartphone with internet connectivity
              </Text>
            </View>
          </View>

          {/* Partner Relationship */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>3. Independent Contractor Status</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              As a delivery partner, you are an independent contractor and not an employee of Bringmart. You have the freedom to choose when and how often you work. Bringmart does not provide employment benefits such as minimum wage, overtime, insurance, or other benefits available to employees.
            </Text>
          </View>

          {/* Responsibilities */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>4. Delivery Partner Responsibilities</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              As a delivery partner, you agree to:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Accept and complete delivery orders in a timely and professional manner
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Maintain accurate location tracking during deliveries
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Handle customer orders with care and ensure safe delivery
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Maintain professional conduct with customers and merchants
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Keep your vehicle and delivery equipment in good working condition
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Follow all traffic laws and safety regulations
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Maintain valid insurance for yourself and your vehicle
              </Text>
            </View>
          </View>

          {/* Payment Terms */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>5. Payment and Earnings</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Delivery partners earn money based on completed deliveries. Earnings are calculated based on distance, time, and demand. Bringmart reserves the right to adjust pricing and commission structures with prior notice. Payments are processed according to the payment schedule communicated through the app.
            </Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              You are responsible for any applicable taxes on your earnings as an independent contractor.
            </Text>
          </View>

          {/* Account Security */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>6. Account Security</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              You are responsible for maintaining the confidentiality of your account credentials. You must not share your account with others. Any activity performed using your account will be your responsibility. Notify us immediately if you suspect unauthorized access to your account.
            </Text>
          </View>

          {/* Prohibited Activities */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>7. Prohibited Activities</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              You must not:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Use the app for any illegal or unauthorized purpose
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Manipulate or interfere with the app's functionality
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Engage in fraudulent activities or create fake deliveries
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Harass, threaten, or discriminate against customers or staff
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Use multiple accounts to circumvent platform rules
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Collect customer information for unauthorized purposes
              </Text>
            </View>
          </View>

          {/* Suspension and Termination */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>8. Suspension and Termination</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Bringmart reserves the right to suspend or terminate your account at any time for violations of these terms, fraudulent activities, poor performance, or other legitimate business reasons. You may also terminate your account at any time through the app settings.
            </Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Upon termination, you must complete any pending deliveries and will receive payment for completed work according to the standard payment schedule.
            </Text>
          </View>

          {/* Liability */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>9. Limitation of Liability</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Bringmart is not liable for any damages, injuries, or losses incurred while performing deliveries. As an independent contractor, you assume all risks associated with delivery activities. You are responsible for obtaining appropriate insurance coverage for yourself and your vehicle.
            </Text>
          </View>

          {/* Indemnification */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>10. Indemnification</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              You agree to indemnify and hold Bringmart harmless from any claims, damages, losses, or expenses arising from your use of the app, your delivery activities, or your violation of these terms or applicable laws.
            </Text>
          </View>

          {/* Intellectual Property */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>11. Intellectual Property</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              All content, trademarks, logos, and intellectual property in the Bringmart app are owned by Bringmart. You may not use, copy, or distribute any of our intellectual property without prior written permission.
            </Text>
          </View>

          {/* Dispute Resolution */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>12. Dispute Resolution</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Any disputes arising from these terms or your use of the app will be resolved through arbitration in accordance with the laws of India. The arbitration will be conducted in the jurisdiction where Bringmart's main office is located.
            </Text>
          </View>

          {/* Changes to Terms */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>13. Changes to Terms</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Bringmart reserves the right to modify these Terms and Conditions at any time. We will notify you of significant changes through the app or via email. Your continued use of the app after changes constitutes acceptance of the updated terms.
            </Text>
          </View>

          {/* Governing Law */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>14. Governing Law</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              These Terms and Conditions are governed by the laws of India. Any legal proceedings will be conducted in the courts of the jurisdiction where Bringmart's registered office is located.
            </Text>
          </View>

          {/* Contact */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>15. Contact Information</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              If you have any questions about these Terms and Conditions, please contact us at:
            </Text>
            <Text style={[styles.contactInfo, { color: theme.colors.primary }]}>
              Email: {COMPANY.supportEmail}{'\n'}
              Phone: {COMPANY.phone}{'\n'}
              Address: {COMPANY.fullName}
            </Text>
          </View>

          {/* Acceptance */}
          <View style={styles.section}>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant, fontStyle: 'italic' }]}>
              By using the Bringmart Delivery Partner app, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TermsAndConditionsScreen;

