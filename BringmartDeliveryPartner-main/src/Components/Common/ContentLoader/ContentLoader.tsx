import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import ContentLoader, { Rect, Circle } from 'react-content-loader/native';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { COLORS } from '../../../Constants/constants';

const { width: screenWidth } = Dimensions.get('window');

interface ContentLoaderProps {
  type?: 'card' | 'list' | 'profile' | 'dashboard' | 'gig' | 'order';
  count?: number;
}

const ContentLoaderComponent: React.FC<ContentLoaderProps> = ({ 
  type = 'card', 
  count = 1 
}) => {
  const renderLoader = () => {
    switch (type) {
      case 'card':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(120)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="120" />
            <Rect x="16" y="16" rx="4" ry="4" width="60%" height="16" />
            <Rect x="16" y="40" rx="4" ry="4" width="40%" height="12" />
            <Rect x="16" y="60" rx="4" ry="4" width="80%" height="12" />
            <Rect x="16" y="80" rx="4" ry="4" width="30%" height="12" />
          </ContentLoader>
        );

      case 'list':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(80)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="80" />
            <Rect x="16" y="16" rx="4" ry="4" width="70%" height="14" />
            <Rect x="16" y="36" rx="4" ry="4" width="50%" height="12" />
            <Rect x="16" y="54" rx="4" ry="4" width="30%" height="10" />
          </ContentLoader>
        );

      case 'profile':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(200)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Circle cx="60" cy="40" r="30" />
            <Rect x="100" y="20" rx="4" ry="4" width="60%" height="16" />
            <Rect x="100" y="44" rx="4" ry="4" width="40%" height="12" />
            <Rect x="16" y="100" rx="4" ry="4" width="90%" height="14" />
            <Rect x="16" y="124" rx="4" ry="4" width="80%" height="12" />
            <Rect x="16" y="144" rx="4" ry="4" width="70%" height="12" />
            <Rect x="16" y="164" rx="4" ry="4" width="85%" height="12" />
          </ContentLoader>
        );

      case 'dashboard':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(300)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            {/* Header */}
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="60" />
            <Circle cx="30" cy="30" r="20" />
            <Rect x="60" y="20" rx="4" ry="4" width="60%" height="16" />
            <Rect x="60" y="40" rx="4" ry="4" width="40%" height="12" />
            
            {/* Stats Cards */}
            <Rect x="0" y="80" rx="8" ry="8" width="48%" height="80" />
            <Rect x="52%" y="80" rx="8" ry="8" width="48%" height="80" />
            
            {/* Content */}
            <Rect x="0" y="180" rx="8" ry="8" width="100%" height="120" />
            <Rect x="16" y="200" rx="4" ry="4" width="70%" height="16" />
            <Rect x="16" y="224" rx="4" ry="4" width="90%" height="12" />
            <Rect x="16" y="244" rx="4" ry="4" width="60%" height="12" />
          </ContentLoader>
        );

      case 'gig':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(150)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="150" />
            <Rect x="16" y="16" rx="4" ry="4" width="60%" height="18" />
            <Rect x="16" y="42" rx="4" ry="4" width="80%" height="14" />
            <Rect x="16" y="64" rx="4" ry="4" width="40%" height="12" />
            <Rect x="16" y="84" rx="4" ry="4" width="50%" height="12" />
            <Rect x="16" y="104" rx="4" ry="4" width="30%" height="12" />
            <Rect x="16" y="124" rx="4" ry="4" width="70%" height="12" />
          </ContentLoader>
        );

      case 'order':
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(100)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="100" />
            <Rect x="16" y="16" rx="4" ry="4" width="70%" height="16" />
            <Rect x="16" y="40" rx="4" ry="4" width="50%" height="12" />
            <Rect x="16" y="60" rx="4" ry="4" width="60%" height="12" />
            <Rect x="16" y="80" rx="4" ry="4" width="30%" height="10" />
          </ContentLoader>
        );

      default:
        return (
          <ContentLoader
            speed={2}
            width={screenWidth - scale(32)}
            height={verticalScale(100)}
            backgroundColor={COLORS.gray200}
            foregroundColor={COLORS.gray100}
          >
            <Rect x="0" y="0" rx="8" ry="8" width="100%" height="100" />
          </ContentLoader>
        );
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.loaderItem}>
          {renderLoader()}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: scale(16), // Equal left and right margins
  },
  loaderItem: {
    marginBottom: verticalScale(16),
  },
});

export default ContentLoaderComponent;
