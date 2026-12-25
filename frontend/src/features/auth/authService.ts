import { apiRequest } from '@/api/client';
import type { AuthUser, LoginCredentials, RegisterPayload } from './types';

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export const authService = {
  login(credentials: LoginCredentials) {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      token: null,
      body: JSON.stringify(credentials),
    });
  },

  register(payload: RegisterPayload) {
    return apiRequest<AuthUser>('/auth/register', {
      method: 'POST',
      token: null,
      body: JSON.stringify(payload),
    });
  },

  me(token?: string | null) {
    return apiRequest<AuthUser>('/auth/me', {
      method: 'GET',
      token,
    });
  },

  forgotPassword(email: string) {
    return apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      token: null,
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(email: string, newPassword: string) {
    return apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      token: null,
      body: JSON.stringify({ email, newPassword }),
    });
  },

  changePassword(currentPassword: string, newPassword: string, token?: string | null) {
    return apiRequest<{ message: string }>('/auth/change-password', {
      method: 'POST',
      token,
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  health() {
    return apiRequest<{ status: string }>('/health', {
      method: 'GET',
      token: null,
    });
  },
};
