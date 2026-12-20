import api from '../lib/api';

export const authServices = {
  async login(email: string, password: string) {
    const response = await api.post<any>('/user/login', { email, password });
    // Normalize: unwrap data wrapper
    const data = response.data.data || response.data;
    return {
      user: data.user,
      token: data.token,
    };
  },
  
  async register(nama: string, email: string, password: string) {
    const response = await api.post<any>('/user/register', { nama, email, password });
    const data = response.data.data || response.data;
    return {
      user: data.user,
      token: data.token,
    };
  },

  saveToken(token: string, user: any) {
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