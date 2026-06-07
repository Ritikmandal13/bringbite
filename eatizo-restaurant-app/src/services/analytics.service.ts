import api from './api';

export const analyticsService = {
  getStats: async (period: 'week' | 'month' | 'year' = 'week') => {
    const res = await api.get('/restaurant/analytics', { params: { period } });
    return res.data.data;
  },

  getTopItems: async () => {
    const res = await api.get('/restaurant/dashboard/best-sellers');
    return res.data.data;
  },

  getRecentOrders: async () => {
    const res = await api.get('/restaurant/dashboard/recent-orders');
    return res.data.data;
  },
};
