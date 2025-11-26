import { create } from 'zustand';
import { Post } from '@/types';
import { postService } from '@/services/api/post.service';

interface PostState {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  fetchPosts: (authorId?: string) => Promise<void>;
  createPost: (title: string, content?: string, published?: boolean) => Promise<void>;
  clearError: () => void;
}

export const usePostStore = create<PostState>((set, get) => ({
  posts: [],
  isLoading: false,
  error: null,

  fetchPosts: async (authorId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await postService.getAll(authorId);
      if (response.success && response.data) {
        set({
          posts: response.data,
          isLoading: false,
          error: null,
        });
      } else {
        set({
          isLoading: false,
          error: response.error || 'Failed to fetch posts',
        });
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to fetch posts',
      });
    }
  },

  createPost: async (title: string, content?: string, published: boolean = false) => {
    set({ isLoading: true, error: null });
    try {
      const response = await postService.create(title, content, published);
      if (response.success && response.data) {
        set((state) => ({
          posts: [response.data!, ...state.posts],
          isLoading: false,
          error: null,
        }));
      } else {
        set({
          isLoading: false,
          error: response.error || 'Failed to create post',
        });
      }
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Failed to create post',
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

