import React from 'react';
import { View, StyleSheet } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../../Constants/constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HeaderSkeleton: React.FC = () => {
  const { top } = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <ContentLoader
        speed={2}
        width="100%"
        height={verticalScale(80)}
        backgroundColor={COLORS.gray200}
        foregroundColor={COLORS.gray100}
      >
        {/* Profile Section */}
        <Circle cx={moderateScale(30)} cy={moderateScale(30)} r={moderateScale(20)} />
        <Rect 
          x={moderateScale(60)} 
          y={moderateScale(15)} 
          rx={4} 
          ry={4} 
          width={moderateScale(80)} 
          height={moderateScale(12)} 
        />
        <Rect 
          x={moderateScale(60)} 
          y={moderateScale(35)} 
          rx={4} 
          ry={4} 
          width={moderateScale(120)} 
          height={moderateScale(14)} 
        />
        
        {/* Action Buttons */}
        <Rect 
          x="75%" 
          y={moderateScale(20)} 
          rx={4} 
          ry={4} 
          width={moderateScale(60)} 
          height={moderateScale(24)} 
        />
        <Circle 
          cx="88%" 
          cy={moderateScale(32)} 
          r={moderateScale(12)} 
        />
        <Circle 
          cx="95%" 
          cy={moderateScale(32)} 
          r={moderateScale(12)} 
        />
      </ContentLoader>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
  },
});

export default HeaderSkeleton;
