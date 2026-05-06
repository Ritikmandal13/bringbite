import { useLocalSearchParams } from 'expo-router';
import OrderDetailScreen from '@/features/orders/OrderDetailScreen';

export default function OrderDetailPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetailScreen id={id} />;
}
