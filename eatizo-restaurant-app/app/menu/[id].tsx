import { useLocalSearchParams } from 'expo-router';
import EditMenuItemScreen from '@/features/menu/EditMenuItemScreen';

export default function EditMenuItemPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditMenuItemScreen id={id} />;
}
