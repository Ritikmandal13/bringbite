import api from './api';

export const settingsService = {
  getSettings: async () => {
    const res = await api.get('/restaurant/settings');
    return res.data.data;
  },

  getBankDetails: async () => {
    const res = await api.get('/restaurant/settings/bank');
    return res.data.data;
  },

  updateSettings: async (data: any) => {
    const res = await api.put('/restaurant/settings', data);
    return res.data.data;
  },

  updateBankDetails: async (data: any) => {
    const res = await api.put('/restaurant/settings/bank', data);
    return res.data.data;
  },

  toggleStatus: async (isOpen: boolean) => {
    const res = await api.put('/restaurant/settings/status', { isOpen });
    return res.data.data;
  },
};
