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

  const { data: categories, loading: categoriesLoading, refetch: refetchCategories } = useFetch(
    () => menuService.getCategories()
  );

  const { loading: adding, execute: addItem } = useApi(
    (data: any) => menuService.create(data)
  );

  const { loading: updating, execute: updateItem } = useApi(
    ({ id, data }: { id: string; data: any }) => menuService.update(id, data)
  );

  const { loading: deleting, execute: deleteItem } = useApi(
    (id: string) => menuService.delete(id)
  );

  const { loading: toggling, execute: toggleItem } = useApi(
    (id: string) => menuService.toggleAvailability(id)
  );

  const { loading: addingCategory, execute: addCategory } = useApi(
    (params: { name: string; description?: string }) => menuService.createCategory(params.name, params.description)
  );

  const { loading: uploading, execute: uploadImage } = useApi(
    (formData: FormData) => menuService.uploadImage(formData)
  );

  // After any mutation → list refresh
  const handleAdd = useCallback(async (data: any) => {
    const result = await addItem(data);
    if (result) refetch();
    return result;
  }, [addItem, refetch]);

  const handleUpdate = useCallback(async (id: string, data: any) => {
    const result = await updateItem({ id, data });
    if (result) refetch();
    return result;
  }, [updateItem, refetch]);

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

  const handleAddCategory = useCallback(async (name: string, description?: string) => {
    const result = await addCategory({ name, description });
    if (result) refetchCategories();
    return result;
  }, [addCategory, refetchCategories]);

  return {
    items: items ?? [],
    categories: categories ?? [],
    loading: loading || categoriesLoading,
    categoriesLoading,
    error,
    refetch,
    refetchCategories,
    addItem: handleAdd,
    updateItem: handleUpdate,
    deleteItem: handleDelete,
    toggleItem: handleToggle,
    addCategory: handleAddCategory,
    uploadImage,
    adding,
    updating,
    deleting,
    toggling,
    addingCategory,
    uploading,
  };
}
