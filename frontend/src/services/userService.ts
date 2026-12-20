import api from '../lib/api';
import type { User, Booking } from '../types/auth';

export const userService = {
  async getProfile(): Promise<User> {
    const response = await api.get<any>('/user/profile');
    return response.data.data;
  },

  async updateProfile(data: {
    noHp?: string;
    noKtp?: string;
    alamat?: string;
  }): Promise<User> {
    const response = await api.put<any>('/user/profile', data);
    return response.data.data;
  },
};

export default userService;
