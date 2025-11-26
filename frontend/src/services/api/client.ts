import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { retry } from '@/utils/retry';
import { offlineStorage, offlineQueue } from '@/utils/offline';

// API Client - Separation of Concerns
// All API calls go through this service, never directly from components
class ApiClient {
  private client: AxiosInstance;
  private refreshTokenPromise: Promise<string> | null = null;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = offlineStorage.getItem<string>('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - Handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        // Handle 401 - Token expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshAccessToken();
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed - redirect to login
            offlineStorage.removeItem('accessToken');
            offlineStorage.removeItem('refreshToken');
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            return Promise.reject(refreshError);
          }
        }

        // Handle offline scenario
        if (!navigator.onLine) {
          // Queue request for later
          if (originalRequest.method && originalRequest.url) {
            offlineQueue.add(
              originalRequest.method.toUpperCase(),
              originalRequest.url,
              originalRequest.data
            );
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private async refreshAccessToken(): Promise<string | null> {
    // Prevent multiple simultaneous refresh calls
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise;
    }

    this.refreshTokenPromise = (async () => {
      try {
        const refreshToken = offlineStorage.getItem<string>('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(
          `${this.client.defaults.baseURL}/api/auth/refresh`,
          { refreshToken }
        );

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        offlineStorage.setItem('accessToken', accessToken);
        if (newRefreshToken) {
          offlineStorage.setItem('refreshToken', newRefreshToken);
        }

        return accessToken;
      } catch (error) {
        offlineStorage.removeItem('accessToken');
        offlineStorage.removeItem('refreshToken');
        throw error;
      } finally {
        this.refreshTokenPromise = null;
      }
    })();

    return this.refreshTokenPromise;
  }

  // Always working API methods with retry
  async get<T>(url: string, config?: any): Promise<T> {
    return retry(async () => {
      const response = await this.client.get<T>(url, config);
      return response.data as T;
    });
  }

  async post<T>(url: string, data?: any, config?: any): Promise<T> {
    return retry(async () => {
      const response = await this.client.post<T>(url, data, config);
      return response.data as T;
    });
  }

  async put<T>(url: string, data?: any, config?: any): Promise<T> {
    return retry(async () => {
      const response = await this.client.put<T>(url, data, config);
      return response.data as T;
    });
  }

  async delete<T>(url: string, config?: any): Promise<T> {
    return retry(async () => {
      const response = await this.client.delete<T>(url, config);
      return response.data as T;
    });
  }

  async patch<T>(url: string, data?: any, config?: any): Promise<T> {
    return retry(async () => {
      const response = await this.client.patch<T>(url, data, config);
      return response.data as T;
    });
  }
}

// Singleton instance
const apiClient = new ApiClient(
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
);

export default apiClient;

