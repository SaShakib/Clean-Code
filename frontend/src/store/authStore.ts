// State Management with Zustand
import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/services/api/auth.service';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => void;
  clearError: () => void;
}

// Persist middleware for offline-first
const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.state?.user || null;
    }
  } catch {
    return null;
  }
  return null;
};

export const useAuthStore = create<AuthState>((set, get) => {
  // Initialize from storage
  const storedUser = getStoredUser();
  const isAuth = storedUser && authService.isAuthenticated();

  return {
    user: storedUser,
    isAuthenticated: isAuth,
    isLoading: false,
    error: null,

    login: async (email: string, password: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.login(email, password);
        if (response.success && response.data) {
          set({
            user: response.data,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } else {
          set({
            isLoading: false,
            error: response.error || 'Login failed',
          });
        }
      } catch (error: any) {
        set({
          isLoading: false,
          error: error.message || 'Login failed',
        });
      }
    },

    register: async (email: string, password: string, name?: string) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.register(email, password, name);
        if (response.success && response.data) {
          set({
            user: response.data,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } else {
          set({
            isLoading: false,
            error: response.error || 'Registration failed',
          });
        }
      } catch (error: any) {
        set({
          isLoading: false,
          error: error.message || 'Registration failed',
        });
      }
    },

    logout: async () => {
      await authService.logout();
      set({
        user: null,
        isAuthenticated: false,
        error: null,
      });
    },

    checkAuth: () => {
      const user = authService.getCurrentUser();
      set({
        user,
        isAuthenticated: authService.isAuthenticated(),
      });
    },

    clearError: () => {
      set({ error: null });
    },
  };
});
