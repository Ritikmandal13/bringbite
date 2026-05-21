import api from './api';

export const dashboardService = {
  getStats: async () => {
    const res = await api.get('/restaurant/dashboard');
    return res.data.data;
  },

  getEarnings: async (period?: 'week' | 'month' | 'year') => {
    const res = await api.get('/restaurant/earnings', {
      params: { period },
    });
    return res.data.data;
  },

  getAnalytics: async () => {
    const res = await api.get('/restaurant/analytics');
    return res.data.data;
  },
};
