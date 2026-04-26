import apiClient from './apiClient';
import { Step1Data, Step2Data, Step3Data } from '@/types/registration';

export const authService = {
  login: async (email: string, password: string) => {
    const res = await apiClient.post('/restaurant/auth/login', { email, password });
    return res.data.data; // { token, restaurant }
  },

  registerRestaurant: async (step1: Step1Data, step2: Step2Data, step3: Step3Data) => {
    const payload = {
      businessName: step1.restaurantName,
      ownerName: step1.ownerName,
      email: step1.ownerEmail,
      phone: step3.phone.replace(/^\+91\s*/, '').replace(/\D/g, ''),
      password: step3.password,
      type: step1.partnerType,
      city: step1.city,
      pincode: step1.pincode,
      address: step1.area,
      panNumber: step2.panNumber,
      fssaiNumber: step2.fssaiNumber,
      gstNumber: step2.gstNumber,
      accountHolderName: step2.accountHolder,
      bankAccountNumber: step2.accountNumber,
      bankIfsc: step2.ifsc,
    };

    const res = await apiClient.post('/restaurant/auth/register', payload);
    return res.data;
  },

  getProfile: async () => {
    const res = await apiClient.get('/restaurant/auth/profile');
    return res.data.data;
  },
};
