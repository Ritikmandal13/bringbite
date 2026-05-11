import React, { useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '../../store/hooks';
import { COLORS } from '../../Constants/constants';

type RootStackParamList = {
  Splash: undefined;
  Introduction: undefined;
  Login: undefined;
  Signup: undefined;
  Main: undefined;
  Dashboard: undefined;
};

type SplashScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

const { width, height } = Dimensions.get('window');

const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const { isAuthenticated } = useAppSelector((state: any) => state.auth);

  useEffect(() => {
    // Navigate based on authentication status after 3 seconds
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        navigation.replace('Dashboard');
      } else {
        navigation.replace('Introduction');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation, isAuthenticated]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      <Image
        source={require('../../../assets/images/splash/s1.png')}
        style={styles.splashImage}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashImage: {
    width: width,
    height: height,
  },
});

export default SplashScreen;
