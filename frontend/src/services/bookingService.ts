import api from '../lib/api';
import type { Booking } from '../types/auth';

export const bookingService = {
  async createBooking(data: {
    kamarId: number;
    tanggalMasuk: string; // ISO date string
    durasiButlan: number;
  }): Promise<Booking> {
    const response = await api.post<any>('/booking', data);
    return response.data.data;
  },

  async getUserBookings(): Promise<Booking[]> {
    const response = await api.get<any>('/booking/me');
    const data = response.data.data;
    return Array.isArray(data) ? data.filter(Boolean) : (data ? [data] : []);
  },

  async getPendingBookings(): Promise<Booking[]> {
    const response = await api.get<any>('/booking');
    return Array.isArray(response.data.data) ? response.data.data : [response.data.data];
  },

  async approveBooking(bookingId: number): Promise<Booking> {
    const response = await api.put<any>(`/booking/${bookingId}/approve`);
    return response.data.data;
  },

  async rejectBooking(bookingId: number): Promise<Booking> {
    const response = await api.put<any>(`/booking/${bookingId}/reject`);
    return response.data.data;
  },
};

export default bookingService;
