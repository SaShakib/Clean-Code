// Auth Service - Separation of Concerns
// Components never call API directly, only through services
import apiClient from './client';
import { AuthResponse, User, ApiResponse } from '@/types';
import { offlineStorage } from '@/utils/offline';

export class AuthService {
  async register(email: string, password: string, name?: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.post<ApiResponse<AuthResponse>>('/api/auth/register', {
        email,
        password,
        name,
      });

      if (response.success && response.data) {
        // Store tokens
        offlineStorage.setItem('accessToken', response.data.accessToken);
        offlineStorage.setItem('refreshToken', response.data.refreshToken);
        offlineStorage.setItem('user', response.data.user);
      }

      return {
        success: response.success,
        data: response.data?.user,
        error: response.error,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Registration failed',
      };
    }
  }

  async login(email: string, password: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiClient.post<ApiResponse<AuthResponse>>('/api/auth/login', {
        email,
        password,
      });

      if (response.success && response.data) {
        // Store tokens
        offlineStorage.setItem('accessToken', response.data.accessToken);
        offlineStorage.setItem('refreshToken', response.data.refreshToken);
        offlineStorage.setItem('user', response.data.user);
      }

      return {
        success: response.success,
        data: response.data?.user,
        error: response.error,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Login failed',
      };
    }
  }

  async logout(): Promise<void> {
    offlineStorage.removeItem('accessToken');
    offlineStorage.removeItem('refreshToken');
    offlineStorage.removeItem('user');
  }

  getCurrentUser(): User | null {
    return offlineStorage.getItem<User>('user');
  }

  isAuthenticated(): boolean {
    return !!offlineStorage.getItem<string>('accessToken');
  }
}

export const authService = new AuthService();

