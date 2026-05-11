import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '../../Constants/constants';
import { Clock, Calendar, Package } from 'react-native-feather';
import { useTheme } from '../../Contexts/ThemeContext';

interface JobTypeStepProps {
  selectedJobType: string;
  updateFormData: (field: 'jobType', value: string) => void;
  onValidationChange?: (isValid: boolean) => void;
}

const JobTypeStep: React.FC<JobTypeStepProps> = ({
  selectedJobType,
  updateFormData,
  onValidationChange,
}) => {
  const jobTypes = [
    { id: 'full_time', name: 'Full Time', hours: '9 hours per day', earnings: '₹40,000', icon: Clock },
    { id: 'part_time', name: 'Part Time', hours: '4-5 hours per day', earnings: '₹25,000', icon: Clock },
    { id: 'sunday_only', name: 'Sunday Only', hours: '9 hours per day', earnings: '₹12,000', icon: Calendar },
  ];

  const { theme, isDark } = useTheme();
  
  // Use ref to avoid dependency issues
  const onValidationChangeRef = useRef(onValidationChange);
  onValidationChangeRef.current = onValidationChange;

  // Validation function
  const validateForm = () => {
    const isValid = selectedJobType !== '';
    onValidationChangeRef.current?.(isValid);
    return isValid;
  };

  // Validate form whenever selectedJobType changes
  useEffect(() => {
    validateForm();
  }, [selectedJobType]);

  return (
    <View style={[styles.container]}>
      <Text style={[styles.stepTitle, { color: theme.colors.onSurface }]}>Job Type</Text>
      <Text style={[styles.stepSubtitle, { color: theme.colors.onSurfaceVariant }]}>Please select how you want to work with Bringmart.</Text>

      {jobTypes.map((job) => (
        <TouchableOpacity
          key={job.id}
          style={[
            styles.jobCard,
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline
            },
            selectedJobType === job.id && [
              styles.jobCardActive,
              { 
                backgroundColor: theme.colors.primary + '20',
                borderColor: theme.colors.primary
              }
            ]
          ]}
          onPress={() => updateFormData('jobType', job.id)}
        >
          <View style={styles.jobRadio}>
            <View style={[
              styles.radioButton,
              { borderColor: theme.colors.outline },
              selectedJobType === job.id && [
                styles.radioButtonActive,
                { borderColor: theme.colors.primary }
              ]
            ]}>
              {selectedJobType === job.id && <View style={[styles.radioButtonInner, { backgroundColor: theme.colors.primary }]} />}
            </View>
          </View>
          <View style={styles.jobInfo}>
            <Text style={[styles.jobName, { color: theme.colors.onSurface }]}>{job.name}</Text>
            <Text style={[styles.jobHours, { color: theme.colors.onSurfaceVariant }]}>{job.hours}</Text>
            <View style={styles.jobEarnings}>
              <Package width={12} height={12} stroke={theme.colors.onSurfaceVariant} style={styles.earningsIcon} />
              <Text style={[styles.earningsText, { color: theme.colors.onSurfaceVariant }]}>Earn upto {job.earnings}</Text>
            </View>
          </View>
          <View style={styles.jobIcon}>
            <job.icon width={16} height={16} stroke={theme.colors.primary} />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,   
  },
  stepTitle: {
    fontSize: moderateScale(TYPOGRAPHY.h5.fontSize),
    fontWeight: TYPOGRAPHY.h6.fontWeight,
    textAlign: 'center',
    marginBottom: verticalScale(SPACING.sm),
  },
  stepSubtitle: {
    fontSize: moderateScale(TYPOGRAPHY.bodySmall.fontSize),
    textAlign: 'center',
    marginBottom: verticalScale(SPACING['lg']),
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',    
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: scale(SPACING.sm),
    paddingHorizontal: scale(SPACING.md),
    marginBottom: verticalScale(SPACING.sm),
    borderWidth: 1,
  },
  jobCardActive: {
    // backgroundColor and borderColor will be set dynamically
  },
  jobRadio: {
    marginRight: scale(SPACING.md),
  },
  jobInfo: {
    flex: 1,
  },
  jobName: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  jobHours: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
    marginBottom: verticalScale(4),
  },
  jobEarnings: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  earningsIcon: {
    marginRight: scale(4),
  },
  earningsText: {
    fontSize: moderateScale(TYPOGRAPHY.caption.fontSize),
  },
  jobIcon: {
    marginLeft: scale(SPACING.md),
  },
  radioButton: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(10),
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonActive: {
    // borderColor will be set dynamically
  },
  radioButtonInner: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },
});

export default JobTypeStep;
