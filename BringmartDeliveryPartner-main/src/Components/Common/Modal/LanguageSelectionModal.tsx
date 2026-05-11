import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    ScrollView,
    Image,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS, FONTS } from '../../../Constants/constants';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useTheme } from '../../../Contexts/ThemeContext';
import { useI18n } from '../../../Hooks';
import { Language } from '../../../Services/LanguageService';
import { useToast } from '../../../Contexts/ToastContext';

interface LanguageSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    onLanguageSelect: (language: Language) => void;
    currentLanguage?: string;
}

const LanguageSelectionModal: React.FC<LanguageSelectionModalProps> = ({
    visible,
    onClose,
    onLanguageSelect,
    currentLanguage = 'en',
}) => {
    const { theme, isDark } = useTheme();
    const { t, changeLanguage, getCurrentLanguage, getRecommendedLanguages, getLanguagesGroupedByRegion } = useI18n();
    const { showToast } = useToast();

    // Get languages from i18n hook
    const recommendedLanguages = getRecommendedLanguages();

    const languagesGroupedByRegion = getLanguagesGroupedByRegion();
    const currentLang = getCurrentLanguage();



    const handleLanguageSelect = async (language: Language) => {
        try {
            const success = await changeLanguage(language);
            if (success) {
                onLanguageSelect(language);
                onClose();
            }
        } catch (error) {
            showToast('Error changing language', 'error');
        }
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity
                    style={styles.modalBackdrop}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <View style={[styles.languageModal, { backgroundColor: theme.colors.surface }]}>
                    {/* Header */}
                    <View style={[styles.modalHeader, { borderBottomColor: theme.colors.outline }]}>
                        <View style={styles.headerLeft}>
                            <Ionicons name="language" size={moderateScale(20)} color={theme.colors.primary} />
                            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>{t('select_language')}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={moderateScale(20)} color={theme.colors.onSurface} />
                        </TouchableOpacity>
                    </View>

                    {/* Language List */}
                    <ScrollView
                        style={styles.languageList}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.languageListContent}
                    >

                        {/* Dynamic languages from JSON */}
                        {recommendedLanguages.length > 0 && (
                            <>
                                {recommendedLanguages.map((language, index) => {
                                    return (
                                        <TouchableOpacity
                                            key={language.code}
                                            style={[
                                                styles.languageOption,
                                                {
                                                    borderColor: theme.colors.outline,
                                                    backgroundColor: currentLang.code === language.code
                                                        ? theme.colors.primary + '10'
                                                        : 'transparent'
                                                },
                                                currentLang.code === language.code && styles.selectedLanguageOption,
                                            ]}
                                            onPress={() => handleLanguageSelect(language)}
                                        >
                                            <View style={styles.languageLeft}>
                                                <Text style={styles.languageFlag}>{language.flag}</Text>
                                                <View style={styles.languageInfo}>
                                                    <Text style={[styles.languageName, { color: theme.colors.onSurface }]}>
                                                        {language.name}
                                                    </Text>
                                                    <Text style={[styles.languageNativeName, { color: theme.colors.onSurfaceVariant }]}>
                                                        {language.nativeName}
                                                    </Text>
                                                </View>
                                            </View>
                                            {currentLang.code === language.code && (
                                                <Ionicons name="checkmark-circle" size={moderateScale(20)} color={theme.colors.primary} />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </>
                        )}

                        {Object.entries(languagesGroupedByRegion).map(([region, languages]) => {
                            // Skip if all languages in this region are already in recommended
                            const hasNonRecommended = languages.some(lang => !lang.isRecommended);
                            if (!hasNonRecommended) return null;

                            return (
                                <View key={region}>
                                    {languages
                                        .map((language) => (
                                            <TouchableOpacity
                                                key={language.code}
                                                style={[
                                                    styles.languageOption,
                                                    {
                                                        borderColor: theme.colors.outline,
                                                        backgroundColor: currentLang.code === language.code
                                                            ? theme.colors.primary + '10'
                                                            : 'transparent'
                                                    },
                                                    currentLang.code === language.code && styles.selectedLanguageOption,
                                                ]}
                                                onPress={() => handleLanguageSelect(language)}
                                            >
                                                <View style={styles.languageLeft}>
                                                    <Text style={styles.languageFlag}>{language.flag}</Text>
                                                    <View style={styles.languageInfo}>
                                                        <Text style={[styles.languageName, { color: theme.colors.onSurface }]}>
                                                            {language.name}
                                                        </Text>
                                                        <Text style={[styles.languageNativeName, { color: theme.colors.onSurfaceVariant }]}>
                                                            {language.nativeName}
                                                        </Text>
                                                    </View>
                                                </View>
                                                {currentLang.code === language.code && (
                                                    <Ionicons name="checkmark-circle" size={moderateScale(20)} color={theme.colors.primary} />
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                </View>
                            );
                        })}
                    </ScrollView>

                    {/* Footer Info */}
                    <View style={[styles.modalFooter, { borderTopColor: theme.colors.outline }]}>
                        <Text style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>
                            {t('language_applied')}
                        </Text>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalBackdrop: {
        flex: 1,
    },
    languageModal: {
        height: hp('80%'),
        ...SHADOWS.lg,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        borderBottomWidth: 1,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: moderateScale(TYPOGRAPHY.h6.fontSize),
        fontWeight: FONTS.weight.semibold,
        marginLeft: scale(SPACING.sm),
    },
    closeButton: {
        padding: moderateScale(SPACING.xs),
    },
    languageList: {
        flex: 1,
    },
    languageListContent: {
        paddingHorizontal: moderateScale(SPACING.sm),
        paddingVertical: verticalScale(SPACING.sm),
        flexGrow: 1,
    },
    languageOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: verticalScale(SPACING.sm),
        paddingHorizontal: moderateScale(SPACING.md),
        marginBottom: verticalScale(SPACING.xs),
        borderRadius: BORDER_RADIUS.md,
        borderWidth: 1,
    },
    selectedLanguageOption: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primary + '10',
    },
    languageLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    languageFlag: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        marginRight: scale(SPACING.md),
    },
    languageInfo: {
        flex: 1,
    },
    languageName: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.medium,
        marginBottom: verticalScale(SPACING.xs),
    },
    languageNativeName: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    },
    modalFooter: {
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        borderTopWidth: 1,
        alignItems: 'center',
    },
    footerText: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        textAlign: 'center',
    },
    sectionHeader: {
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.sm),
        marginTop: verticalScale(SPACING.sm),
    },
    sectionTitle: {
        fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
        fontWeight: FONTS.weight.semibold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
   
    regionTitle: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontWeight: FONTS.weight.medium,
        paddingHorizontal: moderateScale(SPACING.md),
        paddingVertical: verticalScale(SPACING.xs),
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    languageRegion: {
        fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
        fontStyle: 'italic',
    },
});

export default LanguageSelectionModal;
