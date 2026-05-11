import { useCallback } from 'react';
import { useFetch } from './useFetch';
import { useApi } from './useApi';
import { menuService } from '../services/menu.service';

/**
 * useMenu - Full menu management
 *
 * Usage:
 *   const { items, loading, addItem, deleteItem, toggleItem } = useMenu();
 */
export function useMenu() {
  const { data: items, loading, error, refetch } = useFetch(
    () => menuService.getAll()
  );

  const { loading: adding, execute: addItem } = useApi(
    (formData: FormData) => menuService.create(formData)
  );

  const { loading: deleting, execute: deleteItem } = useApi(
    (id: string) => menuService.delete(id)
  );

  const { loading: toggling, execute: toggleItem } = useApi(
    (id: string) => menuService.toggleAvailability(id)
  );

  // After any mutation → list refresh
  const handleAdd = useCallback(async (formData: FormData) => {
    const result = await addItem(formData);
    if (result) refetch();
    return result;
  }, [addItem, refetch]);

  const handleDelete = useCallback(async (id: string) => {
    const result = await deleteItem(id);
    if (result) refetch();
    return result;
  }, [deleteItem, refetch]);

  const handleToggle = useCallback(async (id: string) => {
    const result = await toggleItem(id);
    if (result) refetch();
    return result;
  }, [toggleItem, refetch]);

  return {
    items: items ?? [],
    loading,
    error,
    refetch,
    addItem: handleAdd,
    deleteItem: handleDelete,
    toggleItem: handleToggle,
    adding,
    deleting,
    toggling,
  };
}
