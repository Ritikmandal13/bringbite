import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../../Constants/constants';

const { height: screenHeight } = Dimensions.get('window');

export interface OptionItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onPress: () => void;
}

export interface OptionsModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  options: OptionItem[];
  containerStyle?: any;
  titleStyle?: any;
  subtitleStyle?: any;
  optionItemStyle?: any;
  optionTitleStyle?: any;
  optionSubtitleStyle?: any;
}

const OptionsModal: React.FC<OptionsModalProps> = ({
  visible,
  onClose,
  title,
  subtitle,
  options,
  containerStyle,
  titleStyle,
  subtitleStyle,
  optionItemStyle,
  optionTitleStyle,
  optionSubtitleStyle,
}) => {
  const handleBackdropPress = () => {
    onClose();
  };

  const handleOptionPress = (option: OptionItem) => {
    option.onPress();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContainer, containerStyle]}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={[styles.title, titleStyle]}>{title}</Text>
                {subtitle && (
                  <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
                )}
              </View>

              {/* Options */}
              <View style={styles.optionsContainer}>
                {options.map((option, index) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.optionItem,
                      index === options.length - 1 && styles.lastOptionItem,
                      optionItemStyle,
                    ]}
                    onPress={() => handleOptionPress(option)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionContent}>
                      {option.icon && (
                        <View style={styles.optionIcon}>
                          {option.icon}
                        </View>
                      )}
                      <View style={styles.optionTextContainer}>
                        <Text style={[styles.optionTitle, optionTitleStyle]}>
                          {option.title}
                        </Text>
                        {option.subtitle && (
                          <Text style={[styles.optionSubtitle, optionSubtitleStyle]}>
                            {option.subtitle}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Cancel Button */}
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingBottom: hp('2%'),
    maxHeight: screenHeight * 0.6,
  },
  header: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('1%'),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  title: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    color: COLORS.gray900,
    textAlign: 'center',
    marginBottom: hp('0.5%'),
  },
  subtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  optionsContainer: {
    paddingHorizontal: wp('4%'),
    paddingTop: hp('1%'),
  },
  optionItem: {
    paddingVertical: hp('1.5%'),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  lastOptionItem: {
    borderBottomWidth: 0,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    marginRight: wp('3%'),
    width: wp('8%'),
    alignItems: 'center',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: TYPOGRAPHY.body.fontWeight,
    color: COLORS.gray900,
    marginBottom: hp('0.2%'),
  },
  optionSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    color: COLORS.gray600,
    lineHeight: moderateScale(18),
  },
  cancelButton: {
    marginHorizontal: wp('4%'),
    marginTop: hp('1%'),
    paddingVertical: hp('1.5%'),
    backgroundColor: COLORS.gray100,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: moderateScale(TYPOGRAPHY.body.fontSize),
    fontWeight: TYPOGRAPHY.body.fontWeight,
    color: COLORS.gray700,
  },
});

export default OptionsModal;