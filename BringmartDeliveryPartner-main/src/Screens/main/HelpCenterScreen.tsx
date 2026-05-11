import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface HelpTopic {
  id: string;
  title: string;
  description: string;
  icon: string;
  onPress: () => void;
}

const HelpCenterScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation();
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  const faqData: FAQItem[] = [
    {
      id: '1',
      question: 'How do I accept delivery orders?',
      answer: 'When a new order is available, you will receive a notification. Tap on the notification or go to the Orders tab to see available orders. Review the order details and tap "Accept" to take the delivery.',
      category: 'Orders'
    },
    {
      id: '2',
      question: 'How are my earnings calculated?',
      answer: 'Your earnings are calculated based on distance, time, and demand. You can view your earnings in the Earnings tab. Payments are processed according to the schedule shown in your earnings history.',
      category: 'Earnings'
    },
    {
      id: '3',
      question: 'What if I need to cancel an accepted order?',
      answer: 'If you need to cancel an accepted order, go to the order details and tap "Cancel Order". Please note that frequent cancellations may affect your partner rating.',
      category: 'Orders'
    },
    {
      id: '4',
      question: 'How do I update my profile information?',
      answer: 'Go to the Profile tab and tap "Edit Profile". You can update your personal information, vehicle details, and documents. Some changes may require verification.',
      category: 'Profile'
    },
    {
      id: '5',
      question: 'What should I do if the customer is not available?',
      answer: 'If the customer is not available, try calling them using the contact number provided. If still unavailable, mark the order as "Customer Not Available" and follow the app instructions.',
      category: 'Delivery'
    },
    {
      id: '6',
      question: 'How do I track my location during delivery?',
      answer: 'Location tracking is automatic when you start a delivery. Make sure location services are enabled in your device settings. The app will track your route for customer updates.',
      category: 'Delivery'
    }
  ];

  const helpTopics: HelpTopic[] = [
    {
      id: '1',
      title: 'Getting Started',
      description: 'Learn how to use the app and start delivering',
      icon: 'play-circle-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/getting-started')
    },
    {
      id: '2',
      title: 'Order Management',
      description: 'How to accept, complete, and manage orders',
      icon: 'list-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/orders')
    },
    {
      id: '3',
      title: 'Earnings & Payments',
      description: 'Understanding your earnings and payment schedule',
      icon: 'cash-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/earnings')
    },
    {
      id: '4',
      title: 'Profile & Documents',
      description: 'Managing your profile and required documents',
      icon: 'person-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/profile')
    },
    {
      id: '5',
      title: 'Delivery Tips',
      description: 'Best practices for successful deliveries',
      icon: 'car-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/delivery-tips')
    },
    {
      id: '6',
      title: 'Troubleshooting',
      description: 'Common issues and how to resolve them',
      icon: 'construct-outline',
      onPress: () => handleOpenLink('https://help.bringmart.com/troubleshooting')
    }
  ];

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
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
    section: {
      marginBottom: verticalScale(SPACING.sm),    
    },
    sectionTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onBackground,
      marginBottom: verticalScale(SPACING.sm),
    },
    helpTopicCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(SPACING.xs),
      flexDirection: 'row',
      alignItems: 'center',
      ...SHADOWS.sm,
    },
    helpTopicIcon: {
      marginRight: wp('3%'),
    },
    helpTopicContent: {
      flex: 1,
    },
    helpTopicTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(4),
    },
    helpTopicDescription: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
    },
    faqItem: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      marginBottom: verticalScale(SPACING.xs),
      ...SHADOWS.sm,
    },
    faqQuestion: {
      padding: wp('4%'),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    faqQuestionText: {
      flex: 1,
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.medium,
      color: theme.colors.onSurface,
      marginRight: wp('2%'),
    },
    faqAnswer: {
      paddingHorizontal: wp('4%'),
      paddingBottom: wp('4%'),
      borderTopWidth: 1,
      borderTopColor: theme.colors.outline,
    },
    faqAnswerText: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
      lineHeight: moderateScale(20, 0.3),
    },
    contactCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(SPACING.sm),
      ...SHADOWS.sm,
    },
    contactTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(SPACING.xs),
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: verticalScale(SPACING.md),
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outline,
    },
    contactIcon: {
      marginRight: wp('3%'),
    },
    contactText: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurface,
      flex: 1,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <CommonHeader 
        title="Help Center" 
        showBackButton={true}
        onBackPress={handleBackPress}
      />
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(30) }}
      >
        {/* Help Topics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface,paddingTop: verticalScale(SPACING.md) }]}>Help Topics</Text>
          {helpTopics.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={styles.helpTopicCard}
              onPress={topic.onPress}
            >
              <Ionicons 
                name={topic.icon as any} 
                size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
                color={theme.colors.primary}
                style={styles.helpTopicIcon}
              />
              <View style={styles.helpTopicContent}>
                <Text style={styles.helpTopicTitle}>{topic.title}</Text>
                <Text style={styles.helpTopicDescription}>{topic.description}</Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
                color={theme.colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {faqData.map((faq) => (
            <View key={faq.id} style={styles.faqItem}>
              <TouchableOpacity
                style={styles.faqQuestion}
                onPress={() => toggleFAQ(faq.id)}
              >
                <Text style={styles.faqQuestionText}>{faq.question}</Text>
                <Ionicons 
                  name={expandedFAQ === faq.id ? "chevron-up" : "chevron-down"} 
                  size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
              {expandedFAQ === faq.id && (
                <View style={styles.faqAnswer}>
                  <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Contact Support */}
        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Still Need Help?</Text>
          
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => navigation.navigate('ContactSupport' as never)}
          >
            <Ionicons 
              name="chatbubble-outline" 
              size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactIcon}
            />
            <Text style={styles.contactText}>Contact Support</Text>
            <Ionicons 
              name="chevron-forward" 
              size={moderateScale(16, 0.3)} 
              color={theme.colors.onSurfaceVariant}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleOpenLink(`mailto:${COMPANY.supportEmail}?subject=Help Center Support`)}
          >
            <Ionicons 
              name="mail-outline" 
              size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactIcon}
            />
            <Text style={styles.contactText}>Email Support</Text>
            <Ionicons 
              name="chevron-forward" 
              size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
              color={theme.colors.onSurfaceVariant}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleOpenLink(`tel:${COMPANY.phone}`)}
          >
            <Ionicons 
              name="call-outline" 
              size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactIcon}
            />
            <Text style={styles.contactText}>Call Support</Text>
            <Ionicons 
              name="chevron-forward" 
              size={moderateScale(TYPOGRAPHY.bodySmall.fontSize, 0.3)} 
              color={theme.colors.onSurfaceVariant}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HelpCenterScreen;
