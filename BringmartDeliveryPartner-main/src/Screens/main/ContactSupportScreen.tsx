import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS, COMPANY } from '../../Constants/constants';
import { CommonHeader } from '../../Components';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../Contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';
import { deliveryAPI } from '../../Api/api';
import { useToast } from '../../Contexts/ToastContext';

interface ContactOption {
  id: string;
  title: string;
  description: string;
  icon: string;
  action: () => void;
  isPrimary?: boolean;
}

interface SupportCategory {
  id: number;
  name: string;
  icon: string;
  parent_id: number | null;
  order: number;
  status: boolean;
  applicable_to: string;
  created_at: string;
  updated_at: string;
}

// Map API icon names to Ionicons
const getIconName = (iconName: string): string => {
  const iconMap: { [key: string]: string } = {
    'tag': 'pricetag-outline',
    'box': 'cube-outline',
    'shopping-cart': 'cart-outline',
    'wallet': 'wallet-outline',
    'user': 'person-outline',
    'bar-chart': 'bar-chart-outline',
    'tool': 'construct-outline',
    'help-circle': 'help-circle-outline',
  };
  return iconMap[iconName] || 'help-circle-outline';
};

const ContactSupportScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation();
  const { token, user } = useAppSelector((state) => state.auth) as { token: string | null; user: any };
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [priority, setPriority] = useState<string>('medium');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [supportCategories, setSupportCategories] = useState<SupportCategory[]>([]);
  const [subcategories, setSubcategories] = useState<SupportCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState<boolean>(true);
  const [isLoadingSubcategories, setIsLoadingSubcategories] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubjectManuallyEdited, setIsSubjectManuallyEdited] = useState<boolean>(false);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleOpenLink = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open link:', err));
  };

  const handleEmailPress = () => {
    const selectedCategoryName = supportCategories.find(cat => String(cat.id) === selectedCategory)?.name || selectedCategory;
    const selectedSubcategoryName = subcategories.find(sub => String(sub.id) === selectedSubcategory)?.name || '';
    const subject = selectedCategory ? `Support: ${selectedCategoryName}${selectedSubcategoryName ? ` - ${selectedSubcategoryName}` : ''}` : 'Support Request';
    const body = message ? `\n\nMessage: ${message}` : '';
    const emailUrl = `mailto:${COMPANY.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    handleOpenLink(emailUrl);
  };

  const handlePhonePress = () => {
    handleOpenLink(`tel:${COMPANY.phone}`);
  };

  const handleWhatsAppPress = () => {
    const selectedCategoryName = supportCategories.find(cat => String(cat.id) === selectedCategory)?.name || selectedCategory;
    const selectedSubcategoryName = subcategories.find(sub => String(sub.id) === selectedSubcategory)?.name || '';
    const messageText = selectedCategory ? `Support: ${selectedCategoryName}${selectedSubcategoryName ? ` - ${selectedSubcategoryName}` : ''}` : 'Support Request';
    const whatsappUrl = `whatsapp://send?phone=${COMPANY.phone.replace(/[^0-9]/g, '')}&text=${encodeURIComponent(messageText)}`;
    handleOpenLink(whatsappUrl);
  };

  // Fetch support categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      if (!token) {
        setIsLoadingCategories(false);
        return;
      }

      try {
        setIsLoadingCategories(true);
        const response = await deliveryAPI.getSupportCategories(token);
        
        if (response.status === 1 && response.data && Array.isArray(response.data)) {
          // Sort by order field
          const sortedCategories = response.data.sort((a: SupportCategory, b: SupportCategory) => a.order - b.order);
          setSupportCategories(sortedCategories);
        } else {
          showToast('Failed to load support categories', 'error');
        }
      } catch (error: any) {
        console.error('Error fetching support categories:', error);
        showToast(error.message || 'Failed to load support categories', 'error');
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, [token, showToast]);

  // Fetch subcategories when a category is selected
  useEffect(() => {
    const fetchSubcategories = async () => {
      if (!selectedCategory || !token) {
        setSubcategories([]);
        setSelectedSubcategory('');
        return;
      }

      try {
        setIsLoadingSubcategories(true);
        const response = await deliveryAPI.getSupportSubcategories(token, selectedCategory);
        
        if (response.status === 1 && response.data && Array.isArray(response.data)) {
          // Sort by order field
          const sortedSubcategories = response.data.sort((a: SupportCategory, b: SupportCategory) => a.order - b.order);
          setSubcategories(sortedSubcategories);
        } else {
          setSubcategories([]);
        }
      } catch (error: any) {
        console.error('Error fetching support subcategories:', error);
        setSubcategories([]);
      } finally {
        setIsLoadingSubcategories(false);
      }
    };

    fetchSubcategories();
  }, [selectedCategory, token]);

  // Auto-generate subject based on selected category and subcategory
  // Only update if user hasn't manually edited the subject
  useEffect(() => {
    if (!selectedCategory) {
      setSubject('');
      setIsSubjectManuallyEdited(false);
      return;
    }

    // Don't auto-update if user has manually edited the subject
    if (isSubjectManuallyEdited) {
      return;
    }

    const selectedCategoryName = supportCategories.find(cat => String(cat.id) === selectedCategory)?.name;
    if (!selectedCategoryName) {
      return;
    }

    // Generate subject from category and subcategory
    const selectedSubcategoryName = subcategories.find(sub => String(sub.id) === selectedSubcategory)?.name;
    
    if (selectedSubcategoryName) {
      setSubject(selectedSubcategoryName);
    } else {
      setSubject(selectedCategoryName);
    }
  }, [selectedCategory, selectedSubcategory, supportCategories, subcategories, isSubjectManuallyEdited]);

  const handleCategorySelect = (categoryId: string) => {
    // Toggle category selection
    if (selectedCategory === categoryId) {
      // Unselect if already selected
      setSelectedCategory('');
      setSelectedSubcategory('');
      setSubcategories([]);
    } else {
      // Select new category
      setSelectedCategory(categoryId);
      setSelectedSubcategory(''); // Reset subcategory when category changes
    }
  };

  const handleSubmitSupport = async () => {
    // Validation
    if (!selectedCategory) {
      Alert.alert('Please select a category', 'Choose a support category to help us assist you better.');
      return;
    }

    // Validate subject - it's required
    let finalSubject = subject.trim();
    if (!finalSubject) {
      Alert.alert('Subject required', 'Please enter a subject for your support ticket.');
      return;
    }

    // Validate subject length
    if (finalSubject.length > 255) {
      Alert.alert('Subject too long', 'Subject must be maximum 255 characters.');
      return;
    }

    // Validate description
    if (!message.trim()) {
      Alert.alert('Please enter your message', 'Describe your issue so we can help you effectively.');
      return;
    }

    if (message.trim().length < 10) {
      Alert.alert('Message too short', 'Please provide at least 10 characters in your message.');
      return;
    }

    // Validate phone number - it's required
    const phoneToUse = phoneNumber.trim() || user?.delivery_boy_mobile || '';
    if (!phoneToUse) {
      Alert.alert('Phone number required', 'Please enter your phone number.');
      return;
    }

    if (phoneToUse.length > 20) {
      Alert.alert('Phone number too long', 'Phone number must be maximum 20 characters.');
      return;
    }

    if (!token) {
      Alert.alert('Authentication required', 'Please login to create a support ticket.');
      return;
    }

    try {
      setIsSubmitting(true);

      // Prepare ticket data
      // Use subcategory id if selected, otherwise use main category id
      const categoryIdToUse = selectedSubcategory ? parseInt(selectedSubcategory) : parseInt(selectedCategory);
      
      const ticketData: any = {
        category_id: categoryIdToUse,
        subject: finalSubject,
        description: message.trim(),
        priority: priority,
      };

      // Add phone number (already validated above)
      ticketData.phone_number = phoneToUse;

      // Call API to create support ticket
      const response = await deliveryAPI.createSupportTicket(token, ticketData);

      if (response.status === 1) {
        showToast(response.message || 'Support ticket created successfully!', 'success');
        
        // Reset form
        setSelectedCategory('');
        setSelectedSubcategory('');
        setSubject('');
        setMessage('');
        setPriority('medium');
        setPhoneNumber('');
        setSubcategories([]);
        setIsSubjectManuallyEdited(false);
        
        // Navigate back after a short delay
        setTimeout(() => {
          navigation.goBack();
        }, 1500);
      } else {
        showToast(response.message || 'Failed to create support ticket', 'error');
      }
    } catch (error: any) {
      console.error('Error creating support ticket:', error);
      showToast(error.message || 'Failed to create support ticket. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactOptions: ContactOption[] = [
    {
      id: '1',
      title: 'Email Support',
      description: 'Get help via email within 24 hours',
      icon: 'mail-outline',
      action: handleEmailPress,
      isPrimary: true
    },
    {
      id: '2',
      title: 'Phone Support',
      description: 'Call us for immediate assistance',
      icon: 'call-outline',
      action: handlePhonePress
    },
    {
      id: '3',
      title: 'WhatsApp',
      description: 'Chat with us on WhatsApp',
      icon: 'logo-whatsapp',
      action: handleWhatsAppPress
    },
    {
      id: '4',
      title: 'Help Center',
      description: 'Browse our help articles and FAQs',
      icon: 'help-circle-outline',
      action: () => navigation.navigate('HelpCenter' as never)
    }
  ];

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
    categoryCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(SPACING.xs),
      borderWidth: 1,
      borderColor: theme.colors.outline,
    },
    categoryCardSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.surfaceVariant,
    },
    categoryTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.medium,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(SPACING.xs),
    },
    categoryDescription: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
    },
    input: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurface,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      minHeight: verticalScale(50),
    },
    messageInput: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurface,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      minHeight: verticalScale(100),
      textAlignVertical: 'top',
    },
    helperText: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      marginTop: verticalScale(SPACING.xs),
    },
    priorityContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: scale(SPACING.xs),
    },
    priorityButton: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('3%'),
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    priorityButtonSelected: {
      backgroundColor: theme.colors.surfaceVariant,
    },
    priorityButtonText: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.medium,
    },
    contactOptionCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(SPACING.xs),
      flexDirection: 'row',
      alignItems: 'center',
      ...SHADOWS.sm,
    },
    contactOptionCardPrimary: {
      backgroundColor: theme.colors.primary,
    },
    contactOptionIcon: {
      marginRight: wp('3%'),
    },
    contactOptionContent: {
      flex: 1,
    },
    contactOptionTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(SPACING.xs),
    },
    contactOptionTitlePrimary: {
      color: COLORS.white,
    },
    contactOptionDescription: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurfaceVariant,
    },
    contactOptionDescriptionPrimary: {
      color: COLORS.white,
    },
    submitButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: verticalScale(SPACING.sm),
      minHeight: verticalScale(50),
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    submitButtonText: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: COLORS.white,
    },
    contactInfo: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('4%'),
      marginBottom: verticalScale(SPACING.sm),
      ...SHADOWS.sm,
    },
    contactInfoTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.bold,
      color: theme.colors.onSurface,
      marginBottom: verticalScale(SPACING.xs),
    },
    contactInfoItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: verticalScale(SPACING.xs),
    },
    contactInfoIcon: {
      marginRight: wp('3%'),
    },
    contactInfoText: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      color: theme.colors.onSurface,
      flex: 1,
    },
    loadingContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: verticalScale(SPACING.xl),
    },
    loadingText: {
      fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
      fontFamily: FONTS.family.regular,
      marginTop: verticalScale(SPACING.sm),
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: verticalScale(SPACING.xl),
    },
    emptyText: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.regular,
    },
    categoryContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    categoryIcon: {
      marginRight: wp('3%'),
    },
    categoryTextContainer: {
      flex: 1,
    },
    subcategoryCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: BORDER_RADIUS.md,
      padding: wp('3%'),
      marginBottom: verticalScale(SPACING.xs),    
      borderWidth: 1,
      borderColor: theme.colors.outline,
    },
    subcategoryCardSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.surfaceVariant,
    },
    subcategoryContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    subcategoryIcon: {
      marginRight: wp('3%'),
    },
    subcategoryTextContainer: {
      flex: 1,
    },
    subcategoryTitle: {
      fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
      fontFamily: FONTS.family.medium,
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <CommonHeader 
        title="Contact Support" 
        showBackButton={true}
        onBackPress={handleBackPress}
      />
      
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: verticalScale(30) }}
      >
        {/* Support Categories */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface,paddingTop: verticalScale(SPACING.md) }]}>What can we help you with?</Text>
          {isLoadingCategories ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading categories...</Text>
            </View>
          ) : supportCategories.length > 0 ? (
            supportCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === String(category.id) && styles.categoryCardSelected
                ]}
                onPress={() => handleCategorySelect(String(category.id))}
              >
                <View style={styles.categoryContent}>
                  <Ionicons 
                    name={getIconName(category.icon) as any} 
                    size={moderateScale(24, 0.3)} 
                    color={selectedCategory === String(category.id) ? theme.colors.primary : theme.colors.onSurfaceVariant}
                    style={styles.categoryIcon}
                  />
                  <View style={styles.categoryTextContainer}>
                    <Text style={[styles.categoryTitle, { color: theme.colors.onSurface }]}>{category.name}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No categories available</Text>
            </View>
          )}
        </View>

        {/* Subcategories */}
        {selectedCategory && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Select Subcategory (Optional)
            </Text>
            {isLoadingSubcategories ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
                <Text style={[styles.loadingText, { color: theme.colors.onSurfaceVariant }]}>Loading subcategories...</Text>
              </View>
            ) : subcategories.length > 0 ? (
              subcategories.map((subcategory) => (
                <TouchableOpacity
                  key={subcategory.id}
                  style={[
                    styles.subcategoryCard,
                    selectedSubcategory === String(subcategory.id) && styles.subcategoryCardSelected
                  ]}
                  onPress={() => setSelectedSubcategory(String(subcategory.id))}
                >
                  <View style={styles.subcategoryContent}>
                    <Ionicons 
                      name={selectedSubcategory === String(subcategory.id) ? 'radio-button-on' : 'radio-button-off'} 
                      size={moderateScale(20, 0.3)} 
                      color={selectedSubcategory === String(subcategory.id) ? theme.colors.primary : theme.colors.onSurfaceVariant}
                      style={styles.subcategoryIcon}
                    />
                    <View style={styles.subcategoryTextContainer}>
                      <Text style={[styles.subcategoryTitle, { color: theme.colors.onSurface }]}>{subcategory.name}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : !isLoadingSubcategories && (
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>No subcategories available</Text>
              </View>
            )}
          </View>
        )}

        {/* Subject Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subject *</Text>
          <TextInput
            style={styles.input}
            placeholder="Subject (auto-generated from category/subcategory)"
            placeholderTextColor={theme.colors.onSurfaceVariant}
            value={subject}
            onChangeText={(text) => {
              setSubject(text);
              setIsSubjectManuallyEdited(true);
            }}
            maxLength={255}
          />
        </View>

        {/* Priority Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority *</Text>
          <View style={styles.priorityContainer}>
            {['low', 'medium', 'high'].map((priorityOption) => (
              <TouchableOpacity
                key={priorityOption}
                style={[
                  styles.priorityButton,
                  priority === priorityOption && styles.priorityButtonSelected,
                  { borderColor: priority === priorityOption ? theme.colors.primary : theme.colors.outline }
                ]}
                onPress={() => setPriority(priorityOption)}
              >
                <Text style={[
                  styles.priorityButtonText,
                  { color: priority === priorityOption ? theme.colors.primary : theme.colors.onSurfaceVariant }
                ]}>
                  {priorityOption.charAt(0).toUpperCase() + priorityOption.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Phone Number Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            placeholder={user?.delivery_boy_mobile || "Enter your phone number"}
            placeholderTextColor={theme.colors.onSurfaceVariant}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            maxLength={20}
          />
        </View>

        {/* Message Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Describe your issue *</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Please describe your issue in detail (minimum 10 characters)..."
            placeholderTextColor={theme.colors.onSurfaceVariant}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
          />
          <Text style={[styles.helperText, { color: theme.colors.onSurfaceVariant }]}>
            {message.length}/10 minimum characters
          </Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]} 
          onPress={handleSubmitSupport}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View style={styles.submitButtonContent}>
              <ActivityIndicator size="small" color={COLORS.white} style={{ marginRight: scale(10) }} />
              <Text style={styles.submitButtonText}>Creating Ticket...</Text>
            </View>
          ) : (
            <Text style={styles.submitButtonText}>Create Support Ticket</Text>
          )}
        </TouchableOpacity>

        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onSurface,paddingTop: verticalScale(SPACING.sm) }]}>Other ways to get help</Text>
          {contactOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.contactOptionCard,
                option.isPrimary && styles.contactOptionCardPrimary
              ]}
              onPress={option.action}
            >
              <Ionicons 
                name={option.icon as any} 
                size={moderateScale(24, 0.3)} 
                color={option.isPrimary ? COLORS.white : theme.colors.primary}
                style={styles.contactOptionIcon}
              />
              <View style={styles.contactOptionContent}>
                <Text style={[
                  styles.contactOptionTitle,
                  option.isPrimary && styles.contactOptionTitlePrimary
                ]}>
                  {option.title}
                </Text>
                <Text style={[
                  styles.contactOptionDescription,
                  option.isPrimary && styles.contactOptionDescriptionPrimary
                ]}>
                  {option.description}
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={moderateScale(16, 0.3)} 
                color={option.isPrimary ? COLORS.white : theme.colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Contact Information */}
        <View style={styles.contactInfo}>
          <Text style={styles.contactInfoTitle}>Contact Information</Text>
          
          <View style={styles.contactInfoItem}>
            <Ionicons 
              name="mail-outline" 
              size={moderateScale(20, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactInfoIcon}
            />
            <Text style={styles.contactInfoText}>{COMPANY.supportEmail}</Text>
          </View>

          <View style={styles.contactInfoItem}>
            <Ionicons 
              name="call-outline" 
              size={moderateScale(20, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactInfoIcon}
            />
            <Text style={styles.contactInfoText}>{COMPANY.phone}</Text>
          </View>

          <View style={styles.contactInfoItem}>
            <Ionicons 
              name="time-outline" 
              size={moderateScale(20, 0.3)} 
              color={theme.colors.primary}
              style={styles.contactInfoIcon}
            />
            <Text style={styles.contactInfoText}>24/7 Support Available</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ContactSupportScreen;
