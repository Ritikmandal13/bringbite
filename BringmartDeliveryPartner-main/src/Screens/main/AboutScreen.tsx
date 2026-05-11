import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  Linking,
  TouchableOpacity,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { getVersionString } from '../../Utils/version';

const AboutScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation();

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${COMPANY.supportEmail}?subject=Delivery Partner Support`);
  };

  const handlePhonePress = () => {
    Linking.openURL(`tel:${COMPANY.phone}`);
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: wp('4%'),
    },
    logoContainer: {
      alignItems: 'center',
      marginVertical: verticalScale(30),
      paddingTop: verticalScale(20),
    },
    logo: {
      width: wp('25%'),
      height: wp('25%'),
      borderRadius: BORDER_RADIUS.lg,
      marginBottom: verticalScale(15),
    },
    appName: {
      fontSize: moderateScale(24, 0.3),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onBackground,
      marginBottom: verticalScale(8),
      textAlign: 'center',
    },
    versionText: {
      fontSize: moderateScale(14, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      marginBottom: verticalScale(20),
      textAlign: 'center',
    },
    section: {
      marginBottom: verticalScale(25),
    },
    sectionTitle: {
      fontSize: moderateScale(18, 0.3),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onBackground,
      marginBottom: verticalScale(12),
    },
    description: {
      fontSize: moderateScale(14, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      lineHeight: moderateScale(20, 0.3),
      marginBottom: verticalScale(15),
      textAlign: 'justify',
    },
    featureList: {
      marginLeft: wp('2%'),
    },
    featureItem: {
      fontSize: moderateScale(14, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      marginBottom: verticalScale(8),
      lineHeight: moderateScale(18, 0.3),
    },
    contactSection: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(20),
      ...SHADOWS.sm,
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: verticalScale(12),
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outline,
    },
    contactItemLast: {
      borderBottomWidth: 0,
    },
    contactIcon: {
      marginRight: wp('3%'),
    },
    contactText: {
      fontSize: moderateScale(14, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurface,
      flex: 1,
    },
    companyInfo: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(20),
      ...SHADOWS.sm,
    },
    companyName: {
      fontSize: moderateScale(16, 0.3),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(8),
    },
    companyDescription: {
      fontSize: moderateScale(13, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      lineHeight: moderateScale(18, 0.3),
      textAlign: 'justify',
    },
    footer: {
      alignItems: 'center',
      paddingVertical: verticalScale(20),
      borderTopWidth: 1,
      borderTopColor: theme.colors.outline,
      marginTop: verticalScale(10),
    },
    footerText: {
      fontSize: moderateScale(12, 0.3),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <CommonHeader 
        title="About" 
        showBackButton={true}
        onBackPress={handleBackPress}
      />
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(30) }}
      >
        {/* App Logo and Info */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/logo/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
           <Text style={styles.appName}>BringMart Partner</Text>
           <Text style={styles.versionText}>{getVersionString()}</Text>
        </View>

        {/* App Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About the App</Text>
          <Text style={styles.description}>
            BringMart Partner is a comprehensive delivery management application designed specifically for delivery partners. 
            Our app empowers you to efficiently manage deliveries, track earnings, and provide excellent service to customers.
          </Text>
        </View>

        {/* Key Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Real-time order tracking and management</Text>
            <Text style={styles.featureItem}>• GPS navigation and route optimization</Text>
            <Text style={styles.featureItem}>• Earnings tracking and payment history</Text>
            <Text style={styles.featureItem}>• Customer communication tools</Text>
            <Text style={styles.featureItem}>• Photo capture for delivery confirmation</Text>
            <Text style={styles.featureItem}>• Offline mode for areas with poor connectivity</Text>
            <Text style={styles.featureItem}>• Push notifications for new orders</Text>
            <Text style={styles.featureItem}>• Profile management and document upload</Text>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contact Support</Text>
          
           <TouchableOpacity style={styles.contactItem} onPress={handleEmailPress}>
             <Ionicons 
               name="mail-outline" 
               size={moderateScale(18, 0.3)} 
               color={theme.colors.primary}
               style={styles.contactIcon}
             />
             <Text style={styles.contactText}>{COMPANY.supportEmail}</Text>
             <Ionicons 
               name="chevron-forward" 
               size={moderateScale(14, 0.3)} 
               color={theme.colors.onSurfaceVariant}
             />
           </TouchableOpacity>

           <TouchableOpacity style={styles.contactItem} onPress={handlePhonePress}>
             <Ionicons 
               name="call-outline" 
               size={moderateScale(18, 0.3)} 
               color={theme.colors.primary}
               style={styles.contactIcon}
             />
             <Text style={styles.contactText}>{COMPANY.phone}</Text>
             <Ionicons 
               name="chevron-forward" 
               size={moderateScale(14, 0.3)} 
               color={theme.colors.onSurfaceVariant}
             />
           </TouchableOpacity>

           <TouchableOpacity 
             style={[styles.contactItem, styles.contactItemLast]} 
             onPress={() => handleOpenLink(COMPANY.websiteUrl)}
           >
             <Ionicons 
               name="globe-outline" 
               size={moderateScale(18, 0.3)} 
               color={theme.colors.primary}
               style={styles.contactIcon}
             />
             <Text style={styles.contactText}>{COMPANY.website}</Text>
             <Ionicons 
               name="chevron-forward" 
               size={moderateScale(14, 0.3)} 
               color={theme.colors.onSurfaceVariant}
             />
           </TouchableOpacity>
        </View>

        {/* Company Information */}
        <View style={styles.companyInfo}>
          <Text style={styles.companyName}>{COMPANY.name}</Text>
          <Text style={styles.companyDescription}>
            We are committed to revolutionizing the delivery industry by providing cutting-edge technology 
            solutions that enhance efficiency, improve customer satisfaction, and create opportunities for 
            delivery partners to earn more while providing excellent service.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {COMPANY.copyright}
          </Text>
          <Text style={[styles.footerText, { marginTop: verticalScale(8) }]}>
            {COMPANY.tagline}
          </Text>
         </View>
       </ScrollView>
     </SafeAreaView>
   );
 };

export default AboutScreen;
