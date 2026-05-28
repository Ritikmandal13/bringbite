import api from './api';

export const menuService = {
  getAll: async () => {
    const res = await api.get('/restaurant/menu/items');
    return res.data.data;
  },

  getById: async (id: string) => {
    const res = await api.get(`/restaurant/menu/items/${id}`);
    return res.data.data;
  },

  create: async (data: any) => {
    const res = await api.post('/restaurant/menu/items', data);
    return res.data.data;
  },

  update: async (id: string, data: any) => {
    const res = await api.put(`/restaurant/menu/items/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/restaurant/menu/items/${id}`);
    return res.data;
  },

  toggleAvailability: async (id: string) => {
    const res = await api.patch(`/restaurant/menu/items/${id}/toggle`);
    return res.data.data;
  },

  getCategories: async () => {
    const res = await api.get('/restaurant/menu/categories');
    return res.data.data;
  },

  createCategory: async (name: string, description?: string) => {
    const res = await api.post('/restaurant/menu/categories', { name, description });
    return res.data.data;
  },

  uploadImage: async (formData: FormData) => {
    const res = await api.post('/restaurant/menu/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
};
