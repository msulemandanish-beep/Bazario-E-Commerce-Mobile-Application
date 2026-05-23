import api from './api';
import { ApiResponse, PaginatedResponse, Product, ProductFilters } from '@/utils/types';

// ─── Product Service ──────────────────────────────────────────────────────────
export const productService = {
  getProducts: async (filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    const { data } = await api.get(`/products?${params.toString()}`);
    return data;
  },

  getProduct: async (id: string): Promise<ApiResponse<Product>> => {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  searchProducts: async (query: string, page = 1): Promise<PaginatedResponse<Product>> => {
    const { data } = await api.get(`/products/search?q=${encodeURIComponent(query)}&page=${page}`);
    return data;
  },

  getFeatured: async (): Promise<ApiResponse<Product[]>> => {
    const { data } = await api.get('/products/featured');
    return data;
  },

  // Admin
  createProduct: async (payload: FormData): Promise<ApiResponse<Product>> => {
    const { data } = await api.post('/admin/products', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  updateProduct: async (id: string, payload: Partial<Product>): Promise<ApiResponse<Product>> => {
    const { data } = await api.put(`/admin/products/${id}`, payload);
    return data;
  },

  deleteProduct: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await api.delete(`/admin/products/${id}`);
    return data;
  },
};
