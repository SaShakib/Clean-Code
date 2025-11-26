// Post Service - Separation of Concerns
import apiClient from './client';
import { Post, ApiResponse } from '@/types';
import { offlineStorage } from '@/utils/offline';

export class PostService {
  async getAll(authorId?: string): Promise<ApiResponse<Post[]>> {
    try {
      const cacheKey = authorId ? `posts_${authorId}` : 'posts_all';
      
      // Check cache first (offline-first)
      const cached = offlineStorage.getItem<{ data: Post[]; timestamp: number }>(cacheKey);
      if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
        // Cache valid for 5 minutes
        return {
          success: true,
          data: cached.data,
          cached: true,
        };
      }

      const url = authorId ? `/api/posts?authorId=${authorId}` : '/api/posts';
      const response = await apiClient.get<ApiResponse<Post[]>>(url);

      // Cache response
      if (response.success && response.data) {
        offlineStorage.setItem(cacheKey, {
          data: response.data,
          timestamp: Date.now(),
        });
      }

      return response;
    } catch (error: any) {
      // Return cached data if available, even if stale
      const cacheKey = authorId ? `posts_${authorId}` : 'posts_all';
      const cached = offlineStorage.getItem<{ data: Post[]; timestamp: number }>(cacheKey);
      if (cached) {
        return {
          success: true,
          data: cached.data,
          cached: true,
        };
      }

      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch posts',
      };
    }
  }

  async create(title: string, content?: string, published: boolean = false): Promise<ApiResponse<Post>> {
    try {
      const response = await apiClient.post<ApiResponse<Post>>('/api/posts', {
        title,
        content,
        published,
      });

      // Invalidate cache
      offlineStorage.removeItem('posts_all');
      const user = offlineStorage.getItem<{ id: string }>('user');
      if (user) {
        offlineStorage.removeItem(`posts_${user.id}`);
      }

      return response;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to create post',
      };
    }
  }

  async getById(id: string): Promise<ApiResponse<Post>> {
    try {
      const cacheKey = `post_${id}`;
      
      // Check cache
      const cached = offlineStorage.getItem<{ data: Post; timestamp: number }>(cacheKey);
      if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
        return {
          success: true,
          data: cached.data,
          cached: true,
        };
      }

      const response = await apiClient.get<ApiResponse<Post>>(`/api/posts/${id}`);

      // Cache response
      if (response.success && response.data) {
        offlineStorage.setItem(cacheKey, {
          data: response.data,
          timestamp: Date.now(),
        });
      }

      return response;
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Failed to fetch post',
      };
    }
  }
}

export const postService = new PostService();

