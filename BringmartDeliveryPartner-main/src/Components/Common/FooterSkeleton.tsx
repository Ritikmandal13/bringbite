import React from 'react';
import { View, StyleSheet } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../../Constants/constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FooterSkeleton: React.FC = () => {
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: bottom + scale(8) }]}>
      <ContentLoader
        speed={2}
        width="100%"
        height={verticalScale(60)}
        backgroundColor={COLORS.gray200}
        foregroundColor={COLORS.gray100}
      >
        {/* Navigation Items */}
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <React.Fragment key={index}>
            <Circle 
              cx={`${(index * 16.66) + 8.33}%`} 
              cy={moderateScale(20)} 
              r={moderateScale(12)} 
            />
            <Rect 
              x={`${(index * 16.66) + 5}%`} 
              y={moderateScale(38)} 
              rx={2} 
              ry={2} 
              width={`${16.66 - 10}%`} 
              height={moderateScale(8)} 
            />
          </React.Fragment>
        ))}
      </ContentLoader>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    paddingTop: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: COLORS.gray200,
  },
});

export default FooterSkeleton;
