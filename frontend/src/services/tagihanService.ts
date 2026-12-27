import api from '../lib/api';

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  kamarNomor?: string;
  jumlah: number;
  jatuhTempo: string;
  status: 'BELUM_LUNAS' | 'LUNAS';
  createdAt: string;
}

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: 'TRANSFER_BANK' | 'E_WALLET' | 'QRIS' | 'TUNAI';
  status: 'PENDING' | 'MENUNGGU_VERIFIKASI' | 'SUKSES' | 'GAGAL';
  buktiTransfer?: string | null;
  catatanAdmin?: string | null;
  tanggalBayar?: string;
  createdAt: string;
}

export const tagihanService = {
  async getMyTagihan(): Promise<Tagihan[]> {
    const response = await api.get<any>('/tagihan/my-tagihan');
    return Array.isArray(response.data.data) ? response.data.data : [response.data.data];
  },

  async getTagihanById(id: number): Promise<Tagihan> {
    const response = await api.get<any>(`/tagihan/${id}`);
    return response.data.data;
  },

  async getTagihanBySewaId(sewaId: number): Promise<Tagihan[]> {
    const response = await api.get<any>(`/tagihan/sewa/${sewaId}`);
    return Array.isArray(response.data.data) ? response.data.data : [response.data.data];
  },
};

export const pembayaranService = {
  async getMyPembayaran(): Promise<Pembayaran[]> {
    try {
      const response = await api.get<any>('/pembayaran/my-pembayaran');
      const data = response.data.data;
      if (!data) return [];
      return Array.isArray(data) ? data : [data];
    } catch (error: any) {
      // If endpoint returns 404 or no data, return empty array instead of throwing
      if (error.response?.status === 404 || !error.response?.data?.data) {
        return [];
      }
      throw error;
    }
  },

  async getPembayaranById(id: number): Promise<Pembayaran> {
    const response = await api.get<any>(`/pembayaran/${id}`);
    return response.data.data;
  },

  async createPembayaran(data: {
    tagihanId: number;
    jumlah: number;
    metode: 'TRANSFER_BANK' | 'E_WALLET' | 'QRIS' | 'TUNAI';
  }): Promise<any> {
    const response = await api.post<any>('/pembayaran', data);
    return response.data;
  },
};

export default tagihanService;
