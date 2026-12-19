import api from '../lib/api';

export interface Kamar {
  id: number;
  nomor: string;
  harga: number;
  fasilitas?: string | null;
  status: 'KOSONG' | 'TERISI';
  createdAt: string;
}

export const kamarService = {
  async getAll() {
    const response = await api.get<{ data: Kamar[] }>('/kamar');
    return response.data.data;
  },

  async getById(id: number) {
    const response = await api.get<{ data: Kamar }>(`/kamar/${id}`);
    return response.data.data;
  },
};