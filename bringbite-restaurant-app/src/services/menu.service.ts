import api from './api';

export const menuService = {
  getAll: async () => {
    const res = await api.get('/restaurant/menu');
    return res.data.data;
  },

  getById: async (id: string) => {
    const res = await api.get(`/restaurant/menu/${id}`);
    return res.data.data;
  },

  create: async (data: FormData) => {
    const res = await api.post('/restaurant/menu', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  update: async (id: string, data: any) => {
    const res = await api.put(`/restaurant/menu/${id}`, data);
    return res.data.data;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/restaurant/menu/${id}`);
    return res.data;
  },

  toggleAvailability: async (id: string) => {
    const res = await api.patch(`/restaurant/menu/${id}/toggle`);
    return res.data.data;
  },
};
