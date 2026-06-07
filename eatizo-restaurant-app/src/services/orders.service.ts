import api from './api';

export const ordersService = {
  getAll: async (status?: string) => {
    const res = await api.get('/restaurant/orders', {
      params: status ? { status } : {},
    });
    return res.data.data;
  },

  getById: async (id: string) => {
    const res = await api.get(`/restaurant/orders/${id}`);
    return res.data.data;
  },

  updateStatus: async (id: string, status: string, preparationTime?: number) => {
    const res = await api.patch(`/restaurant/orders/${id}/status`, { status, preparationTime });
    return res.data.data;
  },
};
