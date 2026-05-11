import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
};

export type TabParamList = {
  HomeTab: undefined;
  Tasks: undefined;
  Earnings: undefined;
  Stats: undefined;
  Profile: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
