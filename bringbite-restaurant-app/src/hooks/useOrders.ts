import { useState, useCallback } from 'react';
import { useFetch } from './useFetch';
import { useApi } from './useApi';
import { ordersService } from '../services/orders.service';

/**
 * useOrders - Orders list + status update
 *
 * Usage:
 *   const { orders, loading, error, refetch, updateStatus, updating } = useOrders();
 *   const { orders } = useOrders('PENDING'); // filter by status
 */
export function useOrders(status?: string) {
  const {
    data: orders,
    loading,
    error,
    refetch,
  } = useFetch(() => ordersService.getAll(status), [status]);

  const { loading: updating, execute: updateStatus } = useApi(
    ({ id, newStatus, preparationTime }: { id: string; newStatus: string; preparationTime?: number }) =>
      ordersService.updateStatus(id, newStatus, preparationTime)
  );

  const handleUpdateStatus = useCallback(
    async (id: string, newStatus: string, preparationTime?: number) => {
      const result = await updateStatus({ id, newStatus, preparationTime });
      if (result) refetch(); // list refresh karo
      return result;
    },
    [updateStatus, refetch]
  );

  return {
    orders: orders ?? [],
    loading,
    error,
    refetch,
    updateStatus: handleUpdateStatus,
    updating,
  };
}

/**
 * useOrderDetail - Single order detail
 *
 * Usage:
 *   const { order, loading } = useOrderDetail('order-id-123');
 */
export function useOrderDetail(id: string) {
  const { data: order, loading, error, refetch } = useFetch(
    () => ordersService.getById(id),
    [id]
  );

  return { order, loading, error, refetch };
}
