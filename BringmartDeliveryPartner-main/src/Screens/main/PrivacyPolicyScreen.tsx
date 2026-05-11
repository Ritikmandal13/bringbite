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
  PrivacyPolicy: undefined;
};

type PrivacyPolicyScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PrivacyPolicy'>;

const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation<PrivacyPolicyScreenNavigationProp>();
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
        title="Privacy Policy"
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
              Welcome to Bringmart Delivery Partner. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you use our delivery partner application and tell you about your privacy rights.
            </Text>
          </View>

          {/* Data We Collect */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>1. Data We Collect</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We collect and process the following types of information:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Personal Information:</Text> Name, mobile number, email address, date of birth, and profile photo
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Identity Documents:</Text> Aadhaar card, PAN card, driving license, vehicle registration certificate
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Location Data:</Text> Real-time location tracking during deliveries for route optimization and customer tracking
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Financial Information:</Text> Bank account details, payment history, earnings records
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Device Information:</Text> Device model, operating system, unique device identifiers, mobile network information
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                <Text style={[styles.bold, { color: theme.colors.onSurface }]}>Usage Data:</Text> Delivery history, order details, app usage patterns, interaction data
              </Text>
            </View>
          </View>

          {/* How We Use Your Data */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>2. How We Use Your Data</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We use your personal data for the following purposes:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To verify your identity and eligibility as a delivery partner
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To facilitate delivery assignments and order management
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To process payments and maintain financial records
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To track deliveries and provide real-time updates to customers
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To communicate important updates, notifications, and support messages
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To improve our services and app performance
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                To comply with legal obligations and prevent fraudulent activities
              </Text>
            </View>
          </View>

          {/* Data Sharing */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>3. Data Sharing and Disclosure</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We may share your personal data with:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Customers, to enable them to track deliveries and contact you
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Payment processors and financial institutions for payment processing
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Service providers who assist in app operations and analytics
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Law enforcement or regulatory authorities when required by law
              </Text>
            </View>
          </View>

          {/* Data Security */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>4. Data Security</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure servers, and regular security audits.
            </Text>
          </View>

          {/* Data Retention */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>5. Data Retention</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We retain your personal data for as long as necessary to provide our services and comply with legal obligations. When you delete your account, we will delete or anonymize your personal data within 30 days, except where we are required to retain it for legal or regulatory purposes.
            </Text>
          </View>

          {/* Your Rights */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>6. Your Rights</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              You have the following rights regarding your personal data:
            </Text>
            
            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Right to access your personal data
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Right to correct inaccurate or incomplete data
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Right to delete your personal data
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Right to withdraw consent for data processing
              </Text>
            </View>

            <View style={styles.bulletPoint}>
              <Text style={[styles.bulletDot, { color: theme.colors.primary }]}>•</Text>
              <Text style={[styles.bulletText, { color: theme.colors.onSurfaceVariant }]}>
                Right to data portability
              </Text>
            </View>
          </View>

          {/* Location Tracking */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>7. Location Tracking</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              Our app uses GPS to track your location during deliveries. This helps optimize delivery routes and allows customers to track their orders in real-time. You can disable location services at any time through your device settings, but this may affect your ability to accept and complete deliveries.
            </Text>
          </View>

          {/* Cookies and Tracking */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>8. Cookies and Tracking Technologies</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We use cookies and similar tracking technologies to improve app functionality, analyze usage patterns, and personalize your experience. You can manage cookie preferences through your device settings.
            </Text>
          </View>

          {/* Changes to Policy */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>9. Changes to This Policy</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              We may update this privacy policy from time to time. We will notify you of any significant changes through the app or via email. Your continued use of the app after changes constitutes acceptance of the updated policy.
            </Text>
          </View>

          {/* Contact */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>10. Contact Us</Text>
            <Text style={[styles.paragraph, { color: theme.colors.onSurfaceVariant }]}>
              If you have any questions or concerns about this privacy policy or our data practices, please contact us at:
            </Text>
            <Text style={[styles.contactInfo, { color: theme.colors.primary }]}>
              Email: {COMPANY.supportEmail}{'\n'}
              Phone: {COMPANY.phone}{'\n'}
              Address: {COMPANY.fullName}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PrivacyPolicyScreen;

