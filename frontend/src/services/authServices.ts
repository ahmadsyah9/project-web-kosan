import api from '../lib/api';

export interface User {
  id: number;
  nama: string;
  email: string;
  role: 'ADMIN' | 'PENYEWA';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authServices = {
  async register(nama: string, email: string, password: string) {
    const response = await api.post<{ data: AuthResponse }>('/user/register', {
      nama,
      email,
      password,
    });
    return response.data.data;
  },

  async login(email: string, password: string) {
    const response = await api.post<{ data: AuthResponse }>('/user/login', {
      email,
      password,
    });
    return response.data.data;
  },

  saveToken(token: string, user: User) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  getToken() {
    return localStorage.getItem('token');
  },

  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },
};

export default authServices;