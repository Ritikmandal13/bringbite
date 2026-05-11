import { useNavigation as useNavigationBase } from '@react-navigation/native';

export const useNavigation = () => {
  const navigation = useNavigationBase();
  return navigation;
};
