import api from './api';
import { ApiResponse, User } from '@/utils/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthData {
  user: User;
  token: string;
}

// ─── Auth Service ─────────────────────────────────────────────────────────────
export const authService = {
  login: async (payload: LoginPayload): Promise<ApiResponse<AuthData>> => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },

  register: async (payload: RegisterPayload): Promise<ApiResponse<AuthData>> => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const { data } = await api.get('/auth/me');
    return data;
  },

  updateProfile: async (payload: Partial<User>): Promise<ApiResponse<User>> => {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },

  changePassword: async (payload: { currentPassword: string; newPassword: string }): Promise<ApiResponse<null>> => {
    const { data } = await api.put('/auth/change-password', payload);
    return data;
  },
};
